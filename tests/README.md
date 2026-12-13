# tests

Regression tests for date conversion, content integrity and offline reading.

## Browser smoke tests

Install Python Playwright and Chromium. From the repository root, start
`python3 -m http.server 8767 --bind 127.0.0.1` in one terminal, then run
`python3 tests/hibreone-browser-smoke.py` in another. Set `CHROMIUM` to a
custom Chromium executable path if needed. Keep `HIBRE_URL` pointing at
a local static server. The tests run at 390px and 1280px and intercept all
non-local traffic, simulating Google/Supabase responses. They create no
real accounts, send no learner data, and make no payments.
