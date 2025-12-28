import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ChatsListScreen from '../screens/chats/ChatsListScreen';
import ChatScreen from '../screens/chats/ChatScreen';
import ProfilePostScreen from '../components/ProfilePostScreen';
import ProfileFeedScreen from '../components/ProfileFeedScreen';

export type ChatsStackParamList = {
  ChatsListScreen: undefined;
  ChatScreen: { chat: any };
  ProfilePostScreen: undefined;
  ProfileFeedScreen: undefined;
};

const Stack = createStackNavigator<ChatsStackParamList>();

const ChatsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ChatsListScreen" component={ChatsListScreen} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="ProfilePostScreen" component={ProfilePostScreen} />
      <Stack.Screen name="ProfileFeedScreen" component={ProfileFeedScreen} />
    </Stack.Navigator>
  );
};

export default ChatsNavigator; 