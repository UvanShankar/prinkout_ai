import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  ScrollView,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import type { StackNavigationProp } from "@react-navigation/stack";

type RootStackParamList = {
  ProfileScreen: undefined;
  SuggestionsScreen: undefined;
  InkPostEdit: { onPost: (text: string, fontSize: number, isDarkMode: boolean, brightness: number) => void };
};

function formatDate(date: Date) {
  const months = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

const USER = {
  name: "Sabarish",
  avatar: "https://picsum.photos/100/100?random=30",
  streak: 10,
  followers: 300,
  following: 300,
  inks: 10,
  bio: "Spread Positivity!",
};

function getRichTextParts(text: string) {
  const regex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match;
  const parts: { text: string; bold: boolean }[] = [];
  while ((match = regex.exec(text))) {
    if (lastIndex < match.index) parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    parts.push({ text: match[1], bold: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex), bold: false });
  return parts;
}

const ProfileScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [name, setName] = useState(USER.name);
  const [bio, setBio] = useState(USER.bio);
  const [editable, setEditable] = useState(false);
  const [profileImage, setProfileImage] = useState(USER.avatar);
  const [inkPosts, setInkPosts] = useState([
    { id: "1", text: "First ink! Feeling excited 😄", date: formatDate(new Date(2025, 8, 20)), fontSize: 18, isDarkMode: false, brightness: 1 },
    { id: "2", text: "Coffee & coding ☕💻", date: formatDate(new Date(2025, 8, 19)), fontSize: 18, isDarkMode: false, brightness: 1 },
  ]);

  const toggleEdit = () => setEditable(!editable);

  const handleAddInkPost = (text: string, fontSize: number, isDarkMode: boolean, brightness: number): void => {
    const newPost = {
      id: (Date.now() + Math.random()).toString(),
      text,
      date: formatDate(new Date()),
      fontSize,
      isDarkMode,
      brightness,
    };
    setInkPosts([newPost, ...inkPosts]);
  };

  const renderInkPost = ({ item }: { item: typeof inkPosts[0] }) => {
    const parts = getRichTextParts(item.text);
    return (
      <View
        style={[
          styles.inkCard,
          {
            backgroundColor: item.isDarkMode
              ? "#111"
              : `rgb(${255 * item.brightness},${255 * item.brightness},${255 * item.brightness})`,
          },
        ]}
      >
        <Text
          style={{
            fontSize: item.fontSize,
            color: item.isDarkMode
              ? "#fff"
              : `rgb(${255 * (1 - item.brightness)},${255 * (1 - item.brightness)},${255 * (1 - item.brightness)})`,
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
        <Text style={styles.inkDate}>{item.date}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <TouchableOpacity style={styles.topCircleButton} onPress={() => {navigation.navigate("SuggestionsScreen");}}>
          <Ionicons name="heart" size={26} color="#de0e2ac5" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Viewsofsab</Text>
        </View>
        <TouchableOpacity style={styles.topCircleButton}>
          <Text style={styles.topButtonText}>=</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.screen}>
        {/* Profile */}
        <View style={styles.profileBlock}>
          <View style={styles.profileLeft}>
            <TouchableOpacity
              onPress={
                editable
                  ? () =>
                      setProfileImage(
                        `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 10000)}`
                      )
                  : undefined
              }
              style={editable ? { borderWidth: 2, borderColor: "#888", borderRadius: 40, padding: 2 } : {}}
            >
              <Image source={{ uri: profileImage }} style={styles.profileImage} />
              {editable && (
                <View style={styles.cameraOverlay}>
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>📷</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.streakBadge}>
              <Text style={{ color: "#888", fontWeight: "bold" }}>🔥 5</Text>
            </View>
          </View>

          <View style={styles.profileCenter}>
            <TextInput
              value={name}
              onChangeText={setName}
              style={[styles.nameInput, editable && styles.editableInput]}
              editable={editable}
              placeholder="Enter your name"
              placeholderTextColor={editable ? "#888" : "transparent"}
            />
            <View style={styles.separatorLine} />
            <TextInput
              value={bio}
              onChangeText={setBio}
              style={[styles.bioInput, editable && styles.editableInput]}
              multiline={true}
              editable={editable}
              placeholder="Enter your bio"
              placeholderTextColor={editable ? "#888" : "transparent"}
            />
          </View>

          <View style={styles.profileRight}>
            <TouchableOpacity style={styles.editButton} onPress={toggleEdit}>
              <Text style={styles.editButtonText}>{editable ? "Save" : "Edit"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.followers} followers</Text></View>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.following} following</Text></View>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.inks} inks</Text></View>
        </View>

        {/* First Ink Button */}
        <TouchableOpacity
          style={styles.firstInkButton}
          onPress={() => navigation.navigate("InkPostEdit", { onPost: handleAddInkPost })}
        >
          <Text style={styles.firstInkButtonText}>Let your first ink out!</Text>
        </TouchableOpacity>

        {/* Posts */}
        <ScrollView style={styles.scrollContainer}>
          <FlatList
            data={inkPosts}
            renderItem={renderInkPost}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            scrollEnabled={false}
            style={{ marginBottom: 50 }}
          />
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  scrollContainer: { flex: 1, paddingTop: 20 },
  screen: { backgroundColor: "#f8f8f8", justifyContent: "center", marginTop: 30, borderTopLeftRadius: 60, borderTopRightRadius: 60, elevation: 7, height: 700 },
  topRow: { flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 10 },
  topCircleButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", elevation: 2 },
  topPillButton: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(244,244,244,1)", borderRadius: 60, marginHorizontal: 15, paddingHorizontal: 30, paddingVertical: 10 },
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
  headerTitle: { 
    fontFamily: "serif",fontSize: 20, color: "#666", fontWeight: "700", 
  },
  profileBlock: { flexDirection: "row", alignItems: "center", padding: 16, marginBottom: 16 },
  profileLeft: { position: "relative" },
  profileImage: { width: 80, height: 80, borderRadius: 40 },
  cameraOverlay: { position: "absolute", bottom: 0, right: 0, backgroundColor: "#333", width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  streakBadge: { position: "absolute", top: -6, right: -6, backgroundColor: "#ccc", borderRadius: 12, paddingHorizontal: 6, paddingVertical: 2 },
  profileCenter: { flex: 1, alignItems: "center" },
  profileRight: { justifyContent: "center", alignItems: "flex-end" },
  nameInput: { fontSize: 18, fontWeight: "bold", textAlign: "center", color: "#333", paddingVertical: 2 },
  bioInput: { fontSize: 14, color: "#666", textAlign: "center", paddingVertical: 2 },
  editableInput: { backgroundColor: "#e8e8e8", borderWidth: 1, borderColor: "#888", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  separatorLine: { height: 1, backgroundColor: "#ccc", marginVertical: 2, width: "60%", alignSelf: "center" },
  editButton: { paddingVertical: 6, paddingHorizontal: 16, backgroundColor: "#e0e0e0", borderRadius: 30 },
  editButtonText: { color: "#333", fontWeight: "bold" },
  topButtonText: { color: "#333", fontWeight: "700", fontSize: 18 },
  statsRow: { flexDirection: "row", justifyContent: "center", marginVertical: 10 },
  statsChip: { backgroundColor: "#fff", borderRadius: 20, paddingVertical: 5, paddingHorizontal: 13, marginHorizontal: 5, elevation: 4 },
  statsChipText: { color: "#575353ff", fontWeight: "500", fontSize: 16, letterSpacing: 0.3 },
  firstInkButton: { backgroundColor: "#fff", borderRadius: 20, paddingVertical: 15, marginVertical: 15, alignItems: "center", elevation: 4 },
  firstInkButtonText: { color: "#333", fontWeight: "bold" },
  inkCard: { width: "48%", aspectRatio: 1, margin: 4, padding: 12, justifyContent: "space-between", borderRadius: 12, elevation: 1 },
  inkDate: { fontSize: 12, color: "#999", marginTop: 8 },
  columnWrapper: { justifyContent: "space-between" },
});
 
export default ProfileScreen;
