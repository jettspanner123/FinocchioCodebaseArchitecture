import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BottomSheetHeaderSharedComponent from "@/Components/Shared/BottomSheetHeaderSharedComponent";
import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import CategoryDetailScreenBudgetStatusStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenBudgetStatusStaticComponent";
import CategoryDetailScreenChartSectionStaticComponent from "@/Features/CategoryDetailScreen/Components/static/CategoryDetailScreenChartSectionStaticComponent";
import CategoryDetailScreenCON from "@/Features/CategoryDetailScreen/Constants/CategoryDetailScreenCON";
import { CategoryDetailScreenChartModeEnum } from "@/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";
import useThemeReactivityHook from "@/Hooks/useThemeReactivityHook";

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

  if (!category) {
    return <View className="flex-1" style={{ backgroundColor: ColorFactoryCON.BACKGROUND }} />;
  }

  const style = DashboardScreenService.current.resolveCategoryStyle(category);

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
        <CategoryDetailScreenBudgetStatusStaticComponent category={category} />
        <CategoryDetailScreenChartSectionStaticComponent
          category={category}
          chartMode={chartMode}
          onChangeChartMode={setChartMode}
        />
      </ScrollView>
    </View>
  );
}
