<?php

namespace App\Services;

use App\Contracts\Repositories\LanguagePackRepositoryInterface;
use App\Contracts\Repositories\TemplateRepositoryInterface;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

/** Publishes deterministic public bootstrap payloads without replacing their API fallbacks. */
class BootstrapArtifactPublisher
{
    private int $fileCount = 0;

    private int $totalBytes = 0;

    public function __construct(
        private readonly TemplateRepositoryInterface $templates,
        private readonly LanguagePackRepositoryInterface $languagePacks,
        private readonly TemplateService $templateService,
        private readonly ExtensionBundleService $bundleService,
    ) {}

    /** @return array{published: bool, version: int, path: string, files: int, bytes: int, error: string|null} */
    public function publish(int $version): array
    {
        $target = public_path("build/bootstrap/{$version}");
        $result = fn (bool $published, ?string $error = null): array => [
            'published' => $published,
            'version' => $version,
            'path' => $target,
            'files' => $this->fileCount,
            'bytes' => $this->totalBytes,
            'error' => $error,
        ];

        if ($version < 1 || ! app()->environment('production')) {
            return $result(false, 'publishing is production-only and requires a positive version');
        }
        if (is_dir($target)) {
            $files = File::allFiles($target);
            $this->fileCount = count($files);
            $this->totalBytes = array_sum(array_map(fn ($file) => $file->getSize(), $files));

            return $result(true);
        }

        $root = public_path('build/bootstrap');
        $temporary = $root.'/.tmp-'.$version.'-'.Str::random(12);

        try {
            File::ensureDirectoryExists($temporary, 0755, true);
            $templateIds = [];
            $locales = $this->locales();

            foreach ($this->templates->getActive() as $template) {
                $identifier = (string) $template->identifier;
                $this->assertIdentifier($identifier);
                $base = $temporary.'/templates/'.$identifier;

                $config = $this->requireData($this->templateService->getConfigData($identifier), 'config');
                $config['cache_version'] = $version;
                $this->assertPublicPayload($config);
                $this->writeJson($base.'/config.json', [
                    'success' => true,
                    'message' => __('templates.messages.config_retrieved'),
                    'data' => $config,
                ]);

                $components = $this->requireData($this->templateService->getComponentsData($identifier), 'components');
                $this->writeJson($base.'/components.json', $components);

                $routes = $this->requireData($this->templateService->getRoutesDataWithModules($identifier), 'routes');
                if ($this->templateService->lastRouteMergeWasDegraded()) {
                    throw new RuntimeException("degraded routes: {$identifier}");
                }
                $this->writeJson($base.'/routes.json', [
                    'success' => true,
                    'message' => __('templates.messages.routes_retrieved'),
                    'data' => $routes,
                ]);

                foreach ($locales as $locale) {
                    $language = $this->templateService->getLanguageDataWithModules($identifier, $locale);
                    if (($language['success'] ?? false) === true && is_array($language['data'] ?? null)) {
                        $this->writeJson($base.'/lang/'.$locale.'.json', $language['data']);
                    }
                }

                foreach (['css/components.css', 'js/components.iife.js'] as $asset) {
                    $source = $this->templateService->getAssetFilePath($identifier, $asset);
                    if (($source['success'] ?? false) === true) {
                        $this->copyFile($source['filePath'], $base.'/assets/'.$asset);
                    }
                }
                $templateIds[] = $identifier;
            }

            foreach (['module', 'plugin'] as $type) {
                foreach (['js', 'css'] as $kind) {
                    $content = $kind === 'js'
                        ? $this->bundleService->buildJsBundle($type)
                        : $this->bundleService->buildCssBundle($type);
                    if ($content !== '') {
                        $this->write($temporary."/extensions/{$type}.{$kind}", $content);
                    }
                }
            }

            $this->writeJson($temporary.'/manifest.json', [
                'cache_version' => $version,
                'templates' => $templateIds,
                'locales' => $locales,
            ]);
            $this->validateTree($temporary);

            File::ensureDirectoryExists($root, 0755, true);
            if (! @rename($temporary, $target)) {
                if (! is_dir($target)) {
                    throw new RuntimeException('atomic bootstrap artifact publish failed');
                }
                File::deleteDirectory($temporary);
            }

            return $result(true);
        } catch (Throwable $e) {
            File::deleteDirectory($temporary);
            Log::warning('bootstrap static artifact publish failed; API fallback remains active', [
                'version' => $version,
                'error' => $e->getMessage(),
            ]);

            return $result(false, $e->getMessage());
        }
    }

    private function locales(): array
    {
        $configured = array_filter((array) config('app.supported_locales', []), 'is_string');
        $active = array_filter($this->languagePacks->getActiveCoreLocales(), 'is_string');

        return array_values(array_unique(array_filter(
            array_merge($configured, $active),
            fn (string $locale): bool => preg_match('/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/', $locale) === 1
        )));
    }

    private function requireData(array $result, string $resource): array
    {
        if (! ($result['success'] ?? false) || ! is_array($result['data'] ?? null)) {
            throw new RuntimeException("invalid {$resource} payload");
        }

        return $result['data'];
    }

    private function assertIdentifier(string $identifier): void
    {
        if (preg_match('/^[a-z0-9][a-z0-9_-]*$/', $identifier) !== 1) {
            throw new RuntimeException('invalid template identifier');
        }
    }

    /** Reject data classes which must never become world-readable static files. */
    private function assertPublicPayload(mixed $payload, string $path = ''): void
    {
        if (! is_array($payload)) {
            return;
        }
        foreach ($payload as $key => $value) {
            $current = $path === '' ? (string) $key : $path.'.'.$key;
            if (is_string($key) && preg_match('/^(?:db_(?:password|host|username|database)|database_url|redis_(?:host|password)|smtp_password|mail_password|api_secret|client_secret|private_key|access_token|session_id|csrf_token)$/i', $key)) {
                throw new RuntimeException("sensitive bootstrap field rejected: {$current}");
            }
            $this->assertPublicPayload($value, $current);
        }
    }

    private function writeJson(string $path, mixed $payload): void
    {
        $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $this->write($path, $json);
    }

    private function write(string $path, string $contents): void
    {
        File::ensureDirectoryExists(dirname($path), 0755, true);
        if (File::put($path, $contents) === false) {
            throw new RuntimeException('bootstrap artifact write failed');
        }
        $this->fileCount++;
        $this->totalBytes += strlen($contents);
    }

    private function copyFile(string $source, string $target): void
    {
        $real = realpath($source);
        if ($real === false || is_link($source) || ! is_file($real)) {
            throw new RuntimeException('unsafe bootstrap asset source');
        }
        File::ensureDirectoryExists(dirname($target), 0755, true);
        if (! File::copy($real, $target)) {
            throw new RuntimeException('bootstrap asset copy failed');
        }
        $this->fileCount++;
        $this->totalBytes += filesize($target) ?: 0;
    }

    private function validateTree(string $temporary): void
    {
        foreach (File::allFiles($temporary) as $file) {
            if ($file->isLink() || ! str_starts_with($file->getRealPath(), realpath($temporary).DIRECTORY_SEPARATOR)) {
                throw new RuntimeException('unsafe bootstrap artifact tree');
            }
            if ($file->getExtension() === 'json') {
                json_decode($file->getContents(), true, 512, JSON_THROW_ON_ERROR);
            }
        }
    }
}
