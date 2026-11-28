import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import type { DashboardCategoryMemberModel } from "@/Features/DashboardScreen/Models/DashboardScreenModel";
import { TransactionTagEnum } from "@/Types/TransactionTagType";
import type { TransactionModel } from "@/Types/TransactionType";
import type { TransactionBreakdownSegmentModel } from "@/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel";

// Static mock data, same convention as DashboardScreenService/MOCK_DASHBOARD_CATEGORIES.
// "Home" (id "1") is seeded with more than 5 transactions to exercise the
// "only 5 most recent shown" / "See All" scenarios; "Office" (id "3") is
// seeded with transactions from only one of its 4 defined Members, to
// exercise the "Shared category with only one actual contributor" edge case;
// "Travel" (id "5") is seeded empty to exercise the zero-transaction edge
// case (its dashboard spentAmount figure is unrelated mock data, not meant to
// reconcile with this list).
const MOCK_TRANSACTIONS: Record<string, TransactionModel[]> = {
  "1": [
    { id: "t1-1", categoryId: "1", amount: 3200, note: "Grocery run", date: "2026-11-28T10:00:00.000Z", tag: TransactionTagEnum.FOOD, memberId: "m1" },
    { id: "t1-2", categoryId: "1", amount: 1500, note: "Electricity bill", date: "2026-11-27T09:00:00.000Z", tag: TransactionTagEnum.HOME, memberId: "m2" },
    { id: "t1-3", categoryId: "1", amount: 4200, note: "Furniture repair", date: "2026-11-25T14:00:00.000Z", tag: TransactionTagEnum.HOME, memberId: "m1" },
    { id: "t1-4", categoryId: "1", amount: 900, note: "Cab to market", date: "2026-11-23T11:00:00.000Z", tag: TransactionTagEnum.TRANSPORT, memberId: "m3" },
    { id: "t1-5", categoryId: "1", amount: 600, note: "Movie night", date: "2026-11-20T19:00:00.000Z", tag: TransactionTagEnum.ENTERTAINMENT, memberId: "m2" },
    { id: "t1-6", categoryId: "1", amount: 1800, note: "Weekend groceries", date: "2026-11-18T10:00:00.000Z", tag: TransactionTagEnum.FOOD, memberId: "m1" },
    { id: "t1-7", categoryId: "1", amount: 500, note: "Hardware store", date: "2026-11-15T16:00:00.000Z", tag: TransactionTagEnum.HOME, memberId: "m3" },
    { id: "t1-8", categoryId: "1", amount: 300, note: "Snacks for outing", date: "2026-11-10T18:00:00.000Z", tag: TransactionTagEnum.OUTING, memberId: "m1" },
  ],
  "2": [
    { id: "t2-1", categoryId: "2", amount: 800, note: "Monthly membership", date: "2026-11-26T08:00:00.000Z", tag: TransactionTagEnum.OTHER },
    { id: "t2-2", categoryId: "2", amount: 600, note: "Protein supplements", date: "2026-11-19T08:00:00.000Z", tag: TransactionTagEnum.FOOD },
    { id: "t2-3", categoryId: "2", amount: 400, note: "New gym gloves", date: "2026-11-12T08:00:00.000Z", tag: TransactionTagEnum.OTHER },
    { id: "t2-4", categoryId: "2", amount: 200, note: "Locker rental", date: "2026-11-05T08:00:00.000Z", tag: TransactionTagEnum.OTHER },
  ],
  "3": [
    { id: "t3-1", categoryId: "3", amount: 4500, note: "Client lunch", date: "2026-11-27T13:00:00.000Z", tag: TransactionTagEnum.FOOD, memberId: "m4" },
    { id: "t3-2", categoryId: "3", amount: 2500, note: "Office stationery", date: "2026-11-20T10:00:00.000Z", tag: TransactionTagEnum.OTHER, memberId: "m4" },
    { id: "t3-3", categoryId: "3", amount: 1500, note: "Cab for meeting", date: "2026-11-14T09:00:00.000Z", tag: TransactionTagEnum.TRANSPORT, memberId: "m4" },
  ],
  "4": [
    { id: "t4-1", categoryId: "4", amount: 9800, note: "Anniversary dinner", date: "2026-11-24T20:00:00.000Z", tag: TransactionTagEnum.FOOD },
    { id: "t4-2", categoryId: "4", amount: 5500, note: "Weekend brunch", date: "2026-11-17T12:00:00.000Z", tag: TransactionTagEnum.FOOD },
  ],
  "5": [],
};

