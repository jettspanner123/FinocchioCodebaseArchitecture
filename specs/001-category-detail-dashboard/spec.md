# Feature Specification: Category Detail Dashboard

**Feature Branch**: `001-category-detail-dashboard`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "As you already know about the application and all When any of the category cards are clicked a new page is opened right There There I want a proper dashboard The first thing they will see Apart from the header the back button and the 3.menu button Is a pie chart a really fancy looking pie chart I will give you an example on what After the pie chart there will be the transactions section The transaction section will be having reusable transaction Cards By default there will be only five cards the most recent five cards That section will be having a section header which is going to be a shared component throughout the application That shared component will be reusable it can have multiple states like a simple section Or it can have a simple section along with a see all button or any kind of button That will take you to some pages or bottom She eat something like that These are the things that is a must Now what I want you to do is research about what a proper dashboard Should look like for a mobile application Like what things shall I put or shall we put in there that will be useful for the user You're already know about the targeted users and all right Also follow the design scheme of the entire application Also the section I told you about see all transaction section header the button That will take the user to a new page that page will be holding all the transactions for that category card For Everything is mock And front end only No backend involved in yet Also somewhere in the page there should be the Budget For that category And the used portion as well things like that If you have any question please ask me"

## Clarifications

Three scope questions were raised while drafting this spec and resolved directly with the user before finalizing it (no separate `/speckit-clarify` pass was needed):

