import type { TransactionTagEnum } from "@/Types/TransactionTagType";

// Mock/in-memory for now (FR-015) -- no backend, no WatermelonDB table yet.
// amount must be a valid number > 0 to be created; enforced at the call site
// (the add-transaction form), not here.
export interface TransactionModel {
  id: string;
  categoryId: string;
  amount: number;
  note: string;
  date: string; // ISO 8601
  tag: TransactionTagEnum;
  // Present only when the owning category is Shared.
  memberId?: string;
}
