# Tewahedo One — Product vision and release roadmap

## Mission
A trusted, accessible Ethiopian Orthodox Tewahedo spiritual library and daily companion for families, children, students, teachers, clergy, deacons and diaspora communities. Native universal iPhone/iPad app, with an existing web companion. Core reading and learning should remain accessible without registration or payment.

## Product architecture
- Today: Ethiopian/Gregorian dates, reviewed feast and fasting schedules, source-linked daily Gitsawe and Misbak, daily prayer, reading continuation, optional reminders.
- Worship: Bible, Wudase Mariam, daily prayers, Seatat, Kidase, Mahlet, Melkiat, chant lessons, seasonal readings.
- Library: Synaxarium, Gedlat, Andemta, Church Fathers, theological references, Ge'ez study; distinguish complete text, excerpt, OCR, source-only, missing and rights-restricted editions.
- Learn: Five Pillars, Seven Sacraments, Bible stories, age-appropriate lessons, teacher materials, quizzes, local progress.
- Ask: bilingual source retrieval with verse lookup, Amharic spelling normalization, citations, uncertainty and referral to clergy for personal spiritual counsel. Do not present generated doctrine as official church teaching.
- Personal library: bookmarks, PDF resume, text settings, downloads and deletion, local-first progress. No account required for core features.
- Community: feedback, corrections and eventually verified parish directory and public events. Do not expose private contact details; no unmoderated public messaging in initial release.

## P0 — release blockers
1. Content inventory: all catalogs audited; check file existence, nonempty content, PDF readability, checksums, language, attribution, edition, source, license, redistribution scope. Exclude unapproved content from release bundle. Preserve original files in development; never silently replace or reconstruct sacred texts.
2. Validate 81 Bible index entries individually and distinguish indexed books from canonical completeness; confirm edition and theological review with qualified reviewers.
3. Audit 720 Melkiat records for complete/excerpt/catalog-only status; fix structured reader and preserve upstream credits/license.
4. Complete Mahlet curated reader; resolve missing documents only using authorized editions; convert presentation where authorized; label source-only material honestly.
5. Native structured readers for Seatat and Synaxarium; Wudase Mariam and remaining prayer catalogs; validate Kidase language and page mappings.
6. Ethiopian calendar validation against reviewed reference dates, including leap years, Pagumen, movable feasts and fasting periods; avoid unsupported calculated dates.
7. Assistant parity: exact citations, scripture reference lookup, bilingual topic retrieval, source matching and no-answer behavior; verify against reviewed questions.
8. English/Amharic UI localization, Ge'ez rendering, Dynamic Type, VoiceOver, contrast, iPad split view, landscape, accessible controls.
9. Offline behavior: authorized bundles/downloads, missing-file handling, storage limits, cancellation, removal, no-network testing, reading progress.
10. Release icon, launch design, screenshots from actual simulators, accurate store description and support/privacy URLs; privacy declarations match observed network behavior and included SDKs.
11. Automated tests, unsigned build, launch and interaction tests on iPhone and iPad; signed archive and TestFlight feedback; fix release-blocking defects.
12. Apple account, identifiers, certificates/profiles or authorized signing mechanism, current submission SDK, agreements, age rating, content rights, export compliance, App Store review.

## P1 — differentiated capabilities after P0 is stable
- Reviewed daily home experience, liturgical season and personal prayer plan.
- Parallel Ge'ez/Amharic/English reading where aligned translations actually exist.
- Licensed chant recordings with playback and offline support; identify chant tradition and performer.
- Family/children learning tracks and teacher lesson packs; local progress, no child data collection by default.
- Verified parish directory with public contacts and source date; community events from authorized organizers.
- Optional reading notes and sync only after privacy and account-deletion design.
- More languages only when translations and review are available.

## Acceptance gates
No feature is release-ready solely because source is committed or compiler passes. Record actual tests, reviewers, source/rights evidence, unresolved defects and signed build identifiers. Do not publish until owner approves submission. No false claims of ecclesiastical endorsement or comprehensive canon verification. Missing sources remain visible as references only when appropriate, never as working documents.

## Ownership and governance
Product owner: Ezra Bizuneh, Dn. Original authors retain their rights. Assign theological, language, accessibility and engineering reviewers. Keep credentials in protected secrets; do not commit them. Main remains protected from incomplete migration. Prioritize P0 before optional expansion.
