import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const OUTER_PADDING = 18;

const USER = {
  name: "Sabarish",
  avatar: "https://picsum.photos/100/100?random=30",
  streak: 10,
  followers: 300,
  following: 300,
  inks: 10,
  subtitle: "Spread Positivity!",
};

import { StackNavigationProp } from "@react-navigation/stack";

type ProfilePostScreenProps = {
  navigation: StackNavigationProp<any>;
};

export default function ProfilePostScreen({ navigation }: ProfilePostScreenProps) {
  const [isFollowing, setFollowing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.bg}>
      {/* Top Bar */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backWrap} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={30} color="#8b8b8b" />
        </TouchableOpacity>
        <View style={styles.profileTitleWrap}>
          <Text style={styles.profileTitle}>Viewsofsab</Text>
        </View>
        <TouchableOpacity style={styles.menuWrap} onPress={() => setModalVisible(true)}>
          <Ionicons name="menu-outline" size={28} color="#aaa" />
        </TouchableOpacity>
      </View>
       <View style={styles.screen}>
      {/* Profile Section */}
      <View style={styles.profileBlock}>
        <View style={styles.avatarWrap}>
          <Image source={{ uri: USER.avatar }} style={styles.avatar} />
          <View style={styles.heartBadge}>
            <Ionicons name="heart" size={19} color="#ea657c" />
          </View>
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

      {/* Follow Button */}
      <TouchableOpacity style={styles.followBigBtn} onPress={() => setFollowing(f => !f)}>
        <Text style={styles.followBigTxt}>{isFollowing ? "Requested" : "Follow"}</Text>
      </TouchableOpacity>
      
      {/* Message */}
      <View style={styles.blankMsgWrap}>
        <Text style={styles.blankMsgTxt}>
          {isFollowing
            ? "YOU WILL RECEIVE INKS FROM FAVORITES"
            : "FOLLOW TO RECEIVE INKS FROM FAVORITES"}
        </Text>
      </View>
      <TouchableOpacity style={styles.followBigBtn} onPress={() => navigation.navigate("ProfileFeedScreen")}>
        <Text>Button</Text>
      </TouchableOpacity>
      {/* Modal bottom sheet */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.modalSheet}>
            <TouchableOpacity style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>BLOCK</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>REPORT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>SHARE THIS PROFILE</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: "#f7f7f9"
  },
  headerRow: {
        flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 12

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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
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
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#fff",
    borderWidth: 7,
    borderColor: "#fff",
  },
  heartBadge: {
    position: "absolute",
    top: 11,
    right: 2,
    backgroundColor: "#fff",
    borderRadius: 11,
    padding: 2.2,
    elevation: 2,
    shadowColor: "#000", shadowOpacity: 0.13, shadowRadius: 3,
  },
  profileName: {
    fontWeight: "500",
    fontSize: 20,
    marginTop: 16,
    color: "#666",
    letterSpacing: 0.5,
    fontFamily: "serif",
    lineHeight: 32
  },
  profileBio: {
    color: "#bababa",
    fontWeight: "500",
    marginTop: 2,
    fontFamily: "serif",
    fontSize: 16,
    letterSpacing: 1,
  },
  streakWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 13,
    marginBottom: 24,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#fff",
    borderRadius: 15,
    height: 34,
    elevation: 2,
    shadowColor: "#ccc",
  },
  streakCount: {
    fontWeight: "bold",
    color: "#888",
    fontSize: 17,
    marginRight: 5,
    fontFamily: "serif"
  },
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
  followBigBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 80,
    paddingVertical: 14,
    borderRadius: 25,
    alignSelf: "center",
    alignItems: "center",
    marginVertical: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 4,
  },
  followBigTxt: {
    color: "#666",
    fontSize: 20,
    fontFamily: "serif",
    fontWeight: "500"
  },
  blankMsgWrap: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    marginTop: 100,
  },
  blankMsgTxt: {
    fontFamily: "serif",
    fontWeight: "500",
    fontSize: 18,
    color: "#888686ff",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: 12
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(24,24,28,0.11)",
    justifyContent: "flex-end"
  },
  modalSheet: {
    backgroundColor: "#f7f7f7",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 50,
    shadowColor: "#000",
    shadowOpacity: 0.11,
    shadowRadius: 20,
    elevation: 14
  },
  modalBtn: {
    paddingVertical: 19,
    alignItems: "center",
    borderBottomWidth: 1.2,
    borderColor: "#ececec",
  },
  modalBtnText: {
    fontSize: 18,
    color: "#575757",
    fontWeight: "700",
    fontFamily: "System",
    letterSpacing: 0.5,
  },
});
