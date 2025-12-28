import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated, StyleSheet } from "react-native";
import OrderSummarySection from "./OrderSummarySection";

export default function Selector({}) {
  const options = ["Pickup", "Delivery"];
  const [selected, setSelected] = useState(0);
  const anim = useRef(new Animated.Value(0)).current;

  const toggle = (index: number) => {
    setSelected(index);
    Animated.spring(anim, { toValue: index, useNativeDriver: false }).start();
  };

  return (
    <><View style={styles.container}>
      <Animated.View
        style={[
          styles.slider,
          {
            width: `${98 / options.length}%`,
            left: anim.interpolate({
              inputRange: [0, 1],
              outputRange: ["1.3%", "49.7%"], // evenly distributed - percentage strings
            }),
          },
        ]} />
      {options.map((label, i) => (
        <Pressable key={i} style={styles.option} onPress={() => toggle(i)}>
          <Text style={{ color: selected === i ? "#333" : "#fff" }}>{label}</Text>
        </Pressable>
      ))}
    </View>
    {selected === 1 && (
      <View>
        <OrderSummarySection />
      </View>
    )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    width: "100%",
    height: 40,
    borderRadius: 20,
    backgroundColor: "#545353",
    overflow: "hidden",
    alignItems: "center",
  },
  slider: {
    position: "absolute",
    top: "10%",
    height: "80%",
    backgroundColor: "#fff",
    borderRadius: 20,
  },
  option: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
