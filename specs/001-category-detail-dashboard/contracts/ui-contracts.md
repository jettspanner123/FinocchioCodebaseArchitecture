# Phase 1 Contracts: Category Detail Dashboard

This is a mobile app with no external API surface for this feature (FR-015 — frontend-only, mock data). The interfaces this feature exposes to the rest of the app are: (1) the three new reusable shared components' prop contracts, which other features will depend on per SC-006, and (2) the two screen routes' navigation params. Both are documented here instead of a REST/RPC contract.

## Shared Component Contracts

### `SectionHeaderSharedComponent` — `src/Components/Shared/SectionHeaderSharedComponent.tsx`

```typescript
interface SectionHeaderSharedComponentProps {
  title: string;
  trailingLabel?: string;       // e.g. "See All" — omit for header-only state
  onTrailingPress?: () => void; // required if trailingLabel is set
}
```

- **States** (FR-009): header-only (no `trailingLabel`/`onTrailingPress`), or header-with-trailing-action (both provided). The trailing action is a plain label+chevron affordance whose `onPress` is fully owned by the caller — it can navigate (`router.push`), open a bottom sheet, or do anything else; this component has no opinion on what the action does.
- **Reuse proof (SC-006)**: used by `CategoryDetailScreenController` (recent-transactions section, "See All" → `CategoryTransactionHistoryScreen`) and intended to be reused as-is by any future section elsewhere in the app without modification.

### `TransactionCardSharedComponent` — `src/Components/Shared/TransactionCardSharedComponent.tsx`

```typescript
interface TransactionCardSharedComponentProps {
  transaction: TransactionModel;
  accentColor: string;      // the owning category's color, for the tag/icon accent
  onPress?: () => void;      // opens the read-only detail bottom sheet (FR-010a)
}
```

- Displays note, amount (via `DashboardScreenService.current.formatCurrency`), date, and the transaction's `TransactionTagEnum` (icon + label from `CategoryDetailScreenCON.TRANSACTION_TAG_ICON_MAP`).
- Used identically in both the recent-transactions section (`CategoryDetailScreen`) and the full history list (`CategoryTransactionHistoryScreen`) — same component, no per-screen variant.

### `SegmentedControlSharedComponent` — `src/Components/Shared/SegmentedControlSharedComponent.tsx`

```typescript
interface SegmentedControlSharedComponentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlSharedComponentProps<T extends string> {
  options: SegmentedControlSharedComponentOption<T>[]; // 2+ options; for Personal categories, callers pass exactly 1
  value: T;
  onChange: (value: T) => void;
}
```

- Generic over its option type so it can drive `CategoryDetailScreenChartModeEnum` here, and any other two-or-more-option toggle elsewhere later, without a Category-Detail-specific prop shape leaking into a shared component.
- When `options.length === 1` (Personal category, Tag-only), the component renders a single non-interactive label rather than a fake toggle — matches the spec's Edge Case ("must not appear at all, not just be disabled" is about the *second* option, not this control itself needing a special single-option mode).

## Route Contracts

### `ApplicationRouteCON.CATEGORY_DETAIL_SCREEN_ROUTE` (existing, unchanged)

- Params (query string via `useLocalSearchParams`): `{ categoryId: string }`
- Already implemented by the current placeholder `CategoryDetailScreenController`; this feature fleshes out its body, not its navigation contract.

### `ApplicationRouteCON.CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE` (new)

- Route file: `src/app/Routes/CategoryTransactionHistoryScreenRoute.tsx`
- Params: `{ categoryId: string }` — same pattern as the category detail route, so the history page can independently load the category (name/color for its header) and its full transaction list via `CategoryDetailScreenService.current.getTransactionsForCategory(categoryId)`.
- Back behavior: plain `router.back()` (native stack), landing the user back on `CategoryDetailScreen` in its prior scroll position for free, since Expo Router's native stack preserves mounted screen state by default (US4, Acceptance Scenario 2) — no custom state restoration needed.
