import React from "react";
import { Text, View } from "react-native";

import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import DashboardScreenCON from "@/Features/DashboardScreen/Constants/DashboardScreenCON";
import type { DashboardCategoryModel } from "@/Features/DashboardScreen/Models/DashboardScreenModel";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";

interface CategoryDetailScreenBudgetStatusStaticComponentProps {
  category: DashboardCategoryModel;
  // Overrides category.spentAmount -- lets the controller reflect a newly
  // added (mock, in-memory) transaction immediately (FR-014) without this
  // component needing to know about Transactions itself. Defaults to the
  // category's own static mock figure when omitted.
  spentAmount?: number;
}

// Budget cap/used/remaining (FR-007) -- reuses DashboardScreenService's
// progress/color/currency methods directly (not re-derived) so this page's
// over-cap flagging stays identical to the dashboard card's own, by
// construction (research.md #7), and surfaces periodLabel per FR-018.
export default function CategoryDetailScreenBudgetStatusStaticComponent({
  category,
  spentAmount = category.spentAmount,
}: CategoryDetailScreenBudgetStatusStaticComponentProps): React.JSX.Element {
  const style = DashboardScreenService.current.resolveCategoryStyle(category);
  const progress = DashboardScreenService.current.calculateProgress(spentAmount, category.budgetCap);
  const barColor = DashboardScreenService.current.resolveProgressBarColor(spentAmount, category.budgetCap);

  return (
    <View style={{ paddingHorizontal: EdgeInsetsCON.LG, paddingTop: EdgeInsetsCON.LG }}>
      <View className="flex-row items-end justify-between" style={{ marginBottom: EdgeInsetsCON.XS }}>
        <Text style={{ color: style.textColor, fontWeight: "700", fontSize: 32 }}>
          {DashboardScreenService.current.formatCurrency(spentAmount)}
        </Text>
        <Text style={{ color: style.textColor, opacity: 0.7, fontSize: 14 }}>
          of {DashboardScreenService.current.formatCurrency(category.budgetCap)}
        </Text>
      </View>

      <View
        className="w-full rounded-full overflow-hidden"
        style={{ height: 18, backgroundColor: DashboardScreenCON.PROGRESS_BAR_TRACK_COLOR }}
      >
        <View
          className="h-full rounded-full"
          style={{ width: `${Math.min(progress.percentage, 100)}%`, backgroundColor: barColor }}
        />
      </View>

      <View className="flex-row justify-between items-center" style={{ marginTop: EdgeInsetsCON.SM }}>
        <Text style={{ color: style.textColor, fontWeight: "700", fontSize: 14 }}>{progress.percentage}% used</Text>
        <Text
          style={{
            color: progress.isOverCap ? DashboardScreenCON.PROGRESS_BAR_DANGER_TEXT_COLOR : style.textColor,
            opacity: progress.isOverCap ? 1 : 0.7,
            fontWeight: progress.isOverCap ? "700" : "500",
            fontSize: 13,
          }}
        >
          {progress.isOverCap
            ? `${DashboardScreenService.current.formatCurrency(Math.abs(progress.remainingAmount))} over cap`
            : `${DashboardScreenService.current.formatCurrency(progress.remainingAmount)} left`}
        </Text>
      </View>

      <Text style={{ marginTop: EdgeInsetsCON.SM, color: style.textColor, opacity: 0.75, fontSize: 13 }}>
        {category.periodLabel}
      </Text>
    </View>
  );
}
