<title>{{ $seoMetadata['title'] }}</title>
{!! $seoMetadata['generatorTag'] !!}
@if($seoMetadata['description'] !== '')
<meta name="description" content="{{ $seoMetadata['description'] }}">
@endif
@if($seoMetadata['keywords'] !== '')
<meta name="keywords" content="{{ $seoMetadata['keywords'] }}">
@endif
@if($seoMetadata['og']['type'] !== '')
<meta property="og:type" content="{{ $seoMetadata['og']['type'] }}">
@endif
@if($seoMetadata['og']['title'] !== '')
<meta property="og:title" content="{{ $seoMetadata['og']['title'] }}">
@endif
@if($seoMetadata['og']['description'] !== '')
<meta property="og:description" content="{{ $seoMetadata['og']['description'] }}">
@endif
@if($seoMetadata['og']['site_name'] !== '')
<meta property="og:site_name" content="{{ $seoMetadata['og']['site_name'] }}">
@endif
@if($seoMetadata['og']['image'] !== '')
<meta property="og:image" content="{{ $seoMetadata['og']['image'] }}">
@if($seoMetadata['og']['image_width'])
<meta property="og:image:width" content="{{ $seoMetadata['og']['image_width'] }}">
@endif
@if($seoMetadata['og']['image_height'])
<meta property="og:image:height" content="{{ $seoMetadata['og']['image_height'] }}">
@endif
@endif
@if($seoMetadata['twitter']['card'] !== '')
<meta name="twitter:card" content="{{ $seoMetadata['twitter']['card'] }}">
@if($seoMetadata['twitter']['title'] !== '')
<meta name="twitter:title" content="{{ $seoMetadata['twitter']['title'] }}">
@endif
@if($seoMetadata['twitter']['description'] !== '')
<meta name="twitter:description" content="{{ $seoMetadata['twitter']['description'] }}">
@endif
@if($seoMetadata['twitter']['image'] !== '')
<meta name="twitter:image" content="{{ $seoMetadata['twitter']['image'] }}">
@endif
@if($seoMetadata['twitter']['site'] !== '')
<meta name="twitter:site" content="{{ $seoMetadata['twitter']['site'] }}">
@endif
@endif
