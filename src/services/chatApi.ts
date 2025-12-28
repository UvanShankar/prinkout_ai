import { db } from '../config/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';

export type FirestoreMessage = {
  id: string;
  text: string;
  senderId: string;
  receiverId: string;
  createdAt: any;
  isOwn?: boolean;
  timestamp?: string;
};

// Util to get chatId for two users
const getChatId = (userA: string, userB: string) => [userA, userB].sort().join('_');

// Listen to messages in a chat between two users
export function listenToMessages(currentUserId: string, otherUserId: string, callback: (messages: FirestoreMessage[]) => void) {
  const chatId = getChatId(currentUserId, otherUserId);
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const msgs: FirestoreMessage[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        text: data.text || '',
        senderId: data.senderId || '',
        receiverId: data.receiverId || '',
        createdAt: data.createdAt,
        isOwn: data.senderId === currentUserId,
        timestamp: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) : '',
      };
    });
    callback(msgs);
  });
}

// Send a message in a chat between two users
export async function sendMessage(currentUserId: string, otherUserId: string, text: string) {
  const chatId = getChatId(currentUserId, otherUserId);
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  await addDoc(messagesRef, {
    text: text.trim(),
    senderId: currentUserId,
    receiverId: otherUserId,
    createdAt: serverTimestamp(),
  });
} 