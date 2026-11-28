import React, { useState } from "react";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";

import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import ApplicationPhysicalFeedback from "@/Services/ApplicationPhysicalFeedback";

const CONTROL_HEIGHT = 44;
const INDICATOR_INSET = 3;

interface SegmentedControlSharedComponentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlSharedComponentProps<T extends string> {
  options: SegmentedControlSharedComponentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

// App-wide generic toggle (any 2+ option set), same sliding-indicator
// technique as CreateCategoryScreenBudgetStepStaticComponent's period
// selector (LinearTransition.springify() on an analytically positioned
// indicator), generalized to a measured container width instead of that
// screen's fixed 2x2 grid math -- see research.md #2.
export default function SegmentedControlSharedComponent<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlSharedComponentProps<T>): React.JSX.Element {
  const [containerWidth, setContainerWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent): void => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  // A single option isn't a real toggle -- render it as a plain label
  // instead of a fake single-segment control (contracts/ui-contracts.md).
  if (options.length === 1) {
    return (
      <View style={{ height: CONTROL_HEIGHT, justifyContent: "center" }}>
        <Text style={{ color: ColorFactoryCON.INK, fontSize: 15, fontWeight: "600" }}>{options[0].label}</Text>
      </View>
    );
  }

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const optionWidth = (containerWidth - INDICATOR_INSET * 2) / options.length;

  return (
    <View
      onLayout={handleLayout}
      style={{
        flexDirection: "row",
        height: CONTROL_HEIGHT,
        borderRadius: 9999,
        backgroundColor: ColorFactoryCON.SURFACE_RAISED_ALT,
        padding: INDICATOR_INSET,
      }}
    >
      {containerWidth > 0 ? (
        <Animated.View
          layout={LinearTransition.springify().damping(18).stiffness(220)}
          style={{
            position: "absolute",
            top: INDICATOR_INSET,
            left: INDICATOR_INSET + selectedIndex * optionWidth,
            width: optionWidth,
            height: CONTROL_HEIGHT - INDICATOR_INSET * 2,
            borderRadius: 9999,
            backgroundColor: ColorFactoryCON.SURFACE,
          }}
        />
      ) : null}

      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              if (!isSelected) {
                void ApplicationPhysicalFeedback.current.haptic.triggerHaptic();
                onChange(option.value);
              }
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: EdgeInsetsCON.XS }}
          >
            <Text
              style={{
                color: isSelected ? ColorFactoryCON.INK : ColorFactoryCON.SUBTLE_TEXT,
                fontSize: 14,
                fontWeight: "600",
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
