# Changelog

## [Unreleased]

## [1.1.0] - 2026-12-07

### Added
- Under the row above the prompt, each usage-limit window with its fill and when it resets, as rogue-context-bar shows it: `límite 5 h 12 % (reinicia 18:00)`, with the weekday in front when it resets another day (`(reinicia vie 20:00)`). It follows the limits as they move, and `/chakra` lists them too.
- rogue-context-bar's warning colours: each limit turns yellow from 70 % and red from 90 %, the context % yellow from 45 % and red from 60 %. The thresholds and the reset format come from `shared/usage-alerts.ts`.

## [1.0.0] - 2026-11-22

First stable release.

### Added
- Plugin icon (`.claude-plugin/icon.png`), from the brand build.

## [0.2.0] - 2026-11-22

### Added
- Light mode ("day sky") with deeper blues that still fade by stage.
- `modo` option (`auto`, `claro`, `oscuro`) in the plugin's config menu.

### Changed
- Message, tool-row and heading colors follow the light or dark mode.
- The row above the prompt uses a mid tone that reads on light and dark terminals.

## [0.1.0] - 2026-11-22

### Added
- Five stages tied to the context window, from Rasenshuriken to an incomplete Rasengan.
- Animated backdrop, dark palette, row above the prompt, status line entry, stage toasts and `/chakra`.
