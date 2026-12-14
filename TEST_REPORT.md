# SANTAP | TEST_REPORT v6.0-beta5.9

- project_id **SANTAP**, candidate **v6.0-beta5.9**, 2026-12-14; baseline `santap-github-v6.0-beta5.8.zip`, SHA-256 `c214d4ea13bbc124f4a27872464568ab8bcd544e0b47dc96764d10b0a636516d`.
- Intent IMPLEMENT / STANDARD, batch S59-OBS-PAGINATION. Frozen AC and test policy outside ZIP in `S59_SCOPE.md`, `S59_TEST_POLICY.json`; tests with synthetic data only. Historical reports retained unchanged.

| Test ID | AC | Method and environment | Criterion | Actual status | Evidence | Limits |
|---|---|---|---|---|---|---|
| S59-BROWSER | 01/02/03/05 | Chromium headless, actual authored HTML, JS in isolated about:blank with mocked localStorage | 18 pagination, edit/delete, edge, XSS, themes and viewport cases pass | **18/18 PASS** | `tests/S59_BROWSER_RESULTS.json` | No HTTPS/physical phone |
| S59-VM | 02/04/05 | Node VM, real Node WebCrypto | 17 backup, old version, reports, guard/PWA static cases pass | **17/17 PASS** | `tests/S59_REGRESSION_RESULTS.json` | Backup not tested on second physical device |
| S59-SW | 04/05 | Node VM service worker Cache API mocks | 7 offline shell / exclusion simulation cases pass | **7/7 PASS** | `tests/S59_SW_RESULTS.json` | Not actual HTTPS/offline browser |
| S59-STATIC | 04/05 | Baseline source byte diff, JS `node --check`, HTML inline JS check, PHP `-l` | 8 structural/syntax guards pass | **8/8 PASS** | `tests/S59_STATIC_RESULTS.json` | Not full accessibility or security audit |
| S59-LOCAL-ORIGIN | 05 | Local HTTP test on 127.0.0.1, Chromium | Opens application from local test server | **BLOCKED** | Local check returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` | Testing sandbox browser policy |
| S59-HTTPS | 05 | HTTPS staging install, real SW/offline and import | Actual PWA behavior | **NOT_RUN** | Not available | G8 unmet |
| S59-CLINICAL | domain | Clinician and caregiver UAT | Formal review before real-world care decisions | **BLOCKED** | No reviewer approval | Not clinical validation |

### Verification details

- RED before code patch: **4/18** target tests passed; other cases failed or cascaded because no page-navigation controls existed. Tests did not run a production website. After patch and test-fixture date adjustment to remain inside the 7-day report window, **18/18** passed. Fixture correction changed only synthetic test date; no runtime clinical rule changed.
- Positive: 1/30/31/61/500 entries; newest-first, page count, boundary buttons, selected original row. Negative: failed save quota, delete rejected, unsaved form preserved, XSS escaping, no write on page changes.
- Read-only HTML/CSS/footer tests assert that all 18 footer links and navigation remain byte-equivalent modulo intended version label. Sensitive source (IDDSI, calculations, storage health, PHP) stayed byte-identical.
- **50/50** independent targeted test assertions passed (18 browser + 17 VM + 7 SW simulation + 8 static), not 50 live clinical tests. Initial static script had two false failures because version text was intentionally changed; assertion corrected to normalize approved version/history delta without changing the application's CSS, navigation or footer.

### Outstanding limits

- Existing active `localStorage` is plaintext, while `.santap` export is encrypted; public PHP AI endpoints must not be enabled without separate approved access/security work. Cross-tab guard remains best effort.
- Staging HTTPS, real service-worker offline and two-tab interaction, real caregiver usability, device-specific print, and clinical review remain **NOT_RUN/BLOCKED**. Previous historical regression suites are not promoted to fresh PASS. Single-model code review is not independent audit.
- Candidate BETA only. No production deployment or alteration of patient records.

### Install / rollback

1. Encrypt and save user backup first. Deploy contents of `santap/` as static files on authorized staging only; exclude optional PHP and test/docs. Refresh PWA shell online without clearing localStorage.
2. Verify an existing entry beyond the 30th is visible/editable/deletable only on explicit confirmation; test 7/14/30-day reports, backup/decrypt, both themes and offline after cache update.
3. If broken, restore complete beta5.8 static assets, refresh SW; unchanged key/schema and `.santap` format. Rollback does not erase local data; do not wipe storage.

External release passport and package verification bind the final ZIP SHA-256 after archival completion.
