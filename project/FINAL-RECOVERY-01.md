# FINAL-RECOVERY-01 — permanent technical record

Approved 2026-12-04. Existing Phase 15 consolidated recovery; no new phase. Source 529d3c6e15d2e089429655be146a248603b7990a, tree 552e95237c45dbb9b511c8ce1852176de7797cc6; branch final-recovery-01. See [scope register](../notes/FINAL-RECOVERY-01.md) for F01–F18, evidence and exact path-level gates.

Current state: initial scope registered, main unchanged. CI 47178198580 and Release 47178198559 failed frozen install. Importer comparison found 13/15 manifest discrepancies (including missing dashboard and coolify importers); complete workspace regeneration is required. No application implementation change or runtime qualification yet. Preserve all APIs and tests. No publishing, deployment, paid resources or force push. Update this record with actual changes and evidence in each application change commit. Final acceptance is OPEN.

2026-12-04: Prepared S02 diagnostic workflow in .github/workflows/ci.yml on the recovery branch only; logs and generated lockfile artifact required. No release/deploy workflow changes yet; main unchanged. Actual CI status must be verified after push.
