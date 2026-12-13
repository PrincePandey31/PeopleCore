# Incident response and capstone drill

Use the manual GitHub Actions workflow **PeopleCore capstone incident drill** to avoid building or running another stack on the laptop. Run against a reviewed branch or main after the workflow is available. It builds the Phase 7 images from the current lockfile, starts an isolated disposable stack with a unique project name, uses synthetic accounts, and uploads test output. On a dedicated Linux test VM, the equivalent command (after the images have been built) is `bash scripts/phase8/incident-drill.sh --synthetic`. It binds loopback port 18091 and removes only its own disposable stack and volume afterward. Never run a fault injection against the public cloud stack. On a constrained cloud VM, use GitHub Actions rather than a second concurrent stack.

| Incident | Detection / response | Verification |
|---|---|---|
| Incorrect payroll totals | Compare stored calculation snapshot to Decimal output; suspend payroll release; inspect rules | Phase 4 live smoke asserts expected net and snapshot |
| Duplicate payroll request | Compare organization/period unique key and run ID; do not reissue payment | Phase 4 concurrent retries and conflict test; restore uniqueness checks |
| Unauthorized salary access | Deny request, inspect audit and revoke compromised sessions | Phase 4 export and role denial tests |
| Attendance discrepancies | Compare events and correction history; HR reviews sequence | Phase 8 probe duplicate event and unauthorized correction |
| Agent duplicate approval / tenant escape | Pause AI and inspect audit; verify one completion | Phase 6 live integration test |
| AI service outage | Stop only disposable AI service; core API remains live; check extractive fallback; restart AI | Phase 8 fallback and recovered probes |
| Failed scheduled job | Inspect job logs; retry only with idempotency key and verify records | Manual evidence required; no durable scheduler/worker exists |

## Report template (fill from actual run, no invented evidence)

- Incident ID / UTC timestamp / Git commit:
- Scenario, expected and observed behavior:
- Detection signal / request correlation ID (redact sensitive information):
- Scope and impact:
- Root cause:
- Containment actions:
- Recovery verification and data consistency:
- Preventive change and regression test:
- Evidence path / CI run URL / operator:

Do not report a scenario as passed unless the corresponding assertions pass. The scripted drill does not simulate every possible outage, actual external banking, provider cost spikes, or scheduled-worker failure. An independent provider outage can be tested with mocked HTTP 429/timeout fixtures from Phase 6.
