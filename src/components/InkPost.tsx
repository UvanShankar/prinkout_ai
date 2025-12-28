import React from "react";
import { View, Text, StyleSheet } from "react-native";

type InkPostProps = {
  text: string;
  date: string;
};

const InkPost: React.FC<InkPostProps> = ({ text, date }) => (
  <View style={styles.inkCard}>
    <Text style={styles.inkText}>{text}</Text>
    <Text style={styles.inkDate}>{date}</Text>
  </View>
);

const styles = StyleSheet.create({
  //Inkcard Grid

  inkCard: {
    width: "48%",
    aspectRatio: 1,
    backgroundColor: "#fff",
    margin: 4,
    padding: 12,
    justifyContent: "space-between",
    borderRadius: 0,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 1,
  },
  inkText: { fontSize: 14, color: "#333" },
  inkDate: { fontSize: 12, color: "#999", marginTop: 8 },
});

export default InkPost;
