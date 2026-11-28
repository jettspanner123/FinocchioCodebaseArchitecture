import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import TransactionTagCON from "@/Constants/TransactionTagCON";
import DashboardScreenService from "@/Features/DashboardScreen/Services/DashboardScreenService";
import useCardPressAnimationHook from "@/Hooks/useCardPressAnimationHook";
import type { TransactionModel } from "@/Types/TransactionType";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TransactionCardSharedComponentProps {
  transaction: TransactionModel;
  accentColor: string;
  onPress?: () => void;
}

// App-wide, reusable identically wherever a single transaction needs to be
// shown as a row/card (CategoryDetailScreen's recent list, the full history
// list) -- no per-screen variant, per FR-010/SC-006.
export default function TransactionCardSharedComponent({
  transaction,
  accentColor,
  onPress,
}: TransactionCardSharedComponentProps): React.JSX.Element {
  const pressAnimation = useCardPressAnimationHook();
  const tagIconName = TransactionTagCON.ICON_MAP[transaction.tag];
  const formattedDate = new Date(transaction.date).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={pressAnimation.onPressIn}
      onPressOut={pressAnimation.onPressOut}
      accessibilityRole="button"
      accessibilityLabel={`${transaction.note}, ${DashboardScreenService.current.formatCurrency(transaction.amount)}`}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          padding: EdgeInsetsCON.MD,
          borderRadius: 16,
          backgroundColor: ColorFactoryCON.SURFACE_RAISED,
          gap: EdgeInsetsCON.MD,
        },
        pressAnimation.animatedStyle,
      ]}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 9999,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: accentColor,
        }}
      >
        <Ionicons name={tagIconName} size={18} color={ColorFactoryCON.INK} />
      </View>

      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: ColorFactoryCON.INK, fontSize: 15, fontWeight: "600" }}>
          {transaction.note}
        </Text>
        <Text style={{ color: ColorFactoryCON.SUBTLE_TEXT, fontSize: 13, marginTop: 2 }}>
          {transaction.tag} · {formattedDate}
        </Text>
      </View>

      <Text style={{ color: ColorFactoryCON.INK, fontSize: 15, fontWeight: "700" }}>
        {DashboardScreenService.current.formatCurrency(transaction.amount)}
      </Text>
    </AnimatedPressable>
  );
}
