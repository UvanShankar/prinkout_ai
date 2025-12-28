import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const avatars = [
  "https://picsum.photos/100/100?random=14",
  "https://picsum.photos/100/100?random=15",
  "https://picsum.photos/100/100?random=16",
];

const suggested = [
  { id: '1', name: 'Sabarish' },
  { id: '2', name: 'Lawyer' },
  { id: '3', name: 'Pravin' },
  { id: '4', name: 'Amma' },
  { id: '5', name: 'Ammu' },
  { id: '6', name: 'Appa' },
  { id: '7', name: 'Anna' },
];

type RootStackParamList = {
  RequestsScreen: undefined;
  // add other screens if needed
};

export default function SuggestionsScreen() {
  const navigation = useNavigation<import('@react-navigation/native').NavigationProp<RootStackParamList>>();

  type SuggestedItem = { id: string; name: string };

  const [suggestions, setSuggestions] = useState<SuggestedItem[]>(suggested);

  const handleRemove = (id: string) => {
    setSuggestions(prev => prev.filter(r => r.id !== id));
  };

  const renderRow = ({ item }: { item: SuggestedItem }) => (
    <View style={styles.rowWrap}>
      <View style={styles.avatarCircle}>
        <Ionicons name="person" size={44} color="#b2b2b2" />
      </View>
      <Text style={styles.name}>{item.name}</Text>
      <TouchableOpacity style={styles.followBtn}><Text style={styles.followTxt}>Follow</Text></TouchableOpacity>
      <TouchableOpacity style={styles.closeBtn} onPress={() => handleRemove(item.id)}><Ionicons name="close" size={26} color="#888" /></TouchableOpacity>
    </View>
  );
   
  return (
    <View style={styles.bg}>
      {/* Top UI row */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.headerCircle} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#888" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>From People</Text>
        </View>
        <TouchableOpacity style={styles.heartCircle}>
          <Ionicons name="heart" size={26} color="#de0e2ac5" />
        </TouchableOpacity>
      </View>
      <View style={styles.screen}>
      {/* Requests Card */}
      <TouchableOpacity style={styles.reqCard} onPress={() => navigation.navigate('RequestsScreen')}>
        <View style={styles.avatarsStack}>
          <Image style={styles.stackImg} source={{ uri: avatars[0] }} />
          <Image style={[styles.stackImg, { left: 18 }]} source={{ uri: avatars[1] }} />
          <Image style={[styles.stackImg, { left: 36 }]} source={{ uri: avatars[2] }} />
        </View>
        <Text style={styles.reqCount}>911</Text>
        <Text style={styles.reqTitle}>Requests</Text>
      </TouchableOpacity>
      <View style={styles.suggTitle}><Text style={{ fontSize: 19, color: "#706d6dff", fontWeight: "600" }}>Suggested for you..</Text></View>
      <FlatList
        data={suggestions}
        renderItem={renderRow}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 12 }}
      />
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
  bg: { flex: 1, backgroundColor: "#f9f9f9", borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  headerRow: {
    flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 12,
  },
  headerCircle: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: 'center', justifyContent: 'center', marginRight: 7,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 2, elevation: 2,
  },
  headerTitleWrap: {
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
    borderColor: "#e4e3e3",},
  headerTitle: { fontFamily: "serif",fontSize: 20, color: "#666", fontWeight: "700",  },
  heartCircle: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: "#fff", alignItems: 'center', justifyContent: 'center',
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 2, elevation: 2,
  },
  reqCard: {
    backgroundColor: "#fff", borderRadius: 39, marginHorizontal: 19, marginBottom: 7, marginTop: 30, padding: 21,
    flexDirection: "row", alignItems: "center", shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 2, elevation: 4,
  },
  avatarsStack: { flexDirection: 'row', marginRight: 7, position: 'relative' },
  stackImg: {
    width: 38, height: 38, borderRadius: 19, position: "absolute", borderWidth: 2, borderColor: "#fff", backgroundColor: "#eee",
  },
  reqCount: { fontWeight: '700', fontSize: 20, color: "#666", marginLeft: 60, marginRight: 6 },
  reqTitle: { fontWeight: '400', fontSize: 20, color: "#6e6868ff", marginLeft: 6 },
  suggTitle: { alignSelf: "center", margin: 17, fontSize: 19, color: "#8a8a8a", fontWeight: "700" },
  rowWrap: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#f8f8f8",
    borderRadius: 60, marginVertical: 7, marginHorizontal: 12, paddingHorizontal: 10, paddingVertical: 18,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 2, elevation: 2,
  },
  avatarCircle: {
    width: 62, height: 62, borderRadius: 31, backgroundColor: "#e4e4e2",
    alignItems: "center", justifyContent: "center", marginRight: 18,
  },
  name: { fontSize: 20, color: "#787878", flex: 1, marginLeft: 5, },
  followBtn: {
    backgroundColor: "#fff", borderRadius: 21, paddingHorizontal: 21, paddingVertical: 7, marginRight: 9, alignItems: 'center', justifyContent: 'center', elevation: 1,
    shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 2,
  },
  followTxt: { color: "#888", fontWeight: "700", fontSize: 15 },
  closeBtn: {
    backgroundColor: "#fff", borderRadius: 21, width: 42, height: 42,
    alignItems: "center", justifyContent: "center", elevation: 1,
  }
});
