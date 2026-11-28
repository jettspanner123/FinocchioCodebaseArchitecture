---

description: "Task list for Category Detail Dashboard"
---

# Tasks: Category Detail Dashboard

**Input**: Design documents from `/specs/001-category-detail-dashboard/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contracts.md, quickstart.md (all present)

**Tests**: Not explicitly requested in spec.md — no per-story test tasks. One Polish-phase task covers the service-layer unit tests plan.md's Testing section commits to.

**Organization**: Tasks are grouped by user story (spec.md priorities P1–P4) to enable independent implementation and testing of each story. All paths are relative to the repo root; frontend code lives under `FinocchioClientServiceLayerMSC/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)

---

## Phase 1: Setup

**Purpose**: Documentation housekeeping with no code dependencies — can run anytime, blocks nothing.

- [X] T001 Add "Transaction Tag" entry to the domain glossary in `CONTEXT.md`, per research.md finding #8 (small pre-made cross-category label — Home, Food, Outing, Transport, Entertainment, Other — independent of Category, with "Other" as the defined fallback). Correction while implementing: "Transaction" was already defined in `CONTEXT.md` (research.md's finding was only half right) — only "Transaction Tag" needed adding.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared types, constants, and the mock-data service every user story depends on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 [P] Create `TransactionTagEnum` in `FinocchioClientServiceLayerMSC/src/Types/TransactionTagType.ts` with exactly the values `HOME = "Home"`, `FOOD = "Food"`, `OUTING = "Outing"`, `TRANSPORT = "Transport"`, `ENTERTAINMENT = "Entertainment"`, `OTHER = "Other"` — per data-model.md, `OTHER` is the defined fallback for any transaction that wouldn't clearly map to another tag
- [X] T003 [P] Create `TransactionModel` interface in `FinocchioClientServiceLayerMSC/src/Types/TransactionType.ts` with fields `id: string`, `categoryId: string`, `amount: number`, `note: string`, `date: string` (ISO 8601), `tag: TransactionTagEnum`, `memberId?: string` — per data-model.md, `memberId` is present only when the owning category is Shared, and `amount` must be validated `> 0` wherever a transaction is created (enforced at the call site, not in the type itself)
- [X] T004 [P] Create `CategoryDetailScreenCON.ts` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Constants/` with a `TRANSACTION_TAG_ICON_MAP: Record<TransactionTagEnum, keyof typeof Ionicons.glyphMap>` (one icon per tag) plus the screen's text constants (page overflow-action accessibility label, add-transaction button label, add-transaction sheet title, transaction-detail sheet title, transactions-section "See All" label, zero-transactions empty-state heading/description) — depends on T002
- [X] T005 [P] Create `CategoryDetailScreenModel.ts` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Models/` with `CategoryDetailScreenChartModeEnum` (`TAG = "Tag"`, `PERSON = "Person"`) and `TransactionBreakdownSegmentModel` (`key: string`, `label: string`, `amount: number`, `percentageOfTotal: number`, `color: string`, `isTopContributor: boolean`) — per data-model.md
- [X] T006 Create `CategoryDetailScreenService.ts` singleton (`.current`) in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Services/` with: a `MOCK_TRANSACTIONS: Record<string, TransactionModel[]>` seed covering all 5 categories in `MOCK_DASHBOARD_CATEGORIES`, seeding at least one category (e.g. "Home", id `"1"`) with **more than 5** transactions so the "only 5 most recent shown" and "See All" scenarios are exercisable, and at least one category with **zero** transactions so the zero-state is exercisable; `getTransactionsForCategory(categoryId: string): TransactionModel[]` returning that category's transactions newest-first; `addTransaction(categoryId: string, transaction: TransactionModel): void` appending in-memory only (no persistence, per FR-015) — depends on T002, T003
- [X] T007 Implement `getBreakdownByTag(categoryId: string): TransactionBreakdownSegmentModel[]` and `getBreakdownByPerson(categoryId: string): TransactionBreakdownSegmentModel[]` on `CategoryDetailScreenService` — group the category's transactions by `tag` or `memberId` respectively, compute each segment's `amount` and `percentageOfTotal` (rounded) of the category's total spend, sort descending by `amount`, set `isTopContributor: true` on exactly the first element of the `getBreakdownByPerson` result, and return `[]` when the category has zero transactions (feeds the chart's zero-state) — per data-model.md; depends on T005, T006
- [X] T008 [P] Add `CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE: string = "/Routes/CategoryTransactionHistoryScreenRoute"` to `FinocchioClientServiceLayerMSC/src/Constants/ApplicationRouteCON.tsx`, alongside the existing route constants

**Note added during implementation**: T007's `color` field required 6 new named chart-color tokens that didn't exist yet (`ColorFactoryCON.TAG_HOME/FOOD/OUTING/TRANSPORT/ENTERTAINMENT/OTHER` + `_TEXT` variants), added to `ApplicationBaselineColorStateStoreInterface.ts`, both palettes in `ApplicationBaselineColorStateStore.ts`, and `ColorFactoryCON.tsx`, per `CODING-RULES.md`'s "never hardcode a color string" rule — confirmed with the user rather than picked silently (hex values + the "By Person" cycle-through-Tag-colors approach were both explicitly confirmed, 2026-11-29).

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - See this category's spending at a glance (Priority: P1) 🎯 MVP

**Goal**: Tapping a category card opens its detail page showing, before scrolling, a spending-breakdown chart (with a Tag/Person segmented control) and budget cap/used/remaining — scoped to that exact category.

**Independent Test**: Tap any category card from the main dashboard; confirm the detail page renders a chart and budget figures matching that category's own mock data (name, color, amounts), for both a Personal category (Tag-only) and a Shared category (Tag + Person).

### Implementation for User Story 1

- [X] T009 [US1] Create `SegmentedControlSharedComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Components/Shared/` — generic sliding-indicator toggle per contracts/ui-contracts.md (`options: {value, label}[]`, `value`, `onChange`), built with Reanimated's `LinearTransition`/a measured indicator the same way `CreateCategoryScreenBudgetStepStaticComponent`'s period selector already does; when `options.length === 1`, render a single non-interactive label instead of a fake toggle
- [X] T010 [US1] Create `CategoryDetailScreenChartSectionStaticComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Components/static/` — renders `SegmentedControlSharedComponent` above a `react-native-gifted-charts` `PieChart`; offers only `TAG` when the category is Personal, and both `TAG`/`PERSON` when Shared (FR-004, Edge Cases); feeds the chart from `CategoryDetailScreenService.current.getBreakdownByTag`/`getBreakdownByPerson`; visually highlights the `isTopContributor` segment in Person mode (SC-003); renders a defined zero-spend empty state when the breakdown array is empty — depends on T005, T007, T009
- [X] T011 [US1] Create `CategoryDetailScreenBudgetStatusStaticComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Components/static/` — renders budget cap/used/remaining via `DashboardScreenService.current.calculateProgress()` / `.resolveProgressBarColor()` / `.formatCurrency()`, flags an over-cap state with the same `PROGRESS_BAR_DANGER_TEXT_COLOR` treatment the dashboard card already uses (FR-007), and surfaces the category's `periodLabel` (FR-018)
- [X] T012 [US1] Rewrite `CategoryDetailScreenController.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/` — keep loading the category via `DashboardScreenService.current.getCategoryById(categoryId)` and the category-colored background from the existing placeholder; add `BottomSheetHeaderSharedComponent` as the page header (`leadingIconName="chevron-back"`, `onLeadingPress={() => router.back()}`, one trailing overflow action whose menu contents are out of scope per spec.md's Assumptions — no-op `onPress` for now) above the rest of the content; render `CategoryDetailScreenBudgetStatusStaticComponent` then `CategoryDetailScreenChartSectionStaticComponent` below the header — depends on T010, T011. **Note added during implementation**: `BottomSheetHeaderSharedComponent` only supported a fixed `ColorFactoryCON.INK` title/leading-icon color, which doesn't contrast reliably against an arbitrary category background color in dark mode (category colors are identity colors, not theme-reactive, unlike INK) -- added optional `titleColor`/`leadingIconColor` props (default to the existing INK behavior, zero impact on other call sites) rather than forking a new header component.

**Checkpoint**: User Story 1 is fully functional and testable independently.

---

## Phase 4: User Story 2 - Review this category's most recent transactions (Priority: P2)

**Goal**: Below the overview, show the category's 5 most recent transactions as reusable cards under a reusable section header; tapping a card opens a read-only detail sheet.

**Independent Test**: Open a category's detail page; confirm up to 5 transaction cards appear newest-first with correct mock data (including Tag), independent of the chart/budget figures above; tap a card and confirm its read-only detail sheet.

### Implementation for User Story 2

- [X] T013 [P] [US2] Create `SectionHeaderSharedComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Components/Shared/` per contracts/ui-contracts.md — `title: string`, optional `trailingLabel`/`onTrailingPress` for the header-only vs. header-with-trailing-action states (FR-009)
- [X] T014 [P] [US2] Create `TransactionCardSharedComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Components/Shared/` per contracts/ui-contracts.md — `transaction: TransactionModel`, `accentColor: string`, optional `onPress`; displays note, amount (`DashboardScreenService.current.formatCurrency`), date, and the transaction's Tag (icon + label) — depends on T003, T004. **Note added during implementation**: `TRANSACTION_TAG_ICON_MAP` moved out of `CategoryDetailScreenCON` into a new app-wide `src/Constants/TransactionTagCON.ts`, since a `Components/Shared/` component can't depend on a Feature's own Constants file (it wasn't actually CategoryDetailScreen-specific presentation, as data-model.md had assumed).
- [X] T015 [US2] Create `CategoryDetailScreenTransactionDetailSheetStaticComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Components/static/` — read-only content for a `BottomSheetSharedComponent` showing one `TransactionModel`'s full details (amount, note, date, Tag, Member if the category is Shared), with no edit/delete affordance (FR-010a) — depends on T003
- [X] T016 [US2] Extend `CategoryDetailScreenController.tsx` — add a transactions section using `SectionHeaderSharedComponent` (title + "See All" trailing action that navigates to `ApplicationRouteCON.CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE` with the current `categoryId`) and up to 5 most-recent `TransactionCardSharedComponent` entries from `CategoryDetailScreenService.current.getTransactionsForCategory(categoryId)`; tapping a card opens `CategoryDetailScreenTransactionDetailSheetStaticComponent` inside a `BottomSheetSharedComponent`; render a defined "nothing yet" empty state when the category has zero transactions (FR-017) — depends on T013, T014, T015, T008, T012

**Checkpoint**: User Stories 1 AND 2 both work independently.

---

## Phase 5: User Story 3 - Add a transaction to this category (Priority: P3)

**Goal**: A full-width primary action button opens a bottom sheet to add a transaction; a valid submission updates the transactions list, budget figures, and chart live; an invalid amount blocks submission with the app's shared invalid-field feedback.

**Independent Test**: Tap the add-transaction button, submit a valid entry, and confirm it appears in the list and is reflected in the budget-used figure and chart without leaving the page; separately, attempt to submit with an empty/zero/non-numeric amount and confirm submission is blocked with shake+red+haptic feedback.

### Implementation for User Story 3

- [X] T017 [US3] Create `CategoryDetailScreenAddTransactionSheetStaticComponent.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Components/static/` — controlled `amount`/`note`/`tag` fields using `TextInputSharedComponent`; a horizontal chip row over `TransactionTagEnum`'s values (using `ColorFactoryCON.CHIP_BACKGROUND`) for tag selection, defaulting to `OTHER`; on submit, block and trigger `useShakeAnimationHook` when `amount` is empty, `0`, or non-numeric (per spec clarification — the amount must be a valid number `> 0`), otherwise call back up with a new `TransactionModel` — depends on T002, T003, T004
- [X] T018 [US3] Extend `CategoryDetailScreenController.tsx` — render `AccentActionButtonSharedComponent` with `width="full"` as the add-transaction button, wire it to open `CategoryDetailScreenAddTransactionSheetStaticComponent` in a `BottomSheetSharedComponent`, and on a valid submit call `CategoryDetailScreenService.current.addTransaction(categoryId, transaction)` then update the controller's local transactions state so the recent-transactions list, budget-used figure, and chart all reflect the new transaction immediately without navigating away (FR-014) — depends on T017, T012, T016, T006. **Note added during implementation**: `CategoryDetailScreenBudgetStatusStaticComponent` (T011) needed a new optional `spentAmount` override prop, since its budget-used figure previously read only `category.spentAmount` (a static mock field unrelated to the live transactions list) — defaults to the old behavior when omitted, so US1 is unaffected.

**Checkpoint**: User Stories 1, 2, AND 3 all work independently.

---

## Phase 6: User Story 4 - See a category's full transaction history (Priority: P4)

**Goal**: "See All" opens a dedicated page listing every transaction for that category only; going back returns to the category detail page in its prior scroll state.

**Independent Test**: From a category's recent-transactions section, tap "See All"; confirm a new page lists that category's complete (mock) transaction list only, then confirm going back returns to the detail page as left.

### Implementation for User Story 4

- [X] T019 [US4] Create `CategoryTransactionHistoryScreenCON.ts` in `FinocchioClientServiceLayerMSC/src/Features/CategoryTransactionHistoryScreen/Constants/` with the page's title fallback and any list-section text constants
- [X] T020 [US4] Create `CategoryTransactionHistoryScreenController.tsx` in `FinocchioClientServiceLayerMSC/src/Features/CategoryTransactionHistoryScreen/` — read `categoryId` via `useLocalSearchParams`, load the category via `DashboardScreenService.current.getCategoryById` and its full list via `CategoryDetailScreenService.current.getTransactionsForCategory`, render `BottomSheetHeaderSharedComponent` as its header (back action only), and list every transaction for that category using `TransactionCardSharedComponent`, each tappable into the same read-only detail-sheet pattern as US2 — depends on T014, T006, T019. **Note added during implementation**: `CategoryDetailScreenTransactionDetailSheetStaticComponent` (T015) was promoted to an app-wide `src/Components/Shared/TransactionDetailSheetSharedComponent.tsx` once this second feature needed it too, same reasoning as T014's `TransactionTagCON` move.
- [X] T021 [US4] Create `FinocchioClientServiceLayerMSC/src/app/Routes/CategoryTransactionHistoryScreenRoute.tsx` rendering `CategoryTransactionHistoryScreenController`, matching the existing `*ScreenRoute.tsx` convention exactly — depends on T020, T008

**Checkpoint**: All 4 user stories independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verification across all stories — no new user-facing behavior.

- [ ] T022 [P] Verify dark/light theme and large system text-size settings across `CategoryDetailScreen` and `CategoryTransactionHistoryScreen` (Edge Cases) — confirm no clipped text or broken layout, with no bespoke exception needed since all styling already goes through `ColorFactoryCON`/`EdgeInsetsCON`. **Not completed during implementation**: `mobile_diagnose` found no connected Android device or emulator in this environment (`verdict: "blocked"`, no AVD installed) — needs the user's own device/simulator.
- [X] T023 [P] ~~Add unit tests for `CategoryDetailScreenService.getBreakdownByTag`/`getBreakdownByPerson`~~ — **Skipped per explicit user decision** (2026-11-29): this would have been the first test file in the entire frontend codebase, so the file-location/naming convention was asked about first rather than invented; the user chose to skip adding a test file for this feature and leave the testing convention as a separate, later decision.
- [X] T024 Ran `echo '/// <reference types="expo/types" />' > expo-env.d.ts && bunx tsc --noEmit` from `FinocchioClientServiceLayerMSC/`, then `rm -rf dist && bunx expo export --platform ios && rm -rf dist` — both clean, no errors (2168 modules bundled for iOS).
- [ ] T025 Run quickstart.md's 11 manual validation scenarios end-to-end on a connected device/simulator. **Not completed during implementation**: same reason as T022 — no device/emulator available in this environment. Needs the user to run this manually (or connect a device/start an emulator so it can be driven via ARTEMIS).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately, and can run in parallel with everything else.
- **Foundational (Phase 2)**: No dependency on Setup; BLOCKS all user stories (T002–T008 must all complete first).
- **User Stories (Phase 3–6)**: All depend on Foundational phase completion, then proceed in priority order (P1 → P2 → P3 → P4) since US2's "See All" wiring needs US1's controller shell, US3 extends the same controller again, and US4 is the natural last increment — but each story's own *files* are independently testable once its phase completes.
- **Polish (Phase 7)**: Depends on all 4 user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational. No dependency on other stories.
- **User Story 2 (P2)**: Starts after Foundational; its controller task (T016) builds on US1's controller shell (T012) but is independently testable once both are done.
- **User Story 3 (P3)**: Starts after Foundational; its controller task (T018) builds on T012/T016 the same way.
- **User Story 4 (P4)**: Starts after Foundational; only needs T008 (route constant) and T014/T006 from earlier phases — could technically be built in parallel with US2/US3 by a second developer, since its own screen is a separate file tree.

### Within Each User Story

- Shared components (T009, T013, T014) before the static components/controller code that consumes them.
- Static components before the controller wiring that renders them.
- Story complete (checkpoint) before moving to the next priority, in a solo-developer / sequential build.

### Parallel Opportunities

- T001 (Setup) can run anytime, in parallel with everything.
- T002, T003, T004, T005, T008 (Foundational, marked [P]) can run in parallel — different files, no cross-dependencies among them.
- T013 and T014 ([US2], marked [P]) can run in parallel — different shared components.
- With a second developer: once Foundational is done, User Story 4 (T019–T021) can be built in parallel with User Stories 2–3, since it touches an entirely separate feature folder.
- T022 and T023 (Polish, marked [P]) can run in parallel.

---

## Parallel Example: Foundational Phase

```bash
# Launch all parallelizable Foundational tasks together:
Task: "Create TransactionTagEnum in FinocchioClientServiceLayerMSC/src/Types/TransactionTagType.ts"
Task: "Create TransactionModel in FinocchioClientServiceLayerMSC/src/Types/TransactionType.ts"
Task: "Create CategoryDetailScreenCON.ts in FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Constants/"
Task: "Create CategoryDetailScreenModel.ts in FinocchioClientServiceLayerMSC/src/Features/CategoryDetailScreen/Models/"
Task: "Add CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE to ApplicationRouteCON.tsx"
```

## Parallel Example: User Story 2

```bash
Task: "Create SectionHeaderSharedComponent.tsx in FinocchioClientServiceLayerMSC/src/Components/Shared/"
Task: "Create TransactionCardSharedComponent.tsx in FinocchioClientServiceLayerMSC/src/Components/Shared/"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories).
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: tap through a Personal and a Shared category; confirm the chart/segmented-control/budget status all render correctly and scoped to the right category.
5. This alone is a demoable MVP — the rest of the dashboard page now shows real content instead of a blank colored `View`.

### Incremental Delivery

1. Setup + Foundational → foundation ready.
2. User Story 1 → validate independently → MVP.
3. User Story 2 → validate independently (recent transactions + detail sheet).
4. User Story 3 → validate independently (add transaction, including the invalid-amount block).
5. User Story 4 → validate independently (full history page + back-navigation state).
6. Polish phase → theme/text-scale pass, service unit tests, typecheck/export, full quickstart run.

### Solo Build (this project's actual working pattern so far)

Given this project's established "commit and push after every change" workflow, work sequentially: Setup → Foundational → US1 → US2 → US3 → US4 → Polish, committing at each task or small logical group, verifying with `tsc`/`expo export` after non-trivial changes per this project's standing verification ritual.
