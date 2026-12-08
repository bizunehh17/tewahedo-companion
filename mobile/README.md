# Tewahedo One native iOS prototype

SwiftUI + PDFKit, no WebView. Universal device families 1 and 2; iOS 17+ deployment target. Build using a current Apple-supported Xcode on macOS.

From repository root:
1. Install Xcode and XcodeGen (brew install xcodegen).
2. Run bash mobile/prepare.sh.
3. Open mobile/TewahedoOne.xcodeproj.
4. Select an iPhone or iPad simulator; choose your signing team for physical devices.

Implemented: adaptive tabs/sidebar, local Bible and chapter search, daily prayer language picker, Melkiat open collection, local PDF discovery and reader, chapter bookmark storage/list, appearance, reader scale and opt-in 7 AM local reminder.

Not migrated: full Melkiat archive, title mapping, Mahlet curated catalog and progress, Gitsawe, Kidase, calendar, Synaxarium, courses, quizzes, assistant, feedback, full localization and bookmark deep links. PDF discovery is filename-based and is not a complete inventory. Content bundle is a development copy only: audit permissions and remove nonredistributable materials before distribution. Verify all schemas and device behavior before release. No native build or signing verified yet.
