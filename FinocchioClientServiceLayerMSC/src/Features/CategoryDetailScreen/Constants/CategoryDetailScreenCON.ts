export default class CategoryDetailScreenCON {
  public static readonly OVERFLOW_ACTION_ACCESSIBILITY_LABEL: string = "More options";

  public static readonly TRANSACTIONS_SECTION_TITLE: string = "Recent Transactions";
  public static readonly TRANSACTIONS_SECTION_SEE_ALL_LABEL: string = "See All";
  public static readonly TRANSACTIONS_EMPTY_TITLE: string = "No Transactions Yet";
  public static readonly TRANSACTIONS_EMPTY_DESCRIPTION: string = "Transactions you add to this category will show up here.";

  public static readonly ADD_TRANSACTION_BUTTON_LABEL: string = "Add Transaction";
  public static readonly ADD_TRANSACTION_SHEET_TITLE: string = "Add Transaction";
  public static readonly ADD_TRANSACTION_CURRENCY_SYMBOL: string = "₹";
  public static readonly ADD_TRANSACTION_AMOUNT_PLACEHOLDER: string = "0.00";
  public static readonly ADD_TRANSACTION_AMOUNT_REQUIRED_ERROR: string = "Enter a valid amount";
  // Matches CreateCategoryScreenCON.VALIDATION_ERROR_RED -- same shared
  // invalid-field convention, see research.md #4.
  public static readonly ADD_TRANSACTION_VALIDATION_ERROR_COLOR: string = "#DC2626";
  public static readonly ADD_TRANSACTION_NOTE_PLACEHOLDER: string = "Add a note";
  public static readonly ADD_TRANSACTION_SUBMIT_LABEL: string = "Add Transaction";

  public static readonly TRANSACTION_DETAIL_SHEET_TITLE: string = "Transaction Details";

  public static readonly CHART_EMPTY_STATE_TEXT: string = "No spending yet this period";

  public static readonly CHART_MODE_TAG_LABEL: string = "By Tag";
  public static readonly CHART_MODE_PERSON_LABEL: string = "By Person";
}
