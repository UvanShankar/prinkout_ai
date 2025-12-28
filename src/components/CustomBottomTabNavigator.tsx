import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import FoldersScreen from '../screens/folder/FoldersScreen';
import InkIn from '../screens/InkIn';
import ChatsNavigator from '../navigation/ChatsNavigator';
import ProfileScreen from '../screens/ProfileScreen';
import QuickPrint from '../../quickprint';
import { FontAwesome5 } from '@expo/vector-icons';
const Tab = createBottomTabNavigator();
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Dynamic sizes
const TAB_BAR_HEIGHT = Math.max(40, SCREEN_HEIGHT * 0.07); // 9% of screen height, min 60
const FLOATING_BUTTON_SIZE = Math.max(40, SCREEN_WIDTH * 0.18); // 18% of screen width, min 60
const FLOATING_BUTTON_INNER = FLOATING_BUTTON_SIZE;
const FLOATING_BUTTON_TOP = -FLOATING_BUTTON_SIZE / 2.2;
const TAB_ICON_SIZE = Math.max(22, SCREEN_WIDTH * 0.08); // 6% of width, min 22
const TAB_GAP = Math.max(22, SCREEN_WIDTH * 0.02); // 9% of width, min 30

// Custom tab bar component with floating center button
const CustomTabBar = ({ state, descriptors, navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [isChatScreen, setIsChatScreen] = useState(false);

  // Check if we're on ChatScreen
  useFocusEffect(
    React.useCallback(() => {
      const currentRoute = state.routes[state.index];
      if (currentRoute.name === 'Chats') {
        // Check if the nested route is ChatScreen
        const chatState = currentRoute.state;
        if (chatState && chatState.routes && chatState.routes.length > 0) {
          const currentChatRoute = chatState.routes[chatState.index || 0];
          setIsChatScreen(currentChatRoute.name === 'ChatScreen');
        } else {
          setIsChatScreen(false);
        }
      } else {
        setIsChatScreen(false);
      }
    }, [state])
  );

  // Hide tab bar if on ChatScreen
  if (isChatScreen) {
    return null;
  }

  return (
    <View style={[styles.tabBarContainer, { height: TAB_BAR_HEIGHT + insets.bottom }]}> {/* Add safe area bottom padding */}
      {/* Main tab bar with circular cutout */}
      <View style={[styles.tabBar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}> 
        {/* Left side tabs */}
        <View style={[styles.leftTabs, { gap: TAB_GAP }]}> 
          {state.routes.slice(0, 2).map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };
            const IconComponent = options.tabBarIcon;
            const label = options.tabBarLabel ?? options.title ?? route.name;
            return (
              <TouchableOpacity
                key={route.key}
                style={styles.tabButton}
                onPress={onPress}
                activeOpacity={0.7}
              >
                {IconComponent && (
                  <IconComponent
                    focused={isFocused}
                    color={isFocused ? '#000' : '#666'}
                    size={TAB_ICON_SIZE}
                  />
                )}
                <View style={{ height: 4 }} />
                <Text style={[styles.tabLabel, isFocused && styles.tabLabelActiveBlack]} numberOfLines={1}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {/* Right side tabs */}
        <View style={[styles.rightTabs, { gap: TAB_GAP }]}> 
          {state.routes.slice(3, 5).map((route: any, index: number) => {
            const actualIndex = index + 3; // Adjust index for right side
            const { options } = descriptors[route.key];
            const isFocused = state.index === actualIndex;
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };
            const IconComponent = options.tabBarIcon;
            const label = options.tabBarLabel ?? options.title ?? route.name;
            return (
              <TouchableOpacity
                key={route.key}
                style={styles.tabButton}
                onPress={onPress}
                activeOpacity={0.7}
              >
                {IconComponent && (
                  <IconComponent
                    focused={isFocused}
                    color={isFocused ? '#000' : '#666'}
                    size={TAB_ICON_SIZE}
                  />
                )}
                <View style={{ height: 4 }} />
                <Text style={[styles.tabLabel, isFocused && styles.tabLabelActiveBlack]} numberOfLines={1}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      {/* Floating center button */}
      <TouchableOpacity
        style={[
          styles.floatingButton,
          {
            top: FLOATING_BUTTON_TOP,
            left: SCREEN_WIDTH / 2 - FLOATING_BUTTON_SIZE / 2,
            width: FLOATING_BUTTON_SIZE,
            height: FLOATING_BUTTON_SIZE,
          },
        ]}
        onPress={() => {
          const event = navigation.emit({
            type: 'tabPress',
            target: state.routes[2].key,
            canPreventDefault: true,
          });
          if (state.index !== 2 && !event.defaultPrevented) {
            navigation.navigate(state.routes[2].name);
          }
        }}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.floatingButtonInner,
            { width: FLOATING_BUTTON_INNER, height: FLOATING_BUTTON_INNER, borderRadius: FLOATING_BUTTON_INNER / 2 },
            state.index === 2 ? styles.floatingButtonActiveGrey : null,
            { flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
          ]}
        >
          <Ionicons
            name="print"
            size={TAB_ICON_SIZE + 4}
            color={state.index === 2 ? '#000' : '#666'}
          />
          <Text style={[styles.tabLabel, state.index === 2 && styles.tabLabelActiveBlack, { marginTop: 2 }]}>
            Print
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const CustomBottomTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Print"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Folder"
        component={FoldersScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name="folder-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Ink In"
        component={InkIn}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name="paper-plane-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Print"
        component={QuickPrint}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name="print-outline" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Ink Out"
        component={ChatsNavigator}
        options={{
          tabBarIcon: ({ focused, color }) => (
            // <Ionicons name="paper-plane-outline" size={24} color={color} />
            <Text style={{ fontSize: 24, fontFamily: "poppins", color, marginBottom: -5 }}>❝</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name="person-outline" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'relative',
    // height is set dynamically
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    // height is set dynamically
    backgroundColor: '#e5e5e5',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    // Shadow similar to tailwind shadow-lg
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    borderTopWidth: 0,
    borderTopColor: 'transparent',
  },
  leftTabs: {
    flexDirection: 'row',
    // gap is set dynamically
  },
  rightTabs: {
    flexDirection: 'row',
    // gap is set dynamically
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  floatingButton: {
    position: 'absolute',
    // top, left, width, height set dynamically
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  floatingButtonInner: {
    // width, height, borderRadius set dynamically
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow for floating effect
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonActiveGrey: {
    backgroundColor: '#b5b6b6',
  },
  tabLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 0,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  tabLabelActiveBlack: {
    color: '#000',
    fontWeight: '600',
  },
});

export default CustomBottomTabNavigator; 