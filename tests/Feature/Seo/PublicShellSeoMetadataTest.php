<?php

namespace Tests\Feature\Seo;

use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class PublicShellSeoMetadataTest extends TestCase
{
    public function test_public_shell_renders_configured_seo_metadata(): void
    {
        Config::set('app.name', 'Glitter Business');
        Config::set('g7_settings.core.general.site_name', 'Glitter Business');
        Config::set('g7_settings.core.seo.meta_title_suffix', ' | Glitter Business');
        Config::set('g7_settings.core.seo.meta_description', 'Organizations with purpose');
        Config::set('g7_settings.core.seo.meta_keywords', 'purpose,projects');
        Config::set('g7_settings.core.seo.og_default_site_name', 'Glitter OG');
        Config::set('g7_settings.core.seo.twitter_default_card', 'summary_large_image');
        Config::set('g7_settings.core.seo.twitter_default_site', '@glitter');
        Config::set('g7_settings.core.seo.generator_enabled', true);
        Config::set('g7_settings.core.seo.generator_content', 'GnuBoard7');

        $html = view('app')->render();

        $this->assertStringContainsString('<title>Glitter Business</title>', $html);
        $this->assertStringContainsString('<meta name="description" content="Organizations with purpose">', $html);
        $this->assertStringContainsString('<meta name="keywords" content="purpose,projects">', $html);
        $this->assertStringContainsString('<meta property="og:title" content="Glitter Business">', $html);
        $this->assertStringContainsString('<meta property="og:description" content="Organizations with purpose">', $html);
        $this->assertStringContainsString('<meta property="og:site_name" content="Glitter OG">', $html);
        $this->assertStringContainsString('<meta name="twitter:card" content="summary_large_image">', $html);
        $this->assertStringContainsString('<meta name="twitter:site" content="@glitter">', $html);
        $this->assertStringContainsString('<meta name="generator" content="GnuBoard7">', $html);
        $this->assertStringNotContainsString('Glitter Business | Glitter Business', $html);
    }

    public function test_public_shell_omits_empty_optional_metadata_and_disabled_generator(): void
    {
        Config::set('app.name', 'Glitter Business');
        Config::set('g7_settings.core.seo.meta_description', '');
        Config::set('g7_settings.core.seo.meta_keywords', '');
        Config::set('g7_settings.core.seo.twitter_default_card', '');
        Config::set('g7_settings.core.seo.twitter_default_site', '');
        Config::set('g7_settings.core.seo.generator_enabled', false);

        $html = view('app')->render();

        $this->assertStringContainsString('<title>Glitter Business</title>', $html);
        $this->assertStringNotContainsString('name="description"', $html);
        $this->assertStringNotContainsString('name="keywords"', $html);
        $this->assertStringNotContainsString('name="twitter:card"', $html);
        $this->assertStringNotContainsString('name="twitter:site"', $html);
        $this->assertStringNotContainsString('name="generator"', $html);
    }

    public function test_public_shell_escapes_seo_attribute_values(): void
    {
        $payload = '\"><script>alert(1)</script>';
        Config::set('app.name', 'Glitter Business');
        Config::set('g7_settings.core.seo.meta_description', $payload);
        Config::set('g7_settings.core.seo.meta_keywords', $payload);
        Config::set('g7_settings.core.seo.og_default_site_name', $payload);
        Config::set('g7_settings.core.seo.twitter_default_card', 'summary');
        Config::set('g7_settings.core.seo.twitter_default_site', $payload);

        $html = view('app')->render();

        $this->assertStringNotContainsString('<script>alert(1)</script>', $html);
        $this->assertStringContainsString('&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;', $html);
    }

    public function test_public_shell_page_overrides_take_priority_over_defaults(): void
    {
        Config::set('app.name', 'Glitter Business');
        Config::set('g7_settings.core.seo.meta_title_suffix', ' | Glitter Business');
        Config::set('g7_settings.core.seo.meta_description', 'Default description');
        request()->attributes->set('seo_metadata', [
            'title' => 'Service',
            'description' => 'Service description',
            'og' => ['image' => '/images/service.jpg'],
        ]);

        $html = view('app')->render();

        $this->assertStringContainsString('<title>Service | Glitter Business</title>', $html);
        $this->assertStringContainsString('<meta name="description" content="Service description">', $html);
        $this->assertStringContainsString('<meta property="og:image" content="http://localhost/images/service.jpg">', $html);
        $this->assertStringContainsString('<meta name="twitter:image" content="http://localhost/images/service.jpg">', $html);
    }
}