// Cycle order for "By Person" segments (members have no fixed identity
// color, unlike Tags) -- reuses the same 6 Tag colors as one categorical
// chart palette instead of a second named color set, per 2026-11-29 decision.
const CHART_COLOR_CYCLE: TransactionTagEnum[] = [
  TransactionTagEnum.HOME,
  TransactionTagEnum.FOOD,
  TransactionTagEnum.OUTING,
  TransactionTagEnum.TRANSPORT,
  TransactionTagEnum.ENTERTAINMENT,
  TransactionTagEnum.OTHER,
];

export default class CategoryDetailScreenService {
  public static current = new CategoryDetailScreenService();

  public getTransactionsForCategory(categoryId: string): TransactionModel[] {
    const transactions = MOCK_TRANSACTIONS[categoryId] ?? [];
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // In-memory only (FR-015) -- mutates the mock dataset for the session's
  // lifetime, no persistence.
  public addTransaction(categoryId: string, transaction: TransactionModel): void {
    const existing = MOCK_TRANSACTIONS[categoryId] ?? [];
    MOCK_TRANSACTIONS[categoryId] = [transaction, ...existing];
  }

  public getBreakdownByTag(categoryId: string): TransactionBreakdownSegmentModel[] {
    const transactions = this.getTransactionsForCategory(categoryId);
    const total = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    if (total <= 0) {
      return [];
    }

    const amountByTag = new Map<TransactionTagEnum, number>();
    for (const transaction of transactions) {
      amountByTag.set(transaction.tag, (amountByTag.get(transaction.tag) ?? 0) + transaction.amount);
    }

    return Array.from(amountByTag.entries())
      .map(([tag, amount]) => ({
        key: tag,
        label: tag,
        amount,
        percentageOfTotal: Math.round((amount / total) * 100),
        color: this.resolveTagColor(tag),
        isTopContributor: false,
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  public getBreakdownByPerson(categoryId: string, members: DashboardCategoryMemberModel[]): TransactionBreakdownSegmentModel[] {
    const transactions = this.getTransactionsForCategory(categoryId);
    const total = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    if (total <= 0) {
      return [];
    }

    const amountByMemberId = new Map<string, number>();
    for (const transaction of transactions) {
      if (!transaction.memberId) {
        continue;
      }
      amountByMemberId.set(transaction.memberId, (amountByMemberId.get(transaction.memberId) ?? 0) + transaction.amount);
    }

    const segments = Array.from(amountByMemberId.entries())
      .map(([memberId, amount], index) => {
        const member = members.find((candidate) => candidate.id === memberId);
        return {
          key: memberId,
          label: member?.name ?? memberId,
          amount,
          percentageOfTotal: Math.round((amount / total) * 100),
          color: this.resolveTagColor(CHART_COLOR_CYCLE[index % CHART_COLOR_CYCLE.length]),
          isTopContributor: false,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    if (segments.length > 0) {
      segments[0].isTopContributor = true;
    }

    return segments;
  }

  public resolveTagColor(tag: TransactionTagEnum): string {
    switch (tag) {
      case TransactionTagEnum.HOME:
        return ColorFactoryCON.TAG_HOME;
      case TransactionTagEnum.FOOD:
        return ColorFactoryCON.TAG_FOOD;
      case TransactionTagEnum.OUTING:
        return ColorFactoryCON.TAG_OUTING;
      case TransactionTagEnum.TRANSPORT:
        return ColorFactoryCON.TAG_TRANSPORT;
      case TransactionTagEnum.ENTERTAINMENT:
        return ColorFactoryCON.TAG_ENTERTAINMENT;
      case TransactionTagEnum.OTHER:
        return ColorFactoryCON.TAG_OTHER;
    }
  }

  public resolveTagTextColor(tag: TransactionTagEnum): string {
    switch (tag) {
      case TransactionTagEnum.HOME:
        return ColorFactoryCON.TAG_HOME_TEXT;
      case TransactionTagEnum.FOOD:
        return ColorFactoryCON.TAG_FOOD_TEXT;
      case TransactionTagEnum.OUTING:
        return ColorFactoryCON.TAG_OUTING_TEXT;
      case TransactionTagEnum.TRANSPORT:
        return ColorFactoryCON.TAG_TRANSPORT_TEXT;
      case TransactionTagEnum.ENTERTAINMENT:
        return ColorFactoryCON.TAG_ENTERTAINMENT_TEXT;
      case TransactionTagEnum.OTHER:
        return ColorFactoryCON.TAG_OTHER_TEXT;
    }
  }

}
