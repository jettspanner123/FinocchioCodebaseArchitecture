import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AccentActionButtonSharedComponent from "@/Components/Shared/AccentActionButtonSharedComponent";
import BottomSheetHeaderSharedComponent from "@/Components/Shared/BottomSheetHeaderSharedComponent";
import BottomSheetSharedComponent from "@/Components/Shared/BottomSheetSharedComponent";
import SectionHeaderSharedComponent from "@/Components/Shared/SectionHeaderSharedComponent";
import TransactionCardSharedComponent from "@/Components/Shared/TransactionCardSharedComponent";
import ApplicationRouteCON from "@/Constants/ApplicationRouteCON";
import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import CategoryDetailScreenAddTransactionSheetStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenAddTransactionSheetStaticComponent";
import CategoryDetailScreenBudgetStatusStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenBudgetStatusStaticComponent";
import CategoryDetailScreenChartSectionStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenChartSectionStaticComponent";
import CategoryDetailScreenTransactionDetailSheetStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenTransactionDetailSheetStaticComponent";
import CategoryDetailScreenCON from "@/Features/CategoryDetailScreen/Constants/CategoryDetailScreenCON";
import { CategoryDetailScreenChartModeEnum } from "@/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel";
import CategoryDetailScreenService from "@/Features/CategoryDetailScreen/Services/CategoryDetailScreenService";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";
import useThemeReactivityHook from "@/Hooks/useThemeReactivityHook";
import type { TransactionTagEnum } from "@/Types/TransactionTagType";
import type { TransactionModel } from "@/Types/TransactionType";

const RECENT_TRANSACTIONS_LIMIT = 5;

