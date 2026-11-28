export enum CategoryDetailScreenChartModeEnum {
  TAG = "Tag",
  PERSON = "Person",
}

// One shared shape feeds both chart modes -- see
// CategoryDetailScreenService.getBreakdownByTag/getBreakdownByPerson.
export interface TransactionBreakdownSegmentModel {
  key: string; // TransactionTagEnum value, or a Member's id
  label: string; // Tag label, or Member's name
  amount: number;
  percentageOfTotal: number; // 0-100, rounded for display
  color: string;
  // True for exactly one segment in "By Person" mode (SC-003) -- unused/false
  // in "By Tag" mode.
  isTopContributor: boolean;
}
