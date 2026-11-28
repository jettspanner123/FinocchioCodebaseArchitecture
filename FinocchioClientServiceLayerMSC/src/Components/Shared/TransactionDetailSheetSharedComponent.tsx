import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import TransactionTagCON from "@/Constants/TransactionTagCON";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";
import type { TransactionModel } from "@/Types/TransactionType";

interface TransactionDetailSheetSharedComponentProps {
  transaction: TransactionModel;
  // Resolved by the caller (the owning category's members) -- undefined for
  // a Personal category or a transaction with no memberId.
  memberName?: string;
}

// App-wide -- reused identically by CategoryDetailScreen (US2) and
// CategoryTransactionHistoryScreen (US4), same component, no per-screen
// variant (FR-010/SC-006). Read-only body (FR-010a), no edit/delete
// affordance, per spec clarification 2026-11-29. The BottomSheetSharedComponent
// + its header are wired by each caller, matching how every other
// bottom-sheet body in this app is composed (see DashboardScreenController's
// Profile/Settings sheets).
export default function TransactionDetailSheetSharedComponent({
  transaction,
  memberName,
}: TransactionDetailSheetSharedComponentProps): React.JSX.Element {
  const tagIconName = TransactionTagCON.ICON_MAP[transaction.tag];
  const formattedDate = new Date(transaction.date).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <View style={{ padding: EdgeInsetsCON.LG, gap: EdgeInsetsCON.LG }}>
      <View style={{ alignItems: "center" }}>
        <Text style={{ color: ColorFactoryCON.INK, fontSize: 32, fontWeight: "700" }}>
          {DashboardScreenService.current.formatCurrency(transaction.amount)}
        </Text>
        <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 15, marginTop: EdgeInsetsCON.XS }}>
          {transaction.note}
        </Text>
      </View>

      <View style={{ gap: EdgeInsetsCON.MD }}>
        <View className="flex-row items-center justify-between">
          <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14 }}>Tag</Text>
          <View className="flex-row items-center" style={{ gap: EdgeInsetsCON.XS }}>
            <Ionicons name={tagIconName} size={16} color={ColorFactoryCON.INK} />
            <Text style={{ color: ColorFactoryCON.INK, fontSize: 14, fontWeight: "600" }}>{transaction.tag}</Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14 }}>Date</Text>
          <Text style={{ color: ColorFactoryCON.INK, fontSize: 14, fontWeight: "600" }}>{formattedDate}</Text>
        </View>

        {memberName ? (
          <View className="flex-row items-center justify-between">
            <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14 }}>Logged By</Text>
            <Text style={{ color: ColorFactoryCON.INK, fontSize: 14, fontWeight: "600" }}>{memberName}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
