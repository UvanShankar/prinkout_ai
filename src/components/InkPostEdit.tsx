import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputSelectionChangeEventData,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

const textSizes = [
  { label: "Small", value: 14 },
  { label: "Medium", value: 18 },
  { label: "Large", value: 24 },
];

function getRichTextParts(text: string) {
  const regex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match;
  const parts: { text: string; bold: boolean }[] = [];
  while ((match = regex.exec(text))) {
    if (lastIndex < match.index) {
      parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), bold: false });
  }
  return parts;
}

const InkPostEdit = ({ navigation, route }: { navigation: any; route: any }) => {
  const { onPost } = route.params;
  const [text, setText] = useState("");
  const [fontSize, setFontSize] = useState(18);
  const [brightness, setBrightness] = useState(1);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [textSizeIndex, setTextSizeIndex] = useState(1);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const inputRef = useRef<TextInput>(null);

  const bgColor = isDarkMode
    ? "#111"
    : `rgb(${255 * brightness},${255 * brightness},${255 * brightness})`;
  const txtColor = isDarkMode
    ? "#fff"
    : `rgb(${255 * (1 - brightness)},${255 * (1 - brightness)},${255 * (1 - brightness)})`;

  useEffect(() => {
    if (brightness > 0 && isDarkMode) {
      setIsDarkMode(false);
    }
  }, [brightness, isDarkMode]);

  const handleTextSizeSwitch = () => {
    const newIndex = (textSizeIndex + 1) % textSizes.length;
    setTextSizeIndex(newIndex);
    setFontSize(textSizes[newIndex].value);
  };

  const handleSetDark = () => {
    setIsDarkMode(true);
    setBrightness(0);
  };
  const handleSetLight = () => {
    setIsDarkMode(false);
    setBrightness(1);
  };

  const handlePost = () => {
    if (text.trim() === "") return;
    onPost(text, fontSize, isDarkMode, brightness);
    navigation.goBack();
  };

  const boldSelectedText = () => {
    if (selection.start === selection.end) return;
    const before = text.slice(0, selection.start);
    const selected = text.slice(selection.start, selection.end);
    const after = text.slice(selection.end);
    setText(before + "**" + selected + "**" + after);
    setSelection({
      start: selection.start,
      end: selection.end + 4,
    });
  };

  const renderPreview = () => {
    const parts = getRichTextParts(text);
    return (
      <Text
        style={{
          fontSize,
          color: txtColor,
          marginTop: 12,
          backgroundColor: bgColor,
          minHeight: 50,
          borderRadius: 8,
          padding: 7,
        }}
      >
        {parts.map((part, i) =>
          part.bold ? (
            <Text key={i} style={{ fontWeight: "bold" }}>
              {part.text}
            </Text>
          ) : (
            <Text key={i}>{part.text}</Text>
          )
        )}
      </Text>
    );
  };

  return (
    <View style={styles.container}>
          {/* Top Row */}
          <View style={styles.topRow}>
      {/* Header */}
        <TouchableOpacity style={styles.topCircleButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color="#555" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Ink Out</Text>
        </View>
    </View>

      {/* Input Field */}
      <View style={styles.screen}>
      <View
        style={[
          styles.inkInputBox,
          { backgroundColor: bgColor, borderColor: "#eee" },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          multiline={true}
          style={[styles.inkInput, { color: txtColor, fontSize }]}
          placeholder="Write your ink here..."
          placeholderTextColor={isDarkMode ? "#fff" : "#00000080"}
          selection={selection}
          onSelectionChange={(
            e: NativeSyntheticEvent<TextInputSelectionChangeEventData>
          ) => setSelection(e.nativeEvent.selection)}
        />
      </View>

      {renderPreview()}

      {/* Font Size Control */}
      <View style={styles.row}>
        <Text style={styles.labelA}>A</Text>
        <View style={styles.sliderOuter}>
          <TouchableOpacity onPress={() => setFontSize(Math.max(12, fontSize - 1))}>
            <Text style={styles.sliderBtnText}>-</Text>
          </TouchableOpacity>
          <View style={styles.sliderFill} />
          <TouchableOpacity onPress={() => setFontSize(Math.min(32, fontSize + 1))}>
            <Text style={styles.sliderBtnText}>+</Text>
          </TouchableOpacity>
          <Text style={styles.sliderValue}>{fontSize}px</Text>
        </View>
      </View>

      {/* Brightness Control */}
      <View style={styles.row}>
        <Text style={styles.labelA}>☀️</Text>
        <View style={styles.sliderOuter}>
          <TouchableOpacity
            onPress={() =>
              setBrightness((prev) => Math.max(0, Number((prev - 0.1).toFixed(2))))
            }
          >
            <Text style={styles.sliderBtnText}>-</Text>
          </TouchableOpacity>
          <View style={styles.sliderFill} />
          <TouchableOpacity
            onPress={() =>
              setBrightness((prev) => {
                const next = Math.min(1, Number((prev + 0.1).toFixed(2)));
                if (isDarkMode && next > 0) setIsDarkMode(false);
                return next;
              })
            }
          >
            <Text style={styles.sliderBtnText}>+</Text>
          </TouchableOpacity>
          <Text style={styles.sliderValue}>{Math.round(brightness * 100)}%</Text>
        </View>
      </View>

      {/* Theme & Formatting Buttons */}
      <View style={styles.row}>
        <TouchableOpacity style={styles.boldBtn} onPress={boldSelectedText}>
          <Text style={[styles.boldText, { textDecorationLine: "underline" }]}>A</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.themeBtn, { backgroundColor: "#000", marginHorizontal: 7 }]}
          onPress={handleSetDark}
        />
        <TouchableOpacity
          style={[
            styles.themeBtn,
            { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ccc", marginRight: 7 },
          ]}
          onPress={handleSetLight}
        />
        <TouchableOpacity style={styles.sizeBtn} onPress={handleTextSizeSwitch}>
          <Text style={styles.sizeBtnText}>{textSizes[textSizeIndex].label}</Text>
        </TouchableOpacity>
      </View>

      {/* Post Button */}
      <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
        <Text style={styles.postBtnText}>Post</Text>
      </TouchableOpacity>
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5f5" },
  topRow: { flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 10 },
  topCircleButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", elevation: 2 },
 headerTitleWrap: { 
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    backgroundColor: "rgba(244, 244, 244, 1)",
    borderRadius: 60,
    marginVertical: 7,
    marginHorizontal: 12,
    paddingHorizontal: 30,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 4,
    borderWidth: 0.2,
    borderColor: "#e4e3e3",
  },
  headerTitle: { fontFamily: "serif",fontSize: 20, color: "#666", fontWeight: "700", },
  screen: { backgroundColor: "#f8f8f8", justifyContent: "center", marginTop: 30, borderTopLeftRadius: 60, borderTopRightRadius: 60, elevation: 7, height: 800,},

  inkInputBox: { borderWidth: 2, width: "90%", minHeight: 250, borderRadius: 12, padding: 10, alignSelf: "center" },
  inkInput: { minHeight: 100, textAlignVertical: "top" },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 14,marginTop: 10, paddingHorizontal: 20 },
  labelA: { fontSize: 20, width: 32, color: "#888", fontWeight: "bold" },
  sliderOuter: { flex: 1, flexDirection: "row", alignItems: "center", marginLeft: 8 },
  sliderBtnText: { fontSize: 18, color: "#888", paddingHorizontal: 8 },
  sliderFill: { flex: 1, height: 4, backgroundColor: "#ddd", marginHorizontal: 8, borderRadius: 2 },
  sliderValue: { width: 42, textAlign: "center", color: "#444" },
  boldBtn: { borderRadius: 7, borderWidth: 1, borderColor: "#bbb", paddingHorizontal: 8, paddingVertical: 4, marginRight: 10 },
  boldText: { fontSize: 18, fontWeight: "bold" },
  themeBtn: { width: 32, height: 32, borderRadius: 16 },
  sizeBtn: { backgroundColor: "#e0e0e0", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, marginLeft: 8 },
  sizeBtnText: { color: "#333", fontWeight: "bold" },
  postBtn: { backgroundColor: "#222", padding: 14, borderRadius: 18, alignItems: "center", marginTop: 36 },
  postBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});

export default InkPostEdit;
