# SANTAP | TEST_REPORT v6.0-beta5.10

**Project:** SANTAP. **Date:** 2026-12-15. **Batch:** S510-OBS-FILTER (STANDARD). **Framework:** SMARTPROMPT.ID / POLKESRAYA AI ENGINEERING Chat Edition v3.1-alpha1. **Status:** BETA CANDIDATE. Current real installed version UNKNOWN.

Baseline `santap-github-v6.0-beta5.9.zip` SHA-256 `299c5c7a2aa51ea37194e6a27176a9c6060889d5158c41088e5bf4e6e466a3cd` independently reopened and CRC verified. Candidate created only on a sandbox copy. Frozen scope/AC and independent test policy stored externally as `S510_SCOPE.md`, `S510_TEST_POLICY.json` (see external checkpoint). All fixtures are synthetic.

## Verification (current candidate, not historical reports)

| Test ID | AC | Actual environment/method | Observable criterion | Current outcome | Evidence path | Limitation |
|---|---|---|---|---|---|---|
| S510-BROWSER | AC510-01/02/03/04 | Chromium headless isolated `about:blank`, authored HTML/JS, mocked `localStorage` | Search, filters, paging, edits, storage errors, XSS, accessibility, two theme modes, 4 viewports | **20/20 PASS** | `tests/S510_BROWSER_RESULTS.json` | No HTTPS/real patient data |
| S510-PAGINATION | AC510-02/03/05 | Chromium isolated, replay prior S59 behavioral assertions on new source | 500 records, pagination/edits/delete/draft, backup/report, two modes | **18/18 PASS** | `tests/S510_PG_BROWSER_RESULTS.json` | Synthetic memory store |
| S510-REGRESSION | AC510-03/05 | Node 22 VM, actual Node WebCrypto | Old schema, invalid data, old `.santap`, AES-GCM, reports read-only, no AI calls | **12/12 PASS** | `tests/S510_REGRESSION_RESULTS.json` | Device-to-device transfer NOT_RUN |
| S510-SW | AC510-05 | Node VM Cache API simulation | Static shell, cache invalidation, API/foreign origin excluded | **7/7 PASS** | `tests/S510_SW_RESULTS.json` | Not actual service worker on HTTPS |
| S510-STATIC | AC510-04/05 | Python byte diff, Node `--check`, PHP `-l`, BeautifulSoup DOM | Protected JS/PHP/IDDSI/CSS/footer/nav byte-equivalence, legal change scope, syntax, controls | **10/10 PASS** | `tests/S510_STATIC_RESULTS.json` | Syntax and static contract only |

Total **67/67** current scoped assertions PASS, comprising browser behavior, compatibility, simulated PWA and static checks. No independent clinical validation, accessibility conformance certification, or public deployment is claimed. Every check above binds to version `6.0-beta5.10`; external replay/zip digest is documented separately to avoid hash circularity.

## RED/GREEN trace and test corrections

- Before runtime patch, the newly authored filter suite on the actual beta5.9 source produced **1/20 PASS, 19/20 FAIL**, principally because search controls did not exist. The missing controls are the expected RED behavior, downstream cases cascade. Evidence `S510_RED.log` external.
- First candidate test run produced **16/20 PASS**, with three incorrect fixture assertions that compared the filtered result count to pager total rather than the separate status `X dari Y` and one mistaken expectation that a locked/corrupt store would allow user typing. The fixture was corrected to check the actual count and that the corrupt-store warning cannot be hidden, without weakening source validation. Evidence `S510_GREEN.log`, `S510_GREEN2.log` external.
- Another static assertion initially missed one unchanged newline when reversing the authorized HTML delta, then was corrected in the test harness only. Code and scope remained unchanged, `S510_STATIC_2.log` PASS. Screenshots captured from isolated Chromium with synthetic text, not website evidence.

## Actual negative cases

No matches is distinguished from an entirely empty journal. Paging/filtering does not write `localStorage`. Clearing the filter restores all records. Edit/delete selects the original index after filtering; an edited note outside active filters triggers a notice. Storage quota failures preserve the previous record and unsaved form. Invalid JSON source remains a warning even if a filter event is dispatched. HTML in user-entered notes is escaped. Reports and backup read all records independent of the current filter. No new remote calls are made from the observation module.

## Open release gates

- Real PWA HTTPS service worker install/offline/update, real two-tab concurrency on hosted origin: **NOT_RUN**.
- Physical Android/iOS accessibility, device print and screen reader: **NOT_RUN**.
- Caregiver UAT and qualified clinical review of stroke/disfagia content: **BLOCKED**.
- Active browser `localStorage` unencrypted, cross-tab protection best effort and optional PHP AI endpoint without user authentication: **OPEN, public endpoint must remain disabled**.
- Source ZIP syntax and archive integrity do not prove clinical accuracy or data confidentiality. The single-model review is not independent audit.

## Test on authorized staging / rollback

1. Export an encrypted `.santap` backup before install, keep previous v6.0-beta5.9 assets. Use synthetic fixtures and install the contents of `santap/` **static runtime** on an authorized HTTPS staging site. Exclude `server-opsional/`, test files and logs from public hosting. Do not deploy production without permission.
2. Verify 0, 1, 31, and 500 observations; search keyword/date, event and reported status; edit one filtered record, confirm correct original record changed; filter reset; 7/14/30-day reports; export/decrypt old backup; actual offline after SW update; both theme modes and physical phone keyboard.
3. If behavior fails, restore **all** v6.0-beta5.9 static assets and refresh the service worker with the network online. The local data schema remains compatible, no database migration. Do **not** wipe site data or `localStorage` to refresh the cache; rollback cannot repair a corrupted old record.
