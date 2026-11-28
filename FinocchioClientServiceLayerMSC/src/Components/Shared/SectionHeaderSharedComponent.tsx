import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, Text, View } from "react-native";

import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import ApplicationPhysicalFeedback from "@/Services/ApplicationPhysicalFeedback";

interface SectionHeaderSharedComponentProps {
  title: string;
  // Omit both for the header-only state; provide both for the
  // header-with-trailing-action state (e.g. "See All") -- FR-009.
  trailingLabel?: string;
  onTrailingPress?: () => void;
}

// App-wide, feature-agnostic section heading with an optional trailing
// action -- the caller owns what the action does (navigate, open a sheet,
// anything else); this component has no opinion on it.
export default function SectionHeaderSharedComponent({
  title,
  trailingLabel,
  onTrailingPress,
}: SectionHeaderSharedComponentProps): React.JSX.Element {
  return (
    <View className="flex-row items-center justify-between">
      <Text style={{ color: ColorFactoryCON.INK, fontSize: 18, fontWeight: "700" }}>{title}</Text>

      {trailingLabel && onTrailingPress ? (
        <Pressable
          onPress={() => {
            void ApplicationPhysicalFeedback.current.haptic.triggerHaptic();
            onTrailingPress();
          }}
          hitSlop={8}
          accessibilityRole="button"
          className="flex-row items-center"
          style={{ gap: EdgeInsetsCON.XS }}
        >
          <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 14, fontWeight: "600" }}>{trailingLabel}</Text>
          <Ionicons name="chevron-forward" size={16} color={ColorFactoryCON.SUBTLE_TEXT} />
        </Pressable>
      ) : null}
    </View>
  );
}
