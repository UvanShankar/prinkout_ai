import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import ScreenLayout from '../../components/ScreenLayout';
import { ChatsStackParamList } from '../../navigation/ChatsNavigator';
import { listenToMessages, sendMessage, FirestoreMessage } from '../../services/chatApi';
import { AuthContext } from '../../context/AuthContext';

type ChatScreenRouteProp = RouteProp<ChatsStackParamList, 'ChatScreen'>;
type ChatScreenNavigationProp = StackNavigationProp<ChatsStackParamList, 'ChatScreen'>;

// Random response messages
const randomResponses = [
  "That's interesting!",
  "I see what you mean.",
  "Thanks for sharing that.",
  "Got it!",
  "Makes sense.",
  "I understand.",
  "That's helpful.",
  "Good point!",
  "I agree with you.",
  "That sounds good.",
  "Let me think about that.",
  "Interesting perspective.",
  "I'll keep that in mind.",
  "That's a good idea.",
  "Thanks for letting me know.",
];

// Initial mock data for chat messages
const initialMessages = [
  {
    id: '1',
    text: 'Hey, how are you doing?',
    isOwn: false,
    timestamp: '2:30 PM',
  },
  {
    id: '2',
    text: 'I\'m doing great! How about you?',
    isOwn: true,
    timestamp: '2:32 PM',
  },
  {
    id: '3',
    text: 'Pretty good! Just working on some documents.',
    isOwn: false,
    timestamp: '2:35 PM',
  },
  {
    id: '4',
    text: 'That sounds productive!',
    isOwn: true,
    timestamp: '2:36 PM',
  },
  {
    id: '5',
    text: 'Yes, it is. Can you help me review something?',
    isOwn: false,
    timestamp: '2:40 PM',
  },
];

const ChatScreen: React.FC = () => {
  const route = useRoute<ChatScreenRouteProp>();
  const navigation = useNavigation<ChatScreenNavigationProp>();
  const { chat } = route.params;
  
  const { user } = useContext(AuthContext);
  const currentUserId = user?.userId;
  const otherUserId = chat?.userId;

  const [messages, setMessages] = useState<FirestoreMessage[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (!currentUserId || !otherUserId) return;
    const unsubscribe = listenToMessages(currentUserId, otherUserId, setMessages);
    return unsubscribe;
  }, [currentUserId, otherUserId]);

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const generateRandomResponse = () => {
    const randomIndex = Math.floor(Math.random() * randomResponses.length);
    return randomResponses[randomIndex];
  };

  const handleSendMessage = async () => {
    if (inputText.trim() === '' || !currentUserId || !otherUserId) return;
    await sendMessage(currentUserId, otherUserId, inputText);
    setInputText('');
  };

  const renderMessage = ({ item }: { item: FirestoreMessage }) => (
    <View style={[styles.messageContainer, item.isOwn ? styles.ownMessage : styles.otherMessage]}>
      <View style={[styles.messageBubble, item.isOwn ? styles.ownBubble : styles.otherBubble]}>
        <Text style={[styles.messageText, item.isOwn ? styles.ownText : styles.otherText]}>
          {item.text}
        </Text>
        <Text style={[styles.timestamp, item.isOwn ? styles.ownTimestamp : styles.otherTimestamp]}>
          {item.timestamp}
        </Text>
      </View>
    </View>
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.profileSection}>
          <Image source={{ uri: chat?.profilePicture }} style={styles.profilePicture} />
          <Text style={styles.username}>{chat?.name || 'Chat'}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenLayout header={header}>
      <View style={styles.container}>
        <KeyboardAvoidingView style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding': 'height'}
          keyboardVerticalOffset={130}
        >
          <FlatList
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            inverted={false}
          />
          <View style={styles.inputContainer}>
            <TouchableOpacity style={styles.attachButton}>
              <Ionicons name="attach-outline" size={24} color="#666" />
            </TouchableOpacity>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor="#999"
              multiline={true}
              value={inputText}
              onChangeText={setInputText}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </ScreenLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#bebebe',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profilePicture: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ddd',
    marginRight: 12,
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#f2f2f3',
    borderRadius: 32,
    margin: 8,
    marginBottom: 0,
    borderColor: '#999',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 12,
  },
  ownMessage: {
    alignItems: 'flex-end',
  },
  otherMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  ownBubble: {
    backgroundColor: '#666',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    marginBottom: 4,
  },
  ownText: {
    color: '#fff',
  },
  otherText: {
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
  },
  ownTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  otherTimestamp: {
    color: '#999',
    textAlign: 'left',
  },
  inputContainer: {
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ddd',
    borderRadius: 20,
    fontSize: 16,
    marginRight: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChatScreen; 