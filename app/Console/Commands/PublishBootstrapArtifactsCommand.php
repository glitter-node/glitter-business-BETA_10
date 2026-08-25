<?php

namespace App\Console\Commands;

use App\Extension\Traits\ClearsTemplateCaches;
use App\Services\BootstrapArtifactPublisher;
use Illuminate\Console\Command;

class PublishBootstrapArtifactsCommand extends Command
{
    use ClearsTemplateCaches;

    protected $signature = 'bootstrap:publish';

    protected $description = 'Publish immutable static template bootstrap artifacts for the current cache version.';

    public function handle(BootstrapArtifactPublisher $publisher): int
    {
        $result = $publisher->publish(self::getExtensionCacheVersion());
        if (! $result['published']) {
            $this->components->error(sprintf(
                'Bootstrap artifact publish failed (version=%d): %s; API fallback remains available.',
                $result['version'], $result['error'] ?? 'unknown error'
            ));

            return self::FAILURE;
        }

        $this->components->info(sprintf(
            'version=%d path=%s files=%d bytes=%d',
            $result['version'], $result['path'], $result['files'], $result['bytes']
        ));

        return self::SUCCESS;
    }
}
