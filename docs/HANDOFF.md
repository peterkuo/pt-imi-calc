# HANDOFF — pt-imi-calc

- **Status**: `PUBLISHED_UPGRADED` (`v002` — T2-MEDIUM #27 rural 0.80% IMI rate fix + `calculator-kit v1.2` upgrade)
- **Updated**: `2027-01-01`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v002`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs pt-imi-calc`
- **Independent Jury 2.2 Audit**: PASS — **98/100** (Round 1, `0 P0 / 0 P1 / 2 P2`)

## Notes
- Published legacy repo upgraded to `calculator-kit v1.2` (`v002`) with Rural 0.80% IMI rate fix (LAW-SPEC Case 5), pushed to `origin/main`, and registered in `catalog.mjs`.
