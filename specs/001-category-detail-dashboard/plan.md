# Implementation Plan: Category Detail Dashboard

**Branch**: `001-category-detail-dashboard` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-category-detail-dashboard/spec.md`

## Summary

Turn the existing `CategoryDetailScreen` placeholder (currently a single colored `View`) into the real per-category dashboard the spec describes: a header (back + overflow), a segmented Tag/Person breakdown chart, a budget cap/used/remaining status, a 5-most-recent transactions section with a full-width add-transaction FAB, a read-only transaction-detail sheet, and a "See All" link to a new full transaction history screen. Everything is frontend-only, mock/in-memory data (no backend, no WatermelonDB, no real AI tag classification) — this plan's job is to slot the feature into the existing MSC (Model-Service-Controller) frontend convention and reuse what the codebase already has (chart library, bottom sheet, form inputs, shake-validation) rather than introduce new patterns.

## Technical Context

**Language/Version**: TypeScript (strict), Expo SDK 58, React Native 0.88, React 19.3 — matches the whole app's existing non-negotiables (`CLAUDE.md`); no new runtime/language choice for this feature.

**Primary Dependencies**:
- `react-native-gifted-charts` — already an installed dependency, currently unused anywhere in the app. Reused here for the "By Tag" / "By Person" pie/donut breakdown chart (FR-003–FR-006). No new chart library added.
- `react-native-reanimated` 4.7.1 + `react-native-worklets` — for the new `SegmentedControlSharedComponent`'s sliding-indicator transition and the existing press/shake animation hooks reused by the add-transaction form.
- `expo-router` — navigation to/from `CategoryDetailScreen` and the new `CategoryTransactionHistoryScreen`, same `router.push`/`useLocalSearchParams` pattern already used for `CategoryDetailScreenRoute`.
- `zustand` (via `ColorFactoryCON`) — theming; no new store needed (see Scale/Scope below).

**Storage**: N/A for this feature. All data (transactions, breakdown figures) is mock/hardcoded + in-memory `useState`, per FR-015 and the spec's Assumptions — no WatermelonDB, no API calls.

**Testing**: Jest + React Native Testing Library (existing project stack). This feature's testable logic is concentrated in a new `CategoryDetailScreenService` (breakdown-by-Tag/by-Person math, zero-transaction and over-cap edge cases) — unit-tested the same way `DashboardScreenService`'s pure methods already are. Gesture/visual polish (chart animation, segmented-control feel) is verified manually via `quickstart.md`, consistent with how this app's existing animated UI has been verified throughout its build so far.

**Target Platform**: iOS/Android via the project's existing Expo custom dev client (no new platform constraint introduced by this feature).

**Project Type**: Mobile app (Expo Router) — extends the existing single-frontend-project structure; no new project/package.

**Performance Goals**: No new numeric target; chart/segmented-control motion should read as fluid (spring-based, no dropped frames) consistent with the apple-motion treatment already applied elsewhere in this app (Dashboard card stacking, bottom sheets).

**Constraints**:
- Must visually match the existing design system exactly — `ColorFactoryCON`/`EdgeInsetsCON` only, no hardcoded colors/spacing (per `CODING-RULES.md` and FR-016/SC-007).
- Mock/frontend-only — no backend, no real AI tag classification (FR-015).
- New reusable pieces (section header, transaction card) must be genuine app-wide shared components, not page-local markup with a shared name (FR-009, FR-010, SC-006).

**Scale/Scope**: 1 existing placeholder screen fleshed out (`CategoryDetailScreen`), 1 new screen (`CategoryTransactionHistoryScreen`), 3 new app-wide shared components, 2 new `src/Types/` entries (Transaction, Transaction Tag), mock transaction data for the 5 existing dashboard categories. No new global Zustand store — transaction state for this pass is local to `CategoryDetailScreenController`'s `useState`, since no other screen needs to read it yet (confirmed scope-bounded by the spec's Assumptions).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is still the unfilled template scaffold (`[PROJECT_NAME] Constitution`, all placeholders) — it has never been ratified for this project, so there are no formal constitution gates to evaluate here. This project's actual governing documents are `CLAUDE.md` (repo-level non-negotiables) and `FinocchioClientServiceLayerMSC/CODING-RULES.md` (frontend MSC convention), both already read and applied throughout this plan:

- MSC structure (`{Screen}ScreenController` / `Components/static` / `Models` / `Services` / `Constants`) — followed for both screens.
- Services/Constants as singleton classes (`.current`) — followed (`CategoryDetailScreenService`, `CategoryTransactionHistoryScreenCON` etc.).
- No hardcoded colors/spacing — all styling via `ColorFactoryCON`/`EdgeInsetsCON`.
- Navigation targets only via `ApplicationRouteCON` constants — followed for the new history-screen route.
- Haptics only via `ApplicationPhysicalFeedback` — followed (reused by existing hooks/components, no direct `expo-haptics` import).

No violations identified. Complexity Tracking table left empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-category-detail-dashboard/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
FinocchioClientServiceLayerMSC/src/
├── Components/Shared/
│   ├── SectionHeaderSharedComponent.tsx            # NEW — reusable section header (FR-009)
│   ├── TransactionCardSharedComponent.tsx          # NEW — reusable transaction card (FR-010)
│   └── SegmentedControlSharedComponent.tsx         # NEW — By Tag / By Person toggle (FR-004)
│
├── Types/
│   ├── TransactionType.ts                          # NEW — TransactionModel (used by 2 features from day one)
│   └── TransactionTagType.ts                        # NEW — TransactionTagEnum + label/icon map
│
├── Features/
│   ├── CategoryDetailScreen/                       # EXISTING placeholder, fleshed out
│   │   ├── CategoryDetailScreenController.tsx      # rewritten: header, chart, budget, transactions, FAB, sheets
│   │   ├── Components/static/
│   │   │   ├── CategoryDetailScreenBudgetStatusStaticComponent.tsx   # NEW
│   │   │   ├── CategoryDetailScreenChartSectionStaticComponent.tsx   # NEW (segmented control + chart)
│   │   │   ├── CategoryDetailScreenAddTransactionSheetStaticComponent.tsx     # NEW (sheet content)
│   │   │   └── CategoryDetailScreenTransactionDetailSheetStaticComponent.tsx  # NEW (sheet content)
│   │   ├── Constants/CategoryDetailScreenCON.ts    # extended (currently doesn't exist yet — created here)
│   │   ├── Models/CategoryDetailScreenModel.ts     # NEW — chart-mode enum, breakdown-segment shape
│   │   └── Services/CategoryDetailScreenService.ts # NEW — mock transactions, breakdown math, reuses DashboardScreenService for progress/currency
│   │
│   └── CategoryTransactionHistoryScreen/           # NEW feature
│       ├── CategoryTransactionHistoryScreenController.tsx
│       └── Constants/CategoryTransactionHistoryScreenCON.ts
│
├── Constants/ApplicationRouteCON.tsx                # extended: CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE
│
└── app/Routes/CategoryTransactionHistoryScreenRoute.tsx   # NEW
```

**Structure Decision**: Single existing Expo Router mobile app (`FinocchioClientServiceLayerMSC/`) — no new project/package. Both screens follow the established `src/Features/{Screen}Screen/` MSC convention exactly. The three new reusable primitives go in the top-level `src/Components/Shared/` folder (the app-wide `*SharedComponent.tsx` convention already used by `BottomSheetSharedComponent`, `TextInputSharedComponent`, etc.), not a feature-local `Components/shared/`, because FR-009/FR-010 require them to be genuinely reusable across the app, not just within `CategoryDetailScreen`. `Transaction`/`TransactionTag` are promoted straight to `src/Types/` (rather than living in one feature's `Models/`) because two features (`CategoryDetailScreen` and `CategoryTransactionHistoryScreen`) need them from the first implementation, which is exactly `CODING-RULES.md`'s stated threshold for promoting a feature-local type to a global one.
