# KadaiBill Pro — IT Team Setup (v5.0)

Tanglish summary: Oru IT team build panna eppadi pannuvaangalo, adhe process v5.0-la follow panniyachu — Product audit, UI/UX design system, Frontend build, QA bug register, fix, regression test, release checklist.

## Roles
| Role | Velai |
|---|---|
| Product | User flows (30-sec bill, khata baaki/payment, stock, day close), screen inventory, function map, acceptance criteria, honest limits |
| UI/UX Designer | `premium_client_ui` skill: named reference (Vyapar/Zoho/Petpooja quality), first-screen 2-sec clarity, one design system ella screen + receipt, empty/loading/error/success, redesign = concept/layout change |
| Frontend Dev | Clean build, dead button illa, native dialog illa, validation ella input, data migration loss illa, offline PWA |
| QA Tester | Adversarial audit: money reconciliation, double-tap, permission leak, migration/corrupt, 320-430px overflow, long name/large price. Bug register + regression test per bug |
| Release | Full tests + smoke + dead-button scan, version/cache bump, deploy, live verify, README/zip, honest unverified list |

## Workflow
Brief → Product/UX audit (`docs/IT-TEAM-BUILD-NOTES.md`) → Design system (Violet Ink POS tokens) → Build → QA bug register → Fix → Regression tests → Release checklist → Live verify → Report

## Definition of Done
- Ella function-um end-to-end work (create/edit/delete/report/print/share)
- Dashboard = Report = Day Close totals reconcile (hand-calculated test)
- Tests ella pass, exact count report; "zero known bugs after audit", absolute zero claim illa
- Phone render proof try; mudiyala-na honest-a sollanum, user phone check
- Live link new version serve pannudhu verify pannina dhaan "ready"
- Approved functions/credit remove panna koodadhu

Reusable skill: `~/workspace/custom-skills/it_team_build/SKILL.md` — future builds indha process follow pannum.
