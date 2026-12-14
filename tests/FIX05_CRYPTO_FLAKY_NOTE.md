# FIX05 Crypto test limitation, 2026-12-10

Existing test `TEST_FIX03_UNIT.cjs` has a probabilistic assertion `!encoded.includes('lv')`. Its `encoded` value contains random base64 data. The two characters `lv` can arise by chance without disclosing the original JSON field `lv`. That is why the same unmodified code yielded 24/25 PASS in some runs and 25/25 PASS in others.

The historical test was neither deleted nor weakened. Logs of three retries and the initial failure are retained in this batch's evidence directory. This assertion is not a valid deterministic confidentiality test, though the existing test also checks the encryption envelope and decrypts with a derived key. Future improvement should validate envelope structure, absence of plaintext fields outside ciphertext, and successful authenticated decryption, without changing the security requirement.

Status: FLAKY test fixture, not a verified clinical/security failure. Full security audit remains NOT_RUN.
