
import { Post, UserState, ChatMessage } from '../types';

const USER_KEY = 'tellme_user_v3';
const POSTS_KEY = 'tellme_posts_v3';
const CHAT_KEY = 'tellme_chats_v3';

const MOCK_POSTS: Post[] = [
  {
    id: 'm1',
    city: 'Mumbai',
    author: 'VadaPavLover',
    authorId: 'system-1',
    text: "I still haven't told my roommates that I'm the one who's been eating their premium cheese slices. I just replace them with local brands.",
    category: 'Funny',
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    upvotes: 142,
    downvotes: 12,
    reports: 0,
    votedBy: {}
  },
  {
    id: 'm2',
    city: 'Delhi',
    author: 'MetroNinja',
    authorId: 'system-2',
    text: "Saw my professor at a late-night paratha stall in CP. We both nodded, shared a spicy chutney, and agreed never to speak of this in class.",
    category: 'Secrets',
    timestamp: Date.now() - 1000 * 60 * 60 * 5,
    upvotes: 89,
    downvotes: 2,
    reports: 0,
    votedBy: {}
  }
];

const MOCK_CHATS: ChatMessage[] = [
  { id: 'c1', sender: 'SpicyVada', senderId: 'x', text: 'Anyone at Marine Drive right now?', timestamp: Date.now() - 500000, city: 'Mumbai' },
  { id: 'c2', sender: 'RickshawRacer', senderId: 'y', text: 'The traffic near Juhu is insane today.', timestamp: Date.now() - 200000, city: 'Mumbai' },
  { id: 'c3', sender: 'MetroGhost', senderId: 'z', text: 'Delhi Metro Blue Line is delayed again...', timestamp: Date.now() - 100000, city: 'Delhi' },
];

export const getStoredUser = (): UserState => {
  const data = localStorage.getItem(USER_KEY);
  if (data) {
    const user = JSON.parse(data);
    // Migration: ensure avatar and username exist
    if (!user.avatar) user.avatar = '🎭';
    return user;
  }
  
  const newUser: UserState = {
    userId: Math.random().toString(36).substring(2, 15),
    username: null,
    avatar: '🎭',
    city: null,
    onboarded: false,
    joinedAt: Date.now()
  };
  localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  return newUser;
};

export const saveUser = (user: UserState) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getStoredPosts = (): Post[] => {
  const data = localStorage.getItem(POSTS_KEY);
  return data ? JSON.parse(data) : MOCK_POSTS;
};

export const savePosts = (posts: Post[]) => {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

export const getStoredChats = (): ChatMessage[] => {
  const data = localStorage.getItem(CHAT_KEY);
  return data ? JSON.parse(data) : MOCK_CHATS;
};

export const saveChats = (chats: ChatMessage[]) => {
  localStorage.setItem(CHAT_KEY, JSON.stringify(chats));
};
