# PDF.js installation
The app uses the Mozilla PDF.js legacy distribution, version 6.5.438 (Apache-2.0).
Install the complete release under pdfjs/ so pdfjs/build/pdf.mjs, pdfjs/build/pdf.worker.mjs and pdfjs/web/viewer.html exist. Retain the LICENSE and all supporting assets.
Official release: https://github.com/mozilla/pdf.js/releases/tag/v6.5.438
The reader uses locally hosted modules first, with an explicitly version-pinned jsDelivr fallback if the distribution is not yet installed. PDF bytes are passed directly to the rendering engine, not uploaded to a third party. For fully offline operation install the local distribution and cache its assets.
