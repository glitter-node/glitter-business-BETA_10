# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0-beta.10] - 2026-08-18

### Changed

- Added native main and named navigation landmarks to the public shell.
- Changed route navigation controls to semantic links while preserving their visual variants.
- Increased footer metadata contrast to meet WCAG AA for small text.
- Added contrasting focus indicators for interactive elements on dark and accent sections.

## [0.1.0-beta.9] - 2026-08-15

### Changed

- Removed the unused `sirsoft-page` runtime dependency so fresh hosts only require the module used by the News data source.
- Added regression coverage for the prebuilt runtime package, required release files, and host-independent artifacts.

## [0.1.0-beta.8] - 2026-08-15

### Added

- Added the zero-data, information-first Contact page at `/contact`.
- Added Contact navigation to the shared header and footer, completing the initial public IA.

### Changed

- Linked the Home closing action to Contact.
- Added regression coverage preventing fabricated contact details, private endpoints, and personal-data forms.

## [0.1.0-beta.7] - 2026-08-15

### Fixed

- Corrected the News data source to use the dedicated public `news` board.
- Aligned Home Latest News and `/news` to use the same board source while preserving their empty and API-failure fallbacks.

## [0.1.0-beta.6] - 2026-08-15

### Added

- Added the public News page backed by the existing public `notice` board.
- Added resilient empty states for the News page and Home latest-news section.
- Added News navigation to the shared header and footer.

### Changed

- Connected the Home latest-news section to live `sirsoft-board` data.
- Expanded regression coverage for the verified API response shape and fallback behavior.

## [0.1.0-beta.5] - 2026-08-15

### Added

- Added the zero-data Projects reference page at `/projects`.
- Added project types, reference cases, evaluation criteria, and closing partials.
- Added Projects navigation to the shared header and footer.

### Changed

- Linked the Home Selected Projects teaser to the Projects page.
- Expanded regression coverage for case-study structure and fake-result leakage.

## [0.1.0-beta.4] - 2026-08-15

### Added

- Added the zero-data Services reference page at `/services`.
- Added overview, approach, scope, and closing content as focused partials.
- Added Services navigation to the shared header and footer.

### Changed

- Linked the Home services teaser to the full Services page.
- Expanded regression coverage for the Services route, composition, and heading structure.

## [0.1.0-beta.3] - 2026-08-15

### Added

- Added the static, zero-data About reference page at `/about`.
- Added five editorial About partials and localized metadata.
- Added matching About navigation to the public header and footer.

### Changed

- Removed the redundant brand abbreviation from the linked header name.
- Expanded regression coverage for fixed vanity routes and About accessibility structure.

## [0.1.0-beta.2] - 2026-08-15

### Changed

- Composed the home layout from six focused partials.
- Expanded the public header and footer for an operational business-site shell.
- Added zero-data services, project, news, and closing action sections.
- Established shared editorial design tokens and responsive section patterns.
- Expanded Korean and English translations and regression coverage.

## [0.1.0-beta.1] - 2026-08-15

### Added

- Added the initial installable template skeleton.
- Added the public base layout and zero-data home foundation.
- Added Korean and English language structures.
- Added minimal localized 403, 404, and 500 error layouts.
