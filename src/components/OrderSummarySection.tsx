import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing } from "react-native";

export default function OrderSummarySection() {
  const [activeTab, setActiveTab] = useState("Summary"); // "Summary" or "Receipt"
  const slideAnim = useRef(new Animated.Value(0)).current; // 0 hidden, 1 visible for Receipt panel

  useEffect(() => {
    if (activeTab === "Receipt") {
      // Slide receipt in
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      // Slide receipt out
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [activeTab]);

  // Calculate vertical translate for slide-in/out effect
  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0], // Slide up from 300 to 0
  });

  return (
    <View style={styles.container}>
      {/* Header with Title and Receipt Toggle */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Standard prints</Text>
        <TouchableOpacity
          style={[
            styles.receiptButton,
            activeTab === "Receipt" && styles.receiptButtonSelected,
          ]}
          onPress={() => setActiveTab("Receipt")}
        >
          <Text style={activeTab === "Receipt" ? styles.receiptTextSelected : styles.receiptText}>
            Receipt
          </Text>
        </TouchableOpacity>
      </View>

      {/* Order Summary */}
      {activeTab === "Summary" && (
        <View>
          <View style={styles.orderRow}>
            <Text style={styles.orderItem}>6 - A4 Sheet - color</Text>
            <Text style={styles.orderPrice}>₹ 4.36</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderItem}>3 - A4 Sheet - B/W</Text>
            <Text style={styles.orderPrice}>₹ 4.36</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderItem}>Delivery fee</Text>
            <Text style={styles.orderPrice}>₹ 60</Text>
          </View>
          <View style={styles.orderTotal}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>₹ 70</Text>
          </View>
        </View>
      )}

      {/* Animated Receipt Section */}
      <Animated.View
        style={[
          styles.receiptBox,
          {
            transform: [{ translateY }],
            opacity: slideAnim,
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10,
          },
        ]}
      >
        {/* Back to Summary Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setActiveTab("Summary")}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.receiptHeading}>Order Receipt</Text>

        <View style={styles.receiptRow}>
          <Text style={styles.receiptLabel}>Standard prints</Text>
        </View>

        <View style={styles.receiptRow}>
          <Text style={styles.receiptItem}>6 - A4 Sheet - color</Text>
          <Text style={styles.receiptValue}>₹ 12</Text>
        </View>
        <View style={styles.receiptRow}>
          <Text style={styles.receiptItem}>3 - A4 Sheet - B/W</Text>
          <Text style={styles.receiptValue}>₹ 8</Text>
        </View>
        <View style={styles.receiptRow}>
          <Text style={styles.receiptItem}>PLATFORM FEE</Text>
          <Text style={styles.receiptValue}>₹ 2</Text>
        </View>
        <View style={[styles.receiptRow, styles.receiptTotalRow]}>
          <Text style={styles.receiptTotalLabel}>Total</Text>
          <Text style={styles.receiptTotalValue}>₹ 22</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    margin: 16,
    elevation: 3,
    overflow: "visible",
    position: 'relative',
    minHeight: 200,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#222",
  },
  receiptButton: {
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  receiptButtonSelected: {
    backgroundColor: "#fafafa",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  receiptText: {
    fontSize: 14,
    color: "#444",
  },
  receiptTextSelected: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  orderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  orderItem: {
    fontSize: 15,
    color: "#333",
  },
  orderPrice: {
    fontSize: 15,
    color: "#333",
  },
  orderTotal: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  totalPrice: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  receiptBox: {
    backgroundColor: "#fafafa",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  receiptHeading: {
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  receiptLabel: {
    fontWeight: "600",
    fontSize: 15,
    color: "#333",
  },
  receiptItem: {
    fontSize: 15,
    color: "#555",
  },
  receiptValue: {
    fontSize: 15,
    color: "#555",
  },
  receiptTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    marginTop: 20,
    paddingTop: 14,
  },
  receiptTotalLabel: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  receiptTotalValue: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  backButton: {
    position: "absolute",
    top: 10,
    left: 10,
    padding: 8,
    backgroundColor: "#ddd",
    borderRadius: 12,
    zIndex: 100,
  },
  backButtonText: {
    fontSize: 12,
    color: "#333",
  },
});
