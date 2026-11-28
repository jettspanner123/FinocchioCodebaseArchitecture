# Phase 1 Data Model: Category Detail Dashboard

All shapes below are mock/in-memory TypeScript types — no database, no API payloads (FR-015). Per `CODING-RULES.md`'s Global Types rule, `TransactionModel` and `TransactionTagEnum` are promoted straight to `src/Types/` because two features (`CategoryDetailScreen`, `CategoryTransactionHistoryScreen`) need them from day one.

## TransactionTagEnum — `src/Types/TransactionTagType.ts`

```typescript
export enum TransactionTagEnum {
  HOME = "Home",
  FOOD = "Food",
  OUTING = "Outing",
  TRANSPORT = "Transport",
  ENTERTAINMENT = "Entertainment",
  OTHER = "Other",
}
```

- Illustrative first-pass set per `spec.md`'s Assumptions — refinable later, not fixed by this plan.
- `OTHER` is the defined fallback (spec Edge Cases) for any transaction whose note wouldn't clearly map to a tag — in this mock pass, that just means any mock `Transaction` not explicitly given another tag defaults to `OTHER`.
- A label/icon map (`TRANSACTION_TAG_ICON_MAP: Record<TransactionTagEnum, keyof typeof Ionicons.glyphMap>`) lives in `CategoryDetailScreenCON` (screen-specific presentation detail, not part of the shared type itself).

## TransactionModel — `src/Types/TransactionType.ts`

```typescript
export interface TransactionModel {
  id: string;
  categoryId: string;        // matches DashboardCategoryModel.id
  amount: number;
  note: string;
  date: string;               // ISO 8601, e.g. "2026-11-20T14:30:00.000Z"
  tag: TransactionTagEnum;
  memberId?: string;           // present only when the owning category is Shared
}
```

- **Relationships**: Many `TransactionModel`s belong to exactly one `DashboardCategoryModel` (`categoryId`), and optionally reference one `DashboardCategoryMemberModel` (`memberId`, Shared categories only) — both existing types, unchanged (`FinocchioClientServiceLayerMSC/src/Features/DashboardScreen/Models/DashboardScreenModel.ts`).
- **Validation rules** (enforced in `CategoryDetailScreenController`'s add-transaction handler, per clarification #1):
  - `amount` must be a valid number `> 0` — empty, zero, or non-numeric input blocks submission and triggers `useShakeAnimationHook`.
  - `note` — free text, no length rule specified by the spec; left unconstrained.
  - `tag` — must be one of `TransactionTagEnum`'s values; the add-transaction sheet always has one selected by default (`OTHER`) so a value always exists.
  - `memberId` — only collected/shown when the category is Shared; omitted entirely for Personal categories.
- **Lifecycle**: Create-only in this pass. No edit/delete (per clarification #2's follow-up) — once added, a mock transaction is immutable and append-only for the session's lifetime (not persisted across app restarts).

## CategoryDetailScreenChartModeEnum — `src/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel.ts`

```typescript
export enum CategoryDetailScreenChartModeEnum {
  TAG = "Tag",
  PERSON = "Person",
}
```

- Drives `SegmentedControlSharedComponent`'s selected value on the detail page.
- `PERSON` is only ever offered as an option when `category.categoryType === "Shared"` (FR-004); for a Personal category the segmented control renders with only the `TAG` option present — not merely disabled (spec Edge Cases).

## TransactionBreakdownSegmentModel — `src/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel.ts`

```typescript
export interface TransactionBreakdownSegmentModel {
  key: string;              // TransactionTagEnum value, or a Member's id
  label: string;             // Tag label, or Member's name
  amount: number;
  percentageOfTotal: number; // 0–100, rounded for display
  color: string;             // resolved from ColorFactoryCON / category palette, see below
  isTopContributor: boolean; // true for exactly one segment in "By Person" mode (SC-003)
}
```

- One shared shape feeds both chart modes (`CategoryDetailScreenService.getBreakdownByTag()` / `.getBreakdownByPerson()`), both returning `TransactionBreakdownSegmentModel[]` sorted descending by `amount` — this is what `react-native-gifted-charts`'s `PieChart` consumes directly (mapped to its `{value, color, text}` slice shape at render time).
- `isTopContributor` is computed once per "By Person" result (the first element after the descending sort) so the chart/legend can highlight it (SC-003) without the component re-deriving "who's highest" itself.
- Zero-transaction categories produce an empty array; the chart section renders the zero-state described in spec Edge Cases rather than an empty/broken chart.

## Existing types reused unchanged

- `DashboardCategoryModel`, `DashboardCategoryMemberModel`, `DashboardCategoryType` (`DashboardScreenModel.ts`) — no new fields added, per the spec's Assumptions. `CategoryDetailScreenController` receives the category via `DashboardScreenService.current.getCategoryById(categoryId)`, exactly as the current placeholder already does.
