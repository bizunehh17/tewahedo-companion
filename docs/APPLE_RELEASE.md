# Tewahedo One — Apple release plan

Proposed bundle ID: org.tewahedoone.companion (verify ownership and availability).
Proposed version: 1.0.0. Universal iPhone/iPad; free distribution proposed.
Use Xcode 27 on a compatible Mac. Preserve existing local content and routes.
The current branch redesigns the web client, not a signed native binary.

## Native implementation
Use SwiftUI navigation and PDFKit for local documents; migrate reviewed JSON data and search, retain source citations, add bookmarks, offline downloads, accessibility and optional local prayer notifications. Avoid a bare website wrapper (App Review 4.2). Verify content schemas before connecting readers. Provide Amharic and English localization and Ge'ez rendering.

## Release gates
- Confirm all Bible book files and Mahlet/Melkiat PDF references and redistribution permissions.
- Validate calendar computation and assistant source citations; hide unverified features.
- Test iPhone and iPad portrait, landscape, split view, VoiceOver, larger text, airplane mode, PDF zoom, and feedback submission.
- Prepare privacy policy, support URL, accurate App Privacy answers, age rating, app icon and device screenshots.
- Enroll in Apple Developer Program; create App Store Connect record, set bundle ID and signing team, archive and upload from Xcode, distribute in TestFlight, resolve defects and submit for review.
- Never commit signing keys or App Store credentials.
