import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BottomSheetHeaderSharedComponent from "@/Components/Shared/BottomSheetHeaderSharedComponent";
import BottomSheetSharedComponent from "@/Components/Shared/BottomSheetSharedComponent";
import TransactionCardSharedComponent from "@/Components/Shared/TransactionCardSharedComponent";
import TransactionDetailSheetSharedComponent from "@/Components/Shared/TransactionDetailSheetSharedComponent";
import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import CategoryDetailScreenService from "@/Features/CategoryDetailScreen/Services/CategoryDetailScreenService";
import CategoryTransactionHistoryScreenCON from "@/Features/CategoryTransactionHistoryScreen/Constants/CategoryTransactionHistoryScreenCON";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";
import useThemeReactivityHook from "@/Hooks/useThemeReactivityHook";
import type { TransactionModel } from "@/Types/TransactionType";

// Reuses TransactionCardSharedComponent and the same read-only
// detail-sheet component as CategoryDetailScreen (US2) -- same component,
// no per-screen variant, per FR-010/SC-006.
export default function CategoryTransactionHistoryScreenController(): React.JSX.Element {
  useThemeReactivityHook();
  const insets = useSafeAreaInsets();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const category = categoryId ? DashboardScreenService.current.getCategoryById(categoryId) : undefined;

  const [selectedTransaction, setSelectedTransaction] = useState<TransactionModel | null>(null);

  if (!category) {
    return <View className="flex-1" style={{ backgroundColor: ColorFactoryCON.BACKGROUND }} />;
  }

  const style = DashboardScreenService.current.resolveCategoryStyle(category);
  const transactions = CategoryDetailScreenService.current.getTransactionsForCategory(category.id);
  const selectedTransactionMemberName = selectedTransaction
    ? category.members?.find((member) => member.id === selectedTransaction.memberId)?.name
    : undefined;

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: style.backgroundColor, paddingTop: Math.max(insets.top - 16, 0) }}
    >
      <BottomSheetHeaderSharedComponent
        title={category.name}
        titleColor={style.textColor}
        leadingIconName="chevron-back"
        leadingIconColor={style.textColor}
        leadingAccessibilityLabel="Back"
        onLeadingPress={() => router.back()}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: EdgeInsetsCON.LG,
          paddingBottom: insets.bottom + EdgeInsetsCON.XXL,
          gap: EdgeInsetsCON.SM,
        }}
        showsVerticalScrollIndicator={false}
      >
        {transactions.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: EdgeInsetsCON.XL }}>
            <Ionicons name="receipt-outline" size={28} color={ColorFactoryCON.SUBTLE_TEXT} />
            <Text style={{ marginTop: EdgeInsetsCON.SM, color: ColorFactoryCON.INK, fontSize: 15, fontWeight: "600" }}>
              {CategoryTransactionHistoryScreenCON.EMPTY_TITLE}
            </Text>
            <Text
              style={{ marginTop: EdgeInsetsCON.XS, color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 13, textAlign: "center" }}
            >
              {CategoryTransactionHistoryScreenCON.EMPTY_DESCRIPTION}
            </Text>
          </View>
        ) : (
          transactions.map((transaction) => (
            <TransactionCardSharedComponent
              key={transaction.id}
              transaction={transaction}
              accentColor={style.iconBackgroundColor}
              onPress={() => setSelectedTransaction(transaction)}
            />
          ))
        )}
      </ScrollView>

      <BottomSheetSharedComponent
        visible={selectedTransaction !== null}
        onClose={() => setSelectedTransaction(null)}
        header={
          <BottomSheetHeaderSharedComponent
            title={CategoryTransactionHistoryScreenCON.TRANSACTION_DETAIL_SHEET_TITLE}
            leadingIconName="close"
            leadingAccessibilityLabel="Close"
            onLeadingPress={() => setSelectedTransaction(null)}
          />
        }
      >
        {selectedTransaction ? (
          <TransactionDetailSheetSharedComponent
            transaction={selectedTransaction}
            memberName={selectedTransactionMemberName}
          />
        ) : null}
      </BottomSheetSharedComponent>
    </View>
  );
}
