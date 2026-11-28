import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import AccentActionButtonSharedComponent from "@/Components/Shared/AccentActionButtonSharedComponent";
import TextInputSharedComponent from "@/Components/Shared/TextInputSharedComponent";
import ColorFactoryCON from "@/Constants/ColorFactoryCON";
import EdgeInsetsCON from "@/Constants/EdgeInsetsCON";
import TransactionTagCON from "@/Constants/TransactionTagCON";
import CategoryDetailScreenCON from "@/Features/CategoryDetailScreen/Constants/CategoryDetailScreenCON";
import useShakeAnimationHook from "@/Hooks/useShakeAnimationHook";
import { TransactionTagEnum } from "@/Types/TransactionTagType";

const TAG_OPTIONS = Object.values(TransactionTagEnum);

interface CategoryDetailScreenAddTransactionSheetStaticComponentProps {
  accentColor: string;
  onSubmit: (payload: { amount: number; note: string; tag: TransactionTagEnum }) => void;
}

// Controlled useState fields + manual validation, mirroring
// CreateCategoryScreenBudgetStepStaticComponent's amount-entry pattern
// exactly (same shake-on-invalid-submit behavior) rather than
// react-hook-form/zod -- see research.md #4.
export default function CategoryDetailScreenAddTransactionSheetStaticComponent({
  accentColor,
  onSubmit,
}: CategoryDetailScreenAddTransactionSheetStaticComponentProps): React.JSX.Element {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [tag, setTag] = useState<TransactionTagEnum>(TransactionTagEnum.OTHER);
  const [isAmountInvalid, setIsAmountInvalid] = useState(false);
  const amountShake = useShakeAnimationHook();

  const handleSubmit = (): void => {
    const parsedAmount = Number(amount);
    // Must be a valid number > 0 -- empty, zero, and non-numeric input are
    // all invalid (spec clarification 2026-11-29).
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setIsAmountInvalid(true);
      amountShake.shake();
      return;
    }

    setIsAmountInvalid(false);
    onSubmit({ amount: parsedAmount, note, tag });
  };

  return (
    <View style={{ padding: EdgeInsetsCON.LG, gap: EdgeInsetsCON.LG }}>
      <Animated.View style={amountShake.animatedStyle}>
        <TextInputSharedComponent
          placeholder={CategoryDetailScreenCON.ADD_TRANSACTION_AMOUNT_PLACEHOLDER}
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            setIsAmountInvalid(false);
          }}
          keyboardType="numeric"
          accessibilityLabel="Amount"
          leftAdornment={
            <Text style={{ color: ColorFactoryCON.INK, fontSize: 16, fontWeight: "600" }}>
              {CategoryDetailScreenCON.ADD_TRANSACTION_CURRENCY_SYMBOL}
            </Text>
          }
          style={isAmountInvalid ? { borderColor: CategoryDetailScreenCON.ADD_TRANSACTION_VALIDATION_ERROR_COLOR } : undefined}
          placeholderTextColor={isAmountInvalid ? CategoryDetailScreenCON.ADD_TRANSACTION_VALIDATION_ERROR_COLOR : undefined}
        />
        {isAmountInvalid ? (
          <Text
            style={{
              color: CategoryDetailScreenCON.ADD_TRANSACTION_VALIDATION_ERROR_COLOR,
              fontSize: 13,
              marginTop: EdgeInsetsCON.XS,
              paddingHorizontal: EdgeInsetsCON.LG,
            }}
          >
            {CategoryDetailScreenCON.ADD_TRANSACTION_AMOUNT_REQUIRED_ERROR}
          </Text>
        ) : null}
      </Animated.View>

      <TextInputSharedComponent
        placeholder={CategoryDetailScreenCON.ADD_TRANSACTION_NOTE_PLACEHOLDER}
        value={note}
        onChangeText={setNote}
        accessibilityLabel="Note"
      />

      <View className="flex-row flex-wrap" style={{ gap: EdgeInsetsCON.SM }}>
        {TAG_OPTIONS.map((tagOption) => {
          const isSelected = tagOption === tag;
          return (
            <Pressable
              key={tagOption}
              onPress={() => setTag(tagOption)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              className="flex-row items-center"
              style={{
                gap: EdgeInsetsCON.XS,
                paddingHorizontal: EdgeInsetsCON.MD,
                paddingVertical: EdgeInsetsCON.SM,
                borderRadius: 9999,
                backgroundColor: isSelected ? accentColor : ColorFactoryCON.CHIP_BACKGROUND,
              }}
            >
              <Ionicons name={TransactionTagCON.ICON_MAP[tagOption]} size={14} color={ColorFactoryCON.INK} />
              <Text style={{ color: ColorFactoryCON.INK, fontSize: 13, fontWeight: "600" }}>{tagOption}</Text>
            </Pressable>
          );
        })}
      </View>

      <AccentActionButtonSharedComponent
        label={CategoryDetailScreenCON.ADD_TRANSACTION_SUBMIT_LABEL}
        iconName="add"
        backgroundColor={accentColor}
        onPress={handleSubmit}
        width="full"
      />
    </View>
  );
}
