import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const sampleRequests = [
  { id: '1', name: 'Sabarish' },
  { id: '2', name: 'Lawyer' },
  { id: '4', name: 'Amma' },
  { id: '5', name: 'Appa' },
  { id: '6', name: 'Ammu' },
  { id: '7', name: 'Kavin' },
  { id: '8', name: 'Sandy' },
];

import { StackNavigationProp } from '@react-navigation/stack';

type RequestsScreenProps = {
  navigation: StackNavigationProp<any>;
};

export default function RequestsScreen({ navigation }: RequestsScreenProps) {
  const [requests, setRequests] = useState(sampleRequests);

  const handleRemove = (id: string) =>
    setRequests(prev => prev.filter(r => r.id !== id));

  type Request = { id: string; name: string };

const renderItem = ({ item }: { item: Request }) => (
  <View style={styles.requestRow}>
    <View style={styles.avatarCircle}>
      <Ionicons name="person" size={44} color="#c4c4c4" />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.reqName}>{item.name}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.acceptBtn}>
          <Text style={styles.acceptTxt}>Accept</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.followBtn}>
          <Text style={styles.followTxt}>Follow</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeBtn} onPress={() => handleRemove(item.id)}>
          <Ionicons name="close" size={22} color="#888" />
        </TouchableOpacity>
      </View>
    </View>
  </View>
);
  
  return (
    <View style={styles.bg}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.headerCircle} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color="#888" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Requests</Text>
        </View>
        <View style={[styles.headerCircle, { opacity: 0 }]}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
        </View>
        <View style={styles.avatarStack}>
          <Image source={{ uri: "https://picsum.photos/100/100?random=7" }} style={styles.stackImg}/>
          <Image source={{ uri: "https://picsum.photos/100/100?random=6" }} style={[styles.stackImg, { left: 19 }]}/>
        </View>
        <Text style={styles.reqCount}>911</Text>
      </View>
      <View style={styles.screen}>
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 18, paddingBottom: 18 }}
        data={requests}
        renderItem={renderItem}
        keyExtractor={item => item.id}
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
  bg: {
    flex: 1, backgroundColor: "#fafaf9", borderTopLeftRadius: 36, borderTopRightRadius: 36,
  },
  headerRow: {
        flexDirection: "row", alignItems: "center", marginTop: 34, marginBottom: 12, paddingHorizontal: 10
  },
  headerCircle: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: "#fff", alignItems: 'center', justifyContent: 'center',
    marginRight: 60, shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 3, elevation: 3,
  },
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
  avatarStack: {
    flexDirection: 'row', marginLeft: -70,
    position: 'relative', alignItems: 'center', 
  },
  stackImg: {
    width: 32, height: 32, borderRadius: 16, position: "absolute", borderWidth: 2, borderColor: "#fff", backgroundColor: "#eee",
  },
  reqCount: {
    fontWeight: '700', fontSize: 20, color: "#888", marginRight: 6,
  },
  requestRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 60,
    marginVertical: 7,
    marginHorizontal: 12,
    paddingHorizontal: 10,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 0.2,
    borderColor: "#e4e3e3",
  },
  buttonRow: {
    flexDirection: "row", marginTop: 4,// Optional: Adjust alignment so buttons are slightly under the name text
    justifyContent: "flex-start",
},
  avatarCircle: {
    width: 62, height: 62, borderRadius: 31, backgroundColor: "#e1e1e0", alignItems: "center", justifyContent: "center", marginRight: 16,
  },
  reqName: {
    fontSize: 20, color: "#787878", flex: 1, marginLeft: 45,
  },
  acceptBtn: {
    backgroundColor: "#f9f9f9", borderRadius: 18, paddingHorizontal: 19, paddingVertical: 7, marginRight: 8, alignItems: 'center', justifyContent: 'center', elevation: 1,
  },
  acceptTxt: {
    color: "#888", fontWeight: "700", fontSize: 15,
  },
  followBtn: {
    backgroundColor: "#fff", borderRadius: 18, paddingHorizontal: 19, paddingVertical: 7, marginRight: 8, alignItems: 'center', justifyContent: 'center', elevation: 2, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 2
  },
  followTxt: {
    color: "#888", fontWeight: "700", fontSize: 15,
  },
  closeBtn: {
    backgroundColor: "#fff", borderRadius: 18, width: 36, height: 36, alignItems: "center", justifyContent: "center", elevation: 1, shadowColor: "#000"
  }
});