1. **Pie chart composition**: The chart breaks this category's own transactions down by **Transaction Tag** (a small, pre-made set of everyday labels — Home, Food, Outing, Transport, Entertainment, Other — eventually auto-assigned by a backend AI reading each transaction's note; not implemented in this frontend-only pass, so mock transactions simply carry a pre-set tag value). A **segmented control directly above the chart** lets the user switch the same chart between "By Tag" and, for Shared categories only, "By Person."
2. **Adding a transaction**: In scope. A full-width, prominently anchored primary action button (functioning as this page's floating action button, not a traditional small circular one) opens a bottom sheet to add a new transaction to this category.
3. **Shared-category member breakdown**: In scope. Shared categories show a per-Member spend breakdown (amount and share of this category's total), highlighting who has spent the most — surfaced as the "By Person" segment of the same chart from Q1, not a separate section.

### Session 2026-11-29

- Q: When a user tries to submit the add-transaction bottom sheet without a valid amount (empty, zero, or non-numeric), what should happen? → A: Block submission; sheet stays open with inline validation feedback, reusing the app's existing shared invalid-field treatment (shake + red + haptic), until the amount is valid.
- Q: Should tapping a transaction card do anything? → A: Yes — it opens a read-only detail bottom sheet showing the transaction's full info (amount, note, date, Tag, and Member if the category is Shared); no editing or deleting from this sheet in this pass.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See this category's spending at a glance (Priority: P1)

A user taps one of their category cards on the main dashboard and lands on that category's own detail page. Before scrolling, they can immediately see how this category's budget is doing for the current period: a prominent, good-looking visual breakdown of spending, and a clear statement of the budget cap, how much has been used, and how much remains.

**Why this priority**: This is the entire reason the page exists — a user opens a category specifically to understand "how am I doing on this budget right now?" Every other element on the page is secondary to this.

**Independent Test**: Can be fully tested by tapping any category card from the main dashboard and confirming the detail page renders with mock budget/spend data and a tag-breakdown chart for that specific category, matching the category tapped (name, color, amounts), without needing any other part of this feature to exist.

**Acceptance Scenarios**:

1. **Given** a user is on the main dashboard, **When** they tap a category card, **Then** a new page opens showing that category's name, a spending-breakdown chart, and its budget cap / used / remaining amounts.
2. **Given** a user is on a category's detail page, **When** they look at the top of the page, **Then** they see a back action and an overflow ("more options") action in the header, above the chart.
3. **Given** a category's detail page is open, **When** the user looks directly above the chart, **Then** they see a segmented control for choosing what the chart breaks spending down by.
4. **Given** the open category is a Personal category, **When** the user views the segmented control, **Then** only a "By Tag" option is available (no "By Person" option, since there's only one person).
5. **Given** the open category is a Shared category, **When** the user views the segmented control, **Then** both "By Tag" and "By Person" options are available, and switching between them updates the same chart in place.
6. **Given** a category is over its budget cap, **When** the user views its detail page, **Then** the budget status is visually distinguished from a category that is within budget (consistent with how over-cap spending is already flagged elsewhere in the app).
7. **Given** a category has no transactions yet this period, **When** the user views its detail page, **Then** the chart and budget status reflect zero spend rather than erroring or showing stale/placeholder data.

---

### User Story 2 - Review this category's most recent transactions (Priority: P2)

Below the spending overview, the user sees this category's five most recent transactions, each as its own card, under a section header consistent with how sections are headed everywhere else in the app.

**Why this priority**: Confirms *why* the numbers above look the way they do — the natural next question after "how am I doing?" is "on what?". Depends on User Story 1 existing (same page) but is independently viewable/testable on its own.

**Independent Test**: Can be fully tested by opening a category's detail page and confirming up to 5 transaction cards appear, most-recent-first, each showing that transaction's own mock data (including its Tag), independent of whether the chart or budget figures above are also present.

**Acceptance Scenarios**:

1. **Given** a category has more than 5 transactions, **When** its detail page loads, **Then** only the 5 most recent are shown in the section, newest first.
2. **Given** a category has 5 or fewer transactions, **When** its detail page loads, **Then** all of its transactions are shown and no "See All" affordance is required to see them all (though it may still appear for consistency).
3. **Given** a category has zero transactions, **When** its detail page loads, **Then** the transactions section communicates there's nothing yet, rather than appearing broken or showing an empty blank area.
4. **Given** the section header component is reused elsewhere in the app, **When** it's used here with a trailing action, **Then** it looks and behaves identically to its use elsewhere (same visual treatment, same interaction pattern) — this page does not fork its own one-off version.
5. **Given** a category's detail page is open, **When** the user taps a transaction card, **Then** a read-only bottom sheet opens showing that transaction's full details (amount, note, date, Tag, and Member if the category is Shared), with no option to edit or delete it.

---

### User Story 3 - Add a transaction to this category (Priority: P3)

The user taps a prominent, full-width primary action button anchored on the page, which opens a bottom sheet where they can enter a new transaction (at minimum an amount and a note) for this specific category. On submission, the new transaction appears in the recent-transactions list and is reflected in the budget figures and chart above, without leaving the page.

**Why this priority**: Turns the page from a read-only report into a genuinely useful tool, but only matters once a user already understands what they're looking at (Stories 1 and 2).

**Independent Test**: Can be fully tested by tapping the add-transaction button, filling the bottom sheet, submitting, and confirming the new (mock) transaction now appears in the transactions section and that the budget-used figure and chart have updated to include it — all without a backend, using only local mock data.

**Acceptance Scenarios**:

1. **Given** a user is on a category's detail page, **When** they tap the primary add-transaction button, **Then** a bottom sheet opens for entering a new transaction's details for this category.
2. **Given** the add-transaction bottom sheet is open, **When** the user submits a valid entry, **Then** the sheet closes, the new transaction appears at the top of the recent-transactions section, and the budget-used amount and chart reflect it immediately.
3. **Given** the add-transaction bottom sheet is open, **When** the user dismisses it without submitting, **Then** no transaction is added and the page is unchanged.
4. **Given** the add-transaction bottom sheet is open, **When** the user attempts to submit with an empty, zero, or non-numeric amount, **Then** submission is blocked, the sheet stays open, and the invalid field shows the app's standard invalid-input feedback (shake, red highlight, haptic) until a valid amount is entered.

---

### User Story 4 - See a category's full transaction history (Priority: P4)

From the recent-transactions section, the user taps "See All" and is taken to a dedicated page listing every transaction that belongs to this specific category.

**Why this priority**: Extends User Story 2 for the case where 5 isn't enough. Meaningful on its own (a real, navigable page), but only matters once a user already has a reason to want more than the recent 5.

**Independent Test**: Can be fully tested by tapping "See All" from a category's recent-transactions section and confirming a new page opens showing that category's complete (mock) transaction list, scoped only to that category.

**Acceptance Scenarios**:

1. **Given** a user is viewing a category's detail page, **When** they tap the "See All" action on the transactions section, **Then** a new page opens listing every transaction for that category only (not other categories').
2. **Given** a user is on the full transaction list page, **When** they go back, **Then** they return to the category detail page they came from, in the same scroll/state they left it.

---

### Edge Cases

- What happens when a category has zero transactions in the current period? (See User Story 1 / 2 acceptance scenarios — the chart, budget figures, and transaction section must each have a defined "nothing here yet" presentation, not an error or blank gap.)
- What happens when a category's spend exceeds its budget cap? The chart and the used/remaining figures must both be able to represent "over cap," not just "0–100% of cap."
- What happens when a Personal category is opened? The "By Person" segment must not appear at all (not just be disabled) — there is exactly one segment, "By Tag."
- What happens when a Shared category has only one Member who has actually logged any transactions? The "By Person" view must still render meaningfully (e.g., showing that one member at 100%), not assume at least two contributors.
- What happens when a transaction's note doesn't clearly map to any pre-made Tag? A defined fallback Tag ("Other") must exist so every transaction always has a Tag value for the chart to use.
- What happens when the device is in a very small or very large text-size / display-scale setting? Layout must remain usable without this page needing its own bespoke exception to how the rest of the app already handles this.
- What happens in dark mode vs. light mode? This page must honor the same theme the rest of the app is currently in — it cannot be light/dark-only.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST open a dedicated detail page for a category when its card is tapped from the main dashboard, scoped to that one category's own data.
- **FR-002**: The category detail page MUST present a header containing a back action and an overflow ("more options") action, positioned above the rest of the page's content.
- **FR-003**: The category detail page MUST present a visual chart breaking down this category's own transactions, as the first content below the header.
- **FR-004**: Directly above the chart, the page MUST present a segmented control for choosing the chart's breakdown dimension: "By Tag" (always available) and, only for Shared categories, "By Person."
- **FR-005**: The "By Tag" view MUST group this category's transactions by their Transaction Tag (a small pre-made set — e.g., Home, Food, Outing, Transport, Entertainment, Other) and show each tag's share of this category's total spend.
- **FR-006**: The "By Person" view (Shared categories only) MUST group this category's transactions by the Member who logged them and show each Member's spend amount and share of this category's total, making it clear at a glance who has spent the most.
- **FR-007**: The category detail page MUST present this category's budget cap, amount used, and amount remaining for the current period, worded/flagged consistently with how budget status is already shown on the main dashboard's category cards (including how an over-cap state is visually flagged).
- **FR-008**: The category detail page MUST present a transactions section showing, by default, only the 5 most recent transactions for this category, ordered newest-first.
- **FR-009**: The transactions section MUST use a reusable section-header component that is shared across the application (not unique to this page), supporting at minimum: a header-only state, and a header-with-trailing-action state (e.g., a "See All" button) where the action can navigate to a new page.
- **FR-010**: Each transaction MUST be presented as its own reusable transaction card component (not one-off markup per transaction), usable anywhere else in the app a transaction needs to be shown, and MUST display that transaction's assigned Tag.
- **FR-010a**: Tapping a transaction card MUST open a read-only bottom sheet showing that transaction's full details (amount, note, date, Tag, and Member if the category is Shared); this sheet MUST NOT offer editing or deleting the transaction in this pass.
- **FR-011**: The transactions section's trailing action ("See All") MUST navigate the user to a new page listing the complete transaction history for that specific category only.
- **FR-012**: The category detail page MUST present a prominent, full-width primary action button (this page's floating action button) that opens a bottom sheet for adding a new transaction to this category.
- **FR-013**: The add-transaction bottom sheet MUST capture, at minimum, an amount and a note for the new transaction, and MUST let the user assign it a Tag from the pre-made set (standing in for the AI auto-classification this frontend-only pass does not implement). It MUST block submission when the amount is empty, zero, or non-numeric, keeping the sheet open and showing the app's standard invalid-field feedback (shake, red highlight, haptic) until corrected.
- **FR-014**: Submitting the add-transaction sheet MUST update, on the same page without navigating away: the recent-transactions list, the budget-used/remaining figures, and the chart.
- **FR-015**: All data shown on this page and the full transaction history page (category details, chart, budget figures, transactions, members) MUST be mock/sample data — no backend or live data source is involved in this feature, and no real AI classification is performed.
- **FR-016**: The category detail page and the full transaction history page MUST visually match the rest of the application's established design language (color system, spacing, typography, card styling, light/dark theming) rather than introducing a new, one-off visual style.
- **FR-017**: System MUST handle a category with zero transactions by showing an explicit "nothing here yet" presentation in the transactions section, and a defined zero-spend state in the chart and budget figures, rather than an error or empty gap.
- **FR-018**: System SHOULD surface this category's period-reset timing (e.g., "Resets in N days," already shown on the main dashboard's category cards) somewhere on this detail page, so the budget figures above are understood in context.

### Key Entities *(include if feature involves data)*

- **Transaction**: A single mock record of money spent against one category — a description/note, an amount, a date, the category it belongs to, the Tag it's been assigned, and (for Shared categories) which Member logged it. Does not yet exist as sample data anywhere in the app; this feature introduces its first mock instances, scoped per category, plus the ability to add more locally.
- **Transaction Tag**: A small, pre-made, cross-category label describing what kind of spending a transaction represents (e.g., Home, Food, Outing, Transport, Entertainment, Other). In the real product this would eventually be assigned automatically by a backend AI reading the transaction's note; in this frontend-only pass it is simply a fixed value on each mock Transaction, with "Other" as the defined fallback. Independent of Category — a Tag is not a subdivision of a specific Category.
- **Category** *(existing concept, extended view)*: Already carries a name, type (Personal/Shared), spend-to-date, budget cap, and period-reset timing; this feature is a new, fuller presentation of one single Category's own data, not a new data shape.
- **Category Member** *(existing concept, now surfaced)*: For Shared categories, the people who can log transactions against it. This feature surfaces each Member's total spend and share of the category's total — not their Balance/Settlement status with other Members, which is a separate, more involved feature intentionally left out of this pass.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the main dashboard, a user can reach any category's full detail view (spending breakdown, budget status, recent transactions) in a single tap, with the page's primary content visible without scrolling on a standard phone screen.
- **SC-002**: A user can determine, within 3 seconds of the page opening, whether this category is under, near, or over its budget cap for the period, without needing to read any transaction individually.
- **SC-003**: In a Shared category, a user can identify which Member has spent the most within that same single glance, by switching the segmented control once.
- **SC-004**: A user can add a new transaction to this category and see it reflected in the transactions list, budget figures, and chart, in two actions total (open the sheet, submit it) — without leaving the page.
- **SC-005**: A user can go from a category's detail page to that category's complete transaction history, and back again, in two taps total (one to open the full list, one to return).
- **SC-006**: The reusable section-header and transaction-card components introduced here can be reused by at least one other part of the app (e.g., a future "all transactions" or "recent activity" view) without modification to their core behavior — proving they are genuinely shared, not page-specific markup with a shared name.
- **SC-007**: The category detail page is visually indistinguishable, in terms of design language (color tokens, spacing, card treatment, light/dark support), from the rest of the application to someone reviewing it alongside the main dashboard and category-creation screens.

## Assumptions

- The main dashboard's existing `Category` data (name, type, spend, budget cap, period label, color, icon, members) is reused as-is for this page; no new fields are introduced on Category itself.
- "Transactions section header" and "transaction card" are genuinely new, reusable, shared components (per the request), not existing components being repurposed — none currently exist in the app.
- The "really fancy looking pie chart" is understood as a strong visual-polish expectation (custom styling, animation, legible at a glance) consistent with the rest of the app's existing level of visual craft (card shadows, theming, motion already present on the main dashboard) — not a request for a specific charting library or technique, which is an implementation decision for the planning phase.
- The pre-made Transaction Tag set (Home, Food, Outing, Transport, Entertainment, Other) is an illustrative first pass based on common personal-finance categorization research; its exact final list is refinable during planning, not fixed by this spec.
- "Mock and frontend only, no backend involved yet" means this feature's mock Transaction data can be hardcoded/static, the same way the main dashboard's existing mock Category data already is, and that adding a transaction updates only local, in-memory/mock state for the duration of the app session — it does not persist, sync, or involve any real AI classification.
- The main dashboard's existing per-category over-cap visual treatment (distinct color/weight on the "over cap" text) is the baseline the budget status on this new page should stay visually consistent with.
- The overflow ("3-dot menu") header action's actual menu contents are out of scope for this specification — its presence as a header affordance is in scope; what it offers once tapped is a separate, later decision.
- This page is reached only from tapping a category card on the main dashboard; no other entry point (e.g., deep link, notification) is in scope for this pass.
- Member Balance/Settlement (who owes whom) is explicitly out of scope for the "By Person" breakdown — that view shows spend contribution only, not debt.
- Editing or deleting an existing transaction is out of scope for this pass — the transaction-card tap target (FR-010a) is read-only detail only.