// The category is looked up here (not passed in full via route params) so
// the screen always reflects this category's current data, not a snapshot
// taken at the moment it was tapped -- unchanged from the original
// placeholder (grilling session 2026-11-15).
export default function CategoryDetailScreenController(): React.JSX.Element {
  useThemeReactivityHook();
  const insets = useSafeAreaInsets();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const category = categoryId ? DashboardScreenService.current.getCategoryById(categoryId) : undefined;

  const [chartMode, setChartMode] = useState(CategoryDetailScreenChartModeEnum.TAG);
  const [transactions, setTransactions] = useState<TransactionModel[]>(() =>
    category ? CategoryDetailScreenService.current.getTransactionsForCategory(category.id) : [],
  );
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionModel | null>(null);
  const [isAddTransactionSheetOpen, setIsAddTransactionSheetOpen] = useState(false);

  if (!category) {
    return <View className="flex-1" style={{ backgroundColor: ColorFactoryCON.BACKGROUND }} />;
  }

  const style = DashboardScreenService.current.resolveCategoryStyle(category);
  const recentTransactions = transactions.slice(0, RECENT_TRANSACTIONS_LIMIT);
  const totalSpent = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const selectedTransactionMemberName = selectedTransaction
    ? category.members?.find((member) => member.id === selectedTransaction.memberId)?.name
    : undefined;

  const handleAddTransaction = (payload: { amount: number; note: string; tag: TransactionTagEnum }): void => {
    const newTransaction: TransactionModel = {
      id: `transaction-${Date.now()}`,
      categoryId: category.id,
      amount: payload.amount,
      note: payload.note,
      date: new Date().toISOString(),
      tag: payload.tag,
    };
    CategoryDetailScreenService.current.addTransaction(category.id, newTransaction);
    setTransactions((current) => [newTransaction, ...current]);
    setIsAddTransactionSheetOpen(false);
  };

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
        trailingActions={[
          {
            // Overflow menu's actual contents are out of scope for this
            // pass (spec.md Assumptions) -- the affordance exists, tapping
            // it does nothing yet.
            icon: <Ionicons name="ellipsis-horizontal" size={22} color={style.textColor} />,
            onPress: () => {},
            accessibilityLabel: CategoryDetailScreenCON.OVERFLOW_ACTION_ACCESSIBILITY_LABEL,
          },
        ]}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + EdgeInsetsCON.XXL }}
        showsVerticalScrollIndicator={false}
      >
        <CategoryDetailScreenBudgetStatusStaticComponent category={category} spentAmount={totalSpent} />
        <CategoryDetailScreenChartSectionStaticComponent
          category={category}
          chartMode={chartMode}
          onChangeChartMode={setChartMode}
        />

        <View style={{ paddingHorizontal: EdgeInsetsCON.LG, paddingTop: EdgeInsetsCON.XL, gap: EdgeInsetsCON.MD }}>
          <SectionHeaderSharedComponent
            title={CategoryDetailScreenCON.TRANSACTIONS_SECTION_TITLE}
            trailingLabel={CategoryDetailScreenCON.TRANSACTIONS_SECTION_SEE_ALL_LABEL}
            onTrailingPress={() =>
              router.push({
                pathname: ApplicationRouteCON.CATEGORY_TRANSACTION_HISTORY_SCREEN_ROUTE,
                params: { categoryId: category.id },
              })
            }
          />

          {recentTransactions.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: EdgeInsetsCON.XL }}>
              <Ionicons name="receipt-outline" size={28} color={ColorFactoryCON.SUBTLE_TEXT} />
              <Text style={{ marginTop: EdgeInsetsCON.SM, color: ColorFactoryCON.INK, fontSize: 15, fontWeight: "600" }}>
                {CategoryDetailScreenCON.TRANSACTIONS_EMPTY_TITLE}
              </Text>
              <Text
                style={{
                  marginTop: EdgeInsetsCON.XS,
                  color: ColorFactoryCON.SUBTLE_TEXT,
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                {CategoryDetailScreenCON.TRANSACTIONS_EMPTY_DESCRIPTION}
              </Text>
            </View>
          ) : (
            <View style={{ gap: EdgeInsetsCON.SM }}>
              {recentTransactions.map((transaction) => (
                <TransactionCardSharedComponent
                  key={transaction.id}
                  transaction={transaction}
                  accentColor={style.iconBackgroundColor}
                  onPress={() => setSelectedTransaction(transaction)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={{ padding: EdgeInsetsCON.LG, paddingBottom: insets.bottom + EdgeInsetsCON.LG }}>
        <AccentActionButtonSharedComponent
          label={CategoryDetailScreenCON.ADD_TRANSACTION_BUTTON_LABEL}
          iconName="add"
          backgroundColor={style.iconBackgroundColor}
          onPress={() => setIsAddTransactionSheetOpen(true)}
          width="full"
        />
      </View>

      <BottomSheetSharedComponent
        visible={isAddTransactionSheetOpen}
        onClose={() => setIsAddTransactionSheetOpen(false)}
        header={
          <BottomSheetHeaderSharedComponent
            title={CategoryDetailScreenCON.ADD_TRANSACTION_SHEET_TITLE}
            leadingIconName="close"
            leadingAccessibilityLabel="Close"
            onLeadingPress={() => setIsAddTransactionSheetOpen(false)}
          />
        }
      >
        {isAddTransactionSheetOpen ? (
          <CategoryDetailScreenAddTransactionSheetStaticComponent
            accentColor={style.iconBackgroundColor}
            onSubmit={handleAddTransaction}
          />
        ) : null}
      </BottomSheetSharedComponent>

      <BottomSheetSharedComponent
        visible={selectedTransaction !== null}
        onClose={() => setSelectedTransaction(null)}
        header={
          <BottomSheetHeaderSharedComponent
            title={CategoryDetailScreenCON.TRANSACTION_DETAIL_SHEET_TITLE}
            leadingIconName="close"
            leadingAccessibilityLabel="Close"
            onLeadingPress={() => setSelectedTransaction(null)}
          />
        }
      >
        {selectedTransaction ? (
          <CategoryDetailScreenTransactionDetailSheetStaticComponent
            transaction={selectedTransaction}
            memberName={selectedTransactionMemberName}
          />
        ) : null}
      </BottomSheetSharedComponent>
    </View>
  );
}
