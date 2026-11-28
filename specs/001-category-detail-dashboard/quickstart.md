# Quickstart: Validating the Category Detail Dashboard

Manual end-to-end validation for this feature. No automated E2E harness exists in this project yet — this is the same kind of manual device/simulator pass used to validate the Dashboard's own animated UI earlier in this project.

## Prerequisites

- A running custom dev client (WatermelonDB elsewhere in the app means plain Expo Go won't work) — USB-connected device or simulator, per `CLAUDE.md`'s existing setup.
- Dependencies installed: `bun install` from the repo root.

## Run

```bash
cd FinocchioClientServiceLayerMSC
bunx expo start
```

Then open the app on the connected device/simulator from the Metro prompt.

## Validation Scenarios

Each maps to an acceptance scenario in `spec.md` — see that file for the full Given/When/Then wording; this is just the runnable sequence.

1. **Open a category (US1)**: From the main dashboard, tap any category card. Confirm the detail page opens showing that category's name, a breakdown chart, and budget cap/used/remaining — matching the tapped card's color/name/amounts. Confirm the header shows a back action and an overflow action above the chart.
2. **Segmented control (US1)**: Open a **Shared** category (e.g. "Home" or "Office"). Confirm both "By Tag" and "By Person" options appear above the chart, and switching between them updates the same chart in place, with the top spender visually highlighted in "By Person" mode. Open a **Personal** category (e.g. "Gym" or "Dining") and confirm only "By Tag" appears — no "By Person" option at all.
3. **Over-cap state (US1)**: Open "Dining" (seeded over its budget cap in `MOCK_DASHBOARD_CATEGORIES`). Confirm the budget status visually flags "over cap" consistently with how the main dashboard's own card already flags it.
4. **Recent transactions (US2)**: On any category with more than 5 mock transactions (see `CategoryDetailScreenService`'s seed data), confirm exactly 5 cards show, newest first, and a "See All" action is present on the section header. On a category with ≤5, confirm all of them show.
5. **Zero-transaction category (US1/US2 edge case)**: If a mock category has zero transactions (or temporarily seed one to zero for this check), confirm the chart, budget figures, and transactions section each show a defined "nothing yet" state — no error, no blank gap.
6. **Transaction detail (US2 / clarification)**: Tap any transaction card. Confirm a read-only bottom sheet opens showing its full details (amount, note, date, Tag, Member if Shared) with no edit/delete affordance.
7. **Add a transaction, happy path (US3)**: Tap the full-width add-transaction button. Fill a valid amount, a note, and pick a Tag. Submit. Confirm the sheet closes, the new transaction appears at the top of the recent-transactions section, and the budget-used figure + chart update immediately without navigating away.
8. **Add a transaction, invalid amount (US3 / clarification)**: Reopen the sheet, leave the amount empty (or enter `0` / non-numeric text), and attempt to submit. Confirm submission is blocked, the sheet stays open, and the amount field shakes red with a haptic — matching the app's existing shared invalid-field convention (see `CreateCategoryScreenBudgetStepStaticComponent`'s amount field for the same behavior).
9. **Dismiss without submitting (US3)**: Reopen the sheet, dismiss it (drag-down or backdrop tap) without submitting. Confirm nothing changed.
10. **Full history (US4)**: From the recent-transactions section, tap "See All". Confirm a new page opens listing every transaction for that category only. Go back and confirm you land back on the category detail page, scrolled to where you left it.
11. **Theme/text-scale (Edge Cases)**: Toggle the device's dark/light theme and a larger system text size. Confirm the page follows the app's existing theme (no light/dark-only regions) and remains usable (no clipped text, no broken layout) without this page needing special-casing.

## Reference

- Component/type contracts: [contracts/ui-contracts.md](./contracts/ui-contracts.md)
- Data shapes: [data-model.md](./data-model.md)
- Technical decisions and rationale: [research.md](./research.md)
