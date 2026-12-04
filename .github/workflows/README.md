# .github/workflows

Hosted qualification and separately authorized release/deployment workflow definitions.

Use this directory when working on the listed component. Consult MANIFEST.md for the direct tracked contents; follow AGENTS.md and the component's parent README before making changes. Generated runtime or build data is not part of the tracked inventory.


## S06 consolidated qualification implementation (2026-12-04)
Approved scope lock 865d6506879425387badc9118e2f9faf29c36b2e. Main CI 47235682442 failed bench only; no application regression established. This candidate adds full sample and percentile validation, exact mandatory gate/log inventory, exact benchmark source evidence, current SHA/tree matched diagnostic, and focused Node/Python tests. Hosted runner OS label and Node version pinned; no dedicated controlled runner verified, so strict shared-runner absolute benchmark remains mandatory. No threshold, fixture, measurement algorithm, lockfile or application change. Live HTTPS fixture probe is a partial helper, not evidence of L01–L16 completion. Final acceptance and freeze require actual CI and live results. D01–D08 remain deferred. No new phase.
