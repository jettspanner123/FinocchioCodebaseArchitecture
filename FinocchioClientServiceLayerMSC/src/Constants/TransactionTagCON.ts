import type { Ionicons } from "@expo/vector-icons";

import { TransactionTagEnum } from "@/Types/TransactionTagType";

// App-wide, not CategoryDetailScreen-specific -- TransactionCardSharedComponent
// (src/Components/Shared/) needs this same mapping, and a Shared component
// can't depend on a Feature's own Constants file. Moved here from
// CategoryDetailScreenCON mid-implementation once that dependency direction
// became clear.
export default class TransactionTagCON {
  public static readonly ICON_MAP: Record<TransactionTagEnum, keyof typeof Ionicons.glyphMap> = {
    [TransactionTagEnum.HOME]: "home-outline",
    [TransactionTagEnum.FOOD]: "restaurant-outline",
    [TransactionTagEnum.OUTING]: "walk-outline",
    [TransactionTagEnum.TRANSPORT]: "car-outline",
    [TransactionTagEnum.ENTERTAINMENT]: "film-outline",
    [TransactionTagEnum.OTHER]: "ellipsis-horizontal-outline",
  };
}
