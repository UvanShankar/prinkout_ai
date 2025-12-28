import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const OUTER_PADDING = 18;
const ITEM_SIZE = (width - 52) / 2;

const USER = {
  name: "Sabarish",
  avatar: "https://picsum.photos/100/100?random=30",
  streak: 10,
  followers: 300,
  following: 300,
  inks: 10,
  subtitle: "Spread Positivity!",
};

const POSTS = [
  {
    id: "1",
    date: "15 June",
    title: "why people becoming quite?",
    content: "Because they experienced the silence in them",
  },
  {
    id: "2",
    date: "15 June",
    title: "After 100 years from now\nin 2125\n>>>",
    content: "",
  },
  {
    id: "3",
    date: "05 May",
    title: "You just realized your clothes have become tighter at the shoulder and muscles.",
    content: "(All that lifting finally paying off)",
  }
];

import type { StackNavigationProp } from '@react-navigation/stack';

type ProfileFeedScreenProps = {
  navigation: StackNavigationProp<any>;
};

export default function ProfileFeedScreen({ navigation }: ProfileFeedScreenProps) {
  return (
    <View style={{ flex: 1, backgroundColor: "#f7f7f9" }}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backWrap} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={30} color="#8b8b8b" />
        </TouchableOpacity>
        <View style={styles.profileTitleWrap}>
          <Text style={styles.profileTitle}>Viewsofsab</Text>
        </View>
        <TouchableOpacity style={styles.menuWrap}>
          <Ionicons name="menu-outline" size={28} color="#aaa" />
        </TouchableOpacity>
      </View>
      <View style={styles.screen}>
      {/* Profile Section */}
      <View style={styles.profileBlock}>
        <View style={styles.avatarWrap}>
          <Image source={{ uri: USER.avatar }} style={styles.avatar} />
        </View>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={styles.profileName}>{USER.name}</Text>
          <Text style={styles.profileBio}>{USER.subtitle}</Text>
        </View>
        <View style={styles.streakWrapper}>
          <Text style={styles.streakCount}>{USER.streak}</Text>
          <Ionicons name="flame" size={17} color="#444" />
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.followers} followers</Text></View>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.following} following</Text></View>
          <View style={styles.statsChip}><Text style={styles.statsChipText}>{USER.inks} inks</Text></View>
      </View>

      {/* Pills */}
      <View style={styles.tabsRow}>
        <TouchableOpacity style={styles.tabPill}><Text style={styles.tabText}>Following</Text></TouchableOpacity>
        <TouchableOpacity style={styles.tabPill}><Text style={styles.tabText}>Message</Text></TouchableOpacity>
      </View>

      {/* Feed Grid */}
      <FlatList
        numColumns={2}
        data={POSTS}
        columnWrapperStyle={{ justifyContent: "space-between", paddingHorizontal: 14 }}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.postCard}>
            {item.id === "2" &&
              <View style={styles.cardCopyBtn}>
                <Ionicons name="copy-outline" size={24} color="#797979" />
              </View>
            }
            <Text style={styles.cardTitle}>{item.title}</Text>
            {!!item.content && (
              <Text style={styles.cardContent}>{item.content}</Text>
            )}
            <Text style={styles.cardDate}>{item.date}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 38 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Copy over most styles, then add these for grid cards:
  headerRow: {
    flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 10
  },
  backWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 2, elevation: 2,
  },
  screen: {
    backgroundColor: "#f8f8f8",
    justifyContent: "center",
    marginTop: 30,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
    shadowColor: "#2c2121ff",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 7,
    height: 700,
  },
  profileTitleWrap: {
      flex: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    backgroundColor: "rgba(244, 244, 244, 1)",
    borderRadius: 60,
    marginVertical: 7,
    marginHorizontal: 15,
    paddingHorizontal: 30,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 4,
    borderWidth: 0.2,
    borderColor: "#e4e3e3",
  },
  profileTitle: {
    fontFamily: "serif",fontSize: 20, color: "#666", fontWeight: "700",
  },
  menuWrap: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: "center",
    justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 2, elevation: 2,
  },
  profileBlock: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 16,
    marginBottom: 6,
    marginHorizontal: OUTER_PADDING,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 92, height: 92, borderRadius: 46, backgroundColor: "#fff", borderWidth: 7, borderColor: "#fff",
  },
  profileName: { fontWeight: "500",
    fontSize: 20,
    marginTop: 16,
    color: "#666",
    letterSpacing: 0.5,
    fontFamily: "serif",
    lineHeight: 32 },
  profileBio: { color: "#bababa", fontWeight: "500", marginTop: 2, fontFamily: "serif", fontSize: 16, letterSpacing: 1 },
  streakWrapper: { flexDirection: "row", alignItems: "center", marginLeft: 13, marginBottom: 24, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: "#fff", borderRadius: 15, height: 34, elevation: 2, shadowColor: "#ccc", },
  streakCount: { fontWeight: "bold", color: "#888", fontSize: 17, marginRight: 5, fontFamily: "serif" },
 statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 15,

  },
  statsChip: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 13,
    marginHorizontal: 5,
    marginVertical: 15,
    alignItems: "center",
    shadowColor: "#121212ff",
    shadowOpacity: 0.06,
    shadowRadius: 1,
    elevation: 4,
  },
  statsChipText: {
    color: "#575353ff",
    fontWeight: "500",
    fontFamily: "serif",
    fontSize: 16,
    letterSpacing: 0.3,
  },
  tabsRow: { flexDirection: "row", justifyContent: "center", marginVertical: 11, },
  tabPill: { flex: 1, backgroundColor: "#fff", borderRadius: 25, paddingVertical: 13, marginHorizontal: 10, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 1, elevation: 4, },
  tabText: { fontSize: 19, color: "#6e6e6e", fontWeight: "500", letterSpacing: 0.5, fontFamily: "serif" },
  postCard: { width: "48%",
    aspectRatio: 1, // square
    backgroundColor: "#fff",
    margin: 4,
    padding: 12,
    justifyContent: "space-between",
    borderRadius: 0,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 1,
    elevation: 2, },
  cardCopyBtn: { position: "absolute", right: 7, top: 7 },
  cardTitle: { fontWeight: "700", fontSize: 10, color: "#313131", textAlign: "center", marginVertical: 7,marginTop: 35, },
  cardContent: { fontSize: 8, color: "#333",textAlign: "center", },
  cardDate: { fontSize: 12, color: "#999", marginTop: 8 }
});
