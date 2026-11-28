# Phase 0 Research: Category Detail Dashboard

No `NEEDS CLARIFICATION` markers remain in the Technical Context — every open technical question below was resolved by reading the existing codebase rather than by guessing, since this feature slots into an app with strong, already-established conventions (`CODING-RULES.md`) and several directly reusable pieces already in place.

## 1. Chart library for the "fancy pie chart"

- **Decision**: Use `react-native-gifted-charts`'s `PieChart` component.
- **Rationale**: Already listed in `FinocchioClientServiceLayerMSC/package.json` (`"react-native-gifted-charts": "^1.4.81"`) but not imported anywhere in the codebase yet — it was evidently installed in anticipation of exactly this kind of chart. It supports donut/pie rendering, per-slice color + label, center-label content, and built-in entrance animation, which covers the spec's "really fancy looking" / SC-003 "identify top spender at a glance" requirements without hand-rolling chart math in `react-native-svg` directly.
- **Alternatives considered**: Hand-rolled SVG pie chart (`react-native-svg`, also installed) — rejected as unnecessary extra work when a purpose-built, already-installed charting library exists (YAGNI). A second charting library — rejected; no reason to add a new dependency when one is already present and unused.

## 2. Segmented control ("By Tag" / "By Person")

- **Decision**: New `SegmentedControlSharedComponent`, hand-built with Reanimated (`LinearTransition` / a measured sliding-indicator `Animated.View`), not a third-party package.
- **Rationale**: No segmented-control library is installed, and no equivalent UI primitive exists in the app yet. `CreateCategoryScreenBudgetStepStaticComponent`'s period selector already establishes the exact house pattern for this shape of control in this codebase (a sliding selection indicator positioned analytically behind a row of pressable options, driven by `LinearTransition.springify()`) — this component follows that same technique, generalized into a reusable 2+-option control instead of a fixed 2x2 grid.
- **Alternatives considered**: `@react-native-segmented-control/segmented-control` (native iOS-style control) — rejected: not installed, would require a new native dependency + rebuild of the custom dev client for a simple 2-option toggle the app can already build itself in its own visual language.

## 3. Category detail page header (back + overflow)

- **Decision**: Reuse `BottomSheetHeaderSharedComponent` directly for the page-level header, not a new one-off header component.
- **Rationale**: Its own code comment already states it's "generic enough for any sheet/modal, not just bottom sheets" — it takes a title, an optional leading action (here: back chevron, `onLeadingPress={() => router.back()}`), and a list of trailing actions (here: one overflow/"more options" action, FR-002). Reusing it avoids forking a near-identical second header component, consistent with FR-009's "don't fork a one-off version" principle applied to this existing shared piece too.
- **Alternatives considered**: A new `CategoryDetailScreenHeaderStaticComponent` — rejected as pure duplication of a component that already does exactly this job.

## 4. Add-transaction form pattern

- **Decision**: Hand-rolled controlled `useState` fields (amount, note, tag) in `CategoryDetailScreenController`, validated manually and rendered via `TextInputSharedComponent` + `useShakeAnimationHook`, mirroring `CreateCategoryScreenBudgetStepStaticComponent`'s existing amount-entry pattern exactly (same shake-on-invalid-submit behavior, confirmed in [[spec clarification #1]]).
- **Rationale**: Although `react-hook-form` + `zod` are installed dependencies, the closest existing precedent for "enter a monetary amount with validation" in this exact codebase (`CreateCategoryScreenBudgetStepStaticComponent`) does not use them — it uses plain controlled state + a boolean `isAmountInvalid` + the shared shake hook. Matching that precedent keeps one form-handling pattern in the app instead of introducing a second, competing one for a feature of comparable size.
- **Alternatives considered**: `react-hook-form` + `zodResolver` — rejected for this feature specifically, since it would be the only screen in the app using it this way while an equivalent-complexity screen already demonstrates the simpler pattern.

## 5. Tag selection inside the add-transaction sheet

- **Decision**: A horizontal row of selectable chips (one per `TransactionTagEnum` value) inside the sheet itself, using the already-defined `ColorFactoryCON.CHIP_BACKGROUND` token — not a second, nested picker sheet.
- **Rationale**: Only 6 fixed tag values exist (FR-005's illustrative set); a flat chip row is simpler than a sheet-within-a-sheet and the `CHIP_BACKGROUND` color token already exists in `ColorFactoryCON`, suggesting chip-style selection is already the house pattern for small fixed option sets.

## 6. Mock transaction data & in-memory "add transaction" state

- **Decision**: New `CategoryDetailScreenService` (singleton, `.current`) owns `MOCK_TRANSACTIONS: Record<categoryId, TransactionModel[]>`, seeded so at least one category (e.g. "Home", id `"1"`) has more than 5 transactions to exercise the "more than 5 → only 5 shown" and "See All" scenarios. `CategoryDetailScreenController` loads the seed into local `useState<TransactionModel[]>` on mount; "add transaction" prepends to that local state only (per FR-014/FR-015 and the spec's Assumptions — session-only, no persistence).
- **Rationale**: Matches `DashboardScreenService`/`MOCK_DASHBOARD_CATEGORIES`'s existing mock-data pattern exactly. Keeping the live list in component `useState` (not a new Zustand store) follows YAGNI — nothing else in the app reads this feature's transactions yet, and the spec never asks for cross-screen reactivity beyond the one open page.

## 7. Reusing budget/progress math

- **Decision**: `CategoryDetailScreenService` calls `DashboardScreenService.current.calculateProgress()`, `.resolveProgressBarColor()`, `.darkenHexColor()`, and `.formatCurrency()` directly rather than duplicating this logic.
- **Rationale**: Those methods are already category-agnostic (they take `spentAmount`/`budgetCap`/a hex string as plain arguments, not anything Dashboard-specific) and FR-007 explicitly requires this page's budget status to stay "worded/flagged consistently" with the dashboard's own cards — calling the same method guarantees that consistency by construction instead of by convention.

## 8. Domain glossary update

- **Finding**: `CONTEXT.md` does not yet define **Transaction** or **Transaction Tag** as domain terms, even though `Transaction` is referenced throughout `spec.md`. Per this project's own domain-modeling convention ("Update it the moment a domain term is introduced or sharpened"), `CONTEXT.md` must gain entries for both terms as part of this feature's implementation (tracked as a task in `tasks.md`, not silently skipped).
