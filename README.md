# Tewahedo Companion

Ethiopian Orthodox spiritual companion and digital library. Existing web/PWA entry: index.html. Native mobile client is planned, not implemented.

## Layout
- app.js, index.html, sw.js, manifest.json: current web app and offline shell
- content/bible/: index and 81 local book files
- content/gitsawe/, kidase/, prayers/, quizzes/: existing religious datasets
- content/textbooks/: draft catalog and reserved book directories
- content/calendar/, synaxarium/, translations/: future reviewed datasets
- assets/: icons, future images and audio
- mobile/: future native client
- tests/: future regression tests
- docs/CONTENT_GUIDE.md: publishing workflow

## Development
Serve repository root over HTTP (for example python -m http.server 8000). Validate navigation, Bible search and offline install before publishing. The textbook catalog is not yet connected to a reader. Calendar computus and canonical completeness remain unverified.

## Data sources
- https://github.com/EOTCOpenSource/store
- https://github.com/EOTCOpenSource/bible-dataset

Glory to God.
