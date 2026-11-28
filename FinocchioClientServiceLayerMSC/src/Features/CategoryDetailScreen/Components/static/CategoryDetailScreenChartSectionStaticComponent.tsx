import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";

import SegmentedControlSharedComponent from "@/Components/Shared/SegmentedControlSharedComponent";
import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import CategoryDetailScreenCON from "@/Features/CategoryDetailScreen/Constants/CategoryDetailScreenCON";
import { CategoryDetailScreenChartModeEnum, type TransactionBreakdownSegmentModel } from "@/Features/CategoryDetailScreen/Models/CategoryDetailScreenModel";
import CategoryDetailScreenService from "@/Features/CategoryDetailScreen/Services/CategoryDetailScreenService";
import type { DashboardCategoryModel } from "@/Features/DashboardScreen/Models/DashboardScreenModel";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";

const CHART_RADIUS = 90;
const CHART_INNER_RADIUS = 62;
const CHART_EMPTY_HEIGHT = 2 * CHART_RADIUS;

interface CategoryDetailScreenChartSectionStaticComponentProps {
  category: DashboardCategoryModel;
  chartMode: CategoryDetailScreenChartModeEnum;
  onChangeChartMode: (chartMode: CategoryDetailScreenChartModeEnum) => void;
}

// First content below the header (FR-003/FR-004): segmented control (Tag
// always available, Person only for Shared categories, per the spec Edge
// Cases) above a donut breakdown chart, with a legend that highlights the
// top contributor in Person mode (SC-003).
export default function CategoryDetailScreenChartSectionStaticComponent({
  category,
  chartMode,
  onChangeChartMode,
}: CategoryDetailScreenChartSectionStaticComponentProps): React.JSX.Element {
  const isShared = category.categoryType === "Shared";

  const segmentedOptions =
    isShared
      ? [
          { value: CategoryDetailScreenChartModeEnum.TAG, label: CategoryDetailScreenCON.CHART_MODE_TAG_LABEL },
          { value: CategoryDetailScreenChartModeEnum.PERSON, label: CategoryDetailScreenCON.CHART_MODE_PERSON_LABEL },
        ]
      : [{ value: CategoryDetailScreenChartModeEnum.TAG, label: CategoryDetailScreenCON.CHART_MODE_TAG_LABEL }];

  const segments: TransactionBreakdownSegmentModel[] =
    chartMode === CategoryDetailScreenChartModeEnum.PERSON && isShared
      ? CategoryDetailScreenService.current.getBreakdownByPerson(category.id, category.members ?? [])
      : CategoryDetailScreenService.current.getBreakdownByTag(category.id);

  const topSegment = segments.find((segment) => segment.isTopContributor) ?? segments[0];

  return (
    <View style={{ paddingHorizontal: EdgeInsetsCON.LG, paddingTop: EdgeInsetsCON.LG }}>
      <SegmentedControlSharedComponent
        options={segmentedOptions}
        value={isShared ? chartMode : CategoryDetailScreenChartModeEnum.TAG}
        onChange={onChangeChartMode}
      />

      <View style={{ marginTop: EdgeInsetsCON.LG, alignItems: "center" }}>
        {segments.length === 0 ? (
          <View style={{ height: CHART_EMPTY_HEIGHT, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="pie-chart-outline" size={32} color={ColorFactoryCON.SUBTLE_TEXT} />
            <Text style={{ marginTop: EdgeInsetsCON.XS, color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14 }}>
              {CategoryDetailScreenCON.CHART_EMPTY_STATE_TEXT}
            </Text>
          </View>
        ) : (
          <>
            <PieChart
              data={segments.map((segment) => ({
                value: segment.amount,
                color: segment.color,
                focused: segment.isTopContributor,
              }))}
              donut
              radius={CHART_RADIUS}
              innerRadius={CHART_INNER_RADIUS}
              isAnimated
              animationDuration={500}
              centerLabelComponent={() => (
                <View style={{ alignItems: "center" }}>
                  <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 12 }}>{topSegment?.label}</Text>
                  <Text style={{ color: ColorFactoryCON.INK, fontSize: 18, fontWeight: "700" }}>
                    {topSegment ? `${topSegment.percentageOfTotal}%` : "0%"}
                  </Text>
                </View>
              )}
            />

            <View style={{ width: "100%", marginTop: EdgeInsetsCON.LG, gap: EdgeInsetsCON.SM }}>
              {segments.map((segment) => (
                <View key={segment.key} className="flex-row items-center justify-between">
                  <View className="flex-row items-center" style={{ gap: EdgeInsetsCON.SM, flexShrink: 1 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 9999, backgroundColor: segment.color }} />
                    <Text
                      numberOfLines={1}
                      style={{
                        color: ColorFactoryCON.INK,
                        fontSize: 14,
                        fontWeight: segment.isTopContributor ? "700" : "400",
                        flexShrink: 1,
                      }}
                    >
                      {segment.label}
                      {segment.isTopContributor ? " · Top" : ""}
                    </Text>
                  </View>
                  <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14 }}>
                    {DashboardScreenService.current.formatCurrency(segment.amount)} · {segment.percentageOfTotal}%
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}
