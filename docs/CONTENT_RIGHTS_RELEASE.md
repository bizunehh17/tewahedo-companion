# Tewahedo One content rights and release checklist

## Mandatory before any public distribution
- Record title, author/performer, source URL, specific license or written permission reference, scope (web, iOS, offline, modification), review date and reviewer.
- Public accessibility and owner-reported permission are not equivalent to verified redistribution rights. Keep evidence privately; never publish personal correspondence or contact details without consent.
- No unapproved media binaries or playable URLs in the public repository. Preserve rights notices for all approved materials; apply share-alike obligations to adaptations.
- Commercial founder textbooks remain Amazon-only. Do not bundle or index their full text.
- Review all existing PDF, course, hymn, manuscript, Bible and reference assets individually; legacy catalogs are not evidence of clearance.
- For Fidel: record 238 unique glyphs, human pronunciation review, speaker consent, license, source, offline permission, file integrity and playback verification.
- Verify pronunciation and transliterations with qualified native-language reviewers. No synthetic voice described as human.
- Test iPhone/iPad simulator build, VoiceOver, Dynamic Type, keyboard navigation, contrast, touch targets, audio interruption/repeat, offline airplane mode, cache expiry and progress persistence.
- Review dependencies and privacy disclosures; no unnecessary personal data collection; test network error handling and security.
- Verify App Store metadata, screenshots, rights disclosures, Apple signing, and actual TestFlight build. Obtain release signoff from owner and relevant reviewers.
- Run python3 scripts/validate_fidel.py --release before claiming full pronunciation coverage. A passing validator is necessary but not sufficient for clearance.

## Current status
Fidel individual audio: 238 placeholders, no approved individual files. Two vocabulary recordings have source/license metadata but playback and offline packaging must be tested. Native speaker review and live application testing remain pending. The full app's legacy rights audit is not complete.

## Adding an approved recording
Edit content/courses/fidel.json on both branches only after verification. Set status to open-license or written-permission, author, license, licenseUrl (public license or non-sensitive permission reference), source, and a supported HTTPS audio URL or offlineFile such as audio/fidel/u1200.wav. Keep offlineFile null until the actual authorized file is present under content/. Record permission scope in the private evidence register. For web offline support add approved local files to sw.js ASSETS. Native resource preparation must copy content/audio/fidel. Never commit pending media.
