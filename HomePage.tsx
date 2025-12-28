import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window'); // Get device width for responsiveness

import { StackNavigationProp } from '@react-navigation/stack';

const HomePage = () => {
  type RootStackParamList = {
    QuickPrint: undefined; // Define route names and their params
    Folders: undefined;
  };
  
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // Hook to access navigation

  const shops = [
    { id: '1', name: 'SELVI XEROX', distance: '1KM', status: 'open', rating: 4 },
    { id: '2', name: 'SSV PRINTS', distance: '1.1KM', status: 'open', rating: 4 },
    { id: '3', name: 'SSV PRINTS', distance: '1.1KM', status: 'open', rating: 4 },
    // Add more shops as needed
  ];

  const renderShopItem = ({ item }: { item: any }) => (
    <View style={styles.shopItem}>
      <Image source={require('./assets/icon.png')} style={styles.shopImage} />
      <View style={styles.shopDetails}>
        <Text style={styles.shopName}>{item.name}</Text>
        <Text style={styles.shopStatus}>{item.status}</Text>
        <View style={styles.ratingContainer}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Ionicons
              key={index}
              name={index < item.rating ? 'star' : 'star-outline'}
              size={width * 0.04} // Responsive icon size
              color="#FFD700"
            />
          ))}
        </View>
      </View>
      <Text style={styles.shopDistance}>{item.distance}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sheet Printing</Text>
        <View style={styles.headerIcons}>
          <Ionicons name="cash-outline" size={width * 0.06} color="black" />
          <Ionicons name="calendar-outline" size={width * 0.06} color="black" style={styles.iconSpacing} />
          <Ionicons name="location-outline" size={width * 0.06} color="black" style={styles.iconSpacing} />
        </View>
      </View>
      <FlatList
        data={shops}
        renderItem={renderShopItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.shopList}
      />
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('Folders')}>
          <Ionicons name="folder-outline" size={width * 0.06} color="black" />
          <Text style={styles.footerText}>Folder</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton}>
          <Ionicons name="chatbubble-outline" size={width * 0.06} color="black" />
          <Text style={styles.footerText}>Blog</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.printButton}
          onPress={() => navigation.navigate('QuickPrint')} // Navigate to QuickPrint
        >
          <Ionicons name="print-outline" size={width * 0.08} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton}>
          <Ionicons name="paper-plane-outline" size={width * 0.06} color="black" />
          <Text style={styles.footerText}>Chats</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton}>
          <Ionicons name="person-outline" size={width * 0.06} color="black" />
          <Text style={styles.footerText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: width * 0.04, // Responsive padding
    backgroundColor: '#fff',
    elevation: 2,
  },
  headerTitle: {
    fontSize: width * 0.05, // Responsive font size
    fontWeight: 'bold',
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconSpacing: {
    marginLeft: width * 0.03, // Responsive spacing
  },
  shopList: {
    padding: width * 0.04, // Responsive padding
  },
  shopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: width * 0.04, // Responsive padding
    marginBottom: width * 0.02, // Responsive margin
    borderRadius: width * 0.02, // Responsive border radius
    elevation: 1,
  },
  shopImage: {
    width: width * 0.1, // Responsive width
    height: width * 0.1, // Responsive height
    borderRadius: width * 0.05, // Responsive border radius
    marginRight: width * 0.04, // Responsive margin
  },
  shopDetails: {
    flex: 1,
  },
  shopName: {
    fontSize: width * 0.045, // Responsive font size
    fontWeight: 'bold',
  },
  shopStatus: {
    fontSize: width * 0.04, // Responsive font size
    color: 'green',
  },
  ratingContainer: {
    flexDirection: 'row',
    marginTop: width * 0.01, // Responsive margin
  },
  shopDistance: {
    fontSize: width * 0.04, // Responsive font size
    color: '#888',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: width * 0.04, // Responsive padding
    backgroundColor: '#fff',
    elevation: 2,
  },
  footerButton: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: width * 0.035, // Responsive font size
    marginTop: width * 0.01, // Responsive margin
  },
  printButton: {
    width: width * 0.14, // Responsive width
    height: width * 0.14, // Responsive height
    borderRadius: width * 0.07, // Responsive border radius
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -width * 0.06, // Responsive margin
  },
});

export default HomePage;