import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const USER = {
  name: "Sabarish",
  avatar: "https://picsum.photos/100/100?random=30",
  streak: 15,
  date: "15 June",
  from: "From Community",
};

const POSTS = [
  {
    id: "1",
    content:
      "The senators questioned why the Postal Service and its 400 election mail coordinators weren't better prepared for the surge in mail-in ballots.",
  },
  {
    id: "2",
    content:
      "A thriving community depends on open communication. Your actions and words matter—make them count every day.",
  },
  {
    id: "3",
    content: "Building helpful, accessible software is a modern superpower. Share honestly. Build for others.",
  },
];

const CARD_WIDTH = SCREEN_WIDTH - 48;

import type { StackNavigationProp } from '@react-navigation/stack';

type ChatsListScreenProps = {
  navigation: StackNavigationProp<any>;
};

export default function ChatsListScreen({ navigation }: ChatsListScreenProps) {
  const [isFollowing, setFollowing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef(null);

  const handleFlatListScroll = (e: import("react-native").NativeSyntheticEvent<import("react-native").NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
    setActiveIndex(index);
  };

  const renderPost = ({ item }: { item: { id: string; content: string } }) => (
    <View style={styles.postSlide}>
      <View style={styles.postContentBox}>
        <Text style={styles.postText}>
          <Text>{item.content}</Text>
        </Text>
      </View>
    </View>
  );

  return (
    <View>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.quoteCircle}>
          <Text style={styles.quoteText}>❞</Text>
        </View>
        <View style={styles.categoryBar}>
          <Text style={styles.categoryText}>{USER.from}</Text>
        </View>
        <TouchableOpacity style={styles.topRightCircle}>
          <Ionicons name="search" size={20} color="#aaa" />
        </TouchableOpacity>
      </View>
      <View style={styles.screen}>
        <View >
          {/* Profile Section */}
          <View style={styles.profileRow}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity onPress={() => navigation.navigate("ProfilePostScreen")}>
                <Image source={{ uri: USER.avatar }} style={styles.avatar} />
              </TouchableOpacity>
              <Text style={styles.streakTxt}>
                <Text style={{ fontSize: 15 }}>🔥</Text> {USER.streak}
              </Text>
            </View>
            <View style={styles.profileMain}>
              <Text style={styles.userName}>{USER.name}</Text>
              <TouchableOpacity
                style={styles.followBtn}
                onPress={() => setFollowing((f) => !f)}
              >
                <Text style={styles.followTxt}>
                  {isFollowing ? "Following" : "Follow"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.printIconCircle}>
              <Ionicons name="print-outline" size={22} color="#aaa" />
            </View>
          </View>

          {/* Date */}
          <Text style={styles.dateTxt}>{USER.date}</Text>

          {/* Swipable Post Content */}
          <View style={styles.card}>
            <FlatList
              data={POSTS}
              horizontal
              pagingEnabled
              renderItem={renderPost}
              keyExtractor={(item) => item.id}
              style={styles.postList}
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleFlatListScroll}
              ref={flatRef}
              snapToInterval={CARD_WIDTH}
              decelerationRate="fast"
              snapToAlignment="center"
              contentContainerStyle={{ paddingHorizontal: 12 }}
            />

            {/* Page Navigator (Dots) */}
            <View style={styles.dotsRow}>
              {POSTS.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, i === activeIndex && styles.activeDot]}
                />
              ))}
            </View>
          </View>
        </View>
        {/* Bottom Stats */}
        <View style={styles.statsBar}>
          <TouchableOpacity style={styles.statBtn}>
            <Ionicons name="heart-outline" size={21} color="#d4572a" />
            <Text style={styles.statNum}>150</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statBtn}>
            <Ionicons name="send-outline" size={21} color="#888" />
            <Text style={styles.statNum}>18</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statBtn}>
            <Ionicons name="bookmark-outline" size={21} color="#888" />
            <Text style={styles.statNum}>18</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 5,
    paddingVertical: 50,
    width: CARD_WIDTH,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 7,

  },
  topBar: {
    flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 12
  },
  quoteCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f7f7f7",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 3,
  },
  quoteText: { fontSize: 18, color: "#888", fontWeight: "900" },
  categoryBar: {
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
  categoryText: { fontFamily: "serif", fontSize: 20, color: "#666", fontWeight: "700", },
  topRightCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f7f7f7",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 4,
    borderWidth: 2,
    borderColor: "#e1e1e1",
  },
  streakTxt: { color: "#898989", fontWeight: "700", fontSize: 18, marginLeft: 2 },
  profileMain: { flex: 1, alignItems: "center" },
  userName: {
    fontFamily: "serif",
    fontSize: 22,
    fontWeight: "500",
    color: "#656565",
    marginBottom: -7,
  },
  followBtn: {
    backgroundColor: "#f7f7f7",
    borderRadius: 30,
    paddingHorizontal: 45,
    paddingVertical: 4,
    alignItems: "center",
    marginTop: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 4,
  },
  followTxt: { color: "#666", fontWeight: "600", fontSize: 17, letterSpacing: 1 },
  printIconCircle: {
    backgroundColor: "#efefef",
    width: 38,
    height: 38,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
  dateTxt: {
    alignSelf: "center",
    color: "#b1b1b1",
    fontWeight: "500",
    fontSize: 15,
    marginTop: 20,
    marginBottom: 5,
    letterSpacing: 1,
  },
  postList: { minHeight: 160, marginBottom: 10 },
  postSlide: {
    width: CARD_WIDTH - 2,
    alignSelf: "center",
    flex: 1,
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  postContentBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    minHeight: 150,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
  },
  postText: {
    fontSize: 14,
    color: "#222",
    textAlign: "left",
    lineHeight: 20,
    fontWeight: "400",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    height: 20,
  },
  dot: {
    width: 20,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#ebebeb",
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#bbb",
    marginHorizontal: 3,
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 5,
    paddingHorizontal: 18,
  },
  statBtn: { flexDirection: "row", alignItems: "center", },
  statNum: { marginLeft: 8, color: "#333", fontWeight: "700", fontSize: 17 },
});
