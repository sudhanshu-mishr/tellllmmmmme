import { Post, UserState, ChatMessage } from '../types';

const API_BASE = '/api';

export const api = {
  async getUser(userId: string): Promise<UserState> {
    const res = await fetch(`${API_BASE}/users/${userId}`);
    if (!res.ok) {
        if (res.status === 404) throw new Error('User not found');
        throw new Error('Failed to fetch user');
    }
    return res.json();
  },

  async createUser(user: Partial<UserState>): Promise<UserState> {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error('Failed to create user');
    return res.json();
  },

  async getPosts(city?: string): Promise<Post[]> {
    const url = city ? `${API_BASE}/posts?city=${encodeURIComponent(city)}` : `${API_BASE}/posts`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch posts');
    return res.json();
  },

  async createPost(post: Omit<Post, 'id'>): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    });
    if (!res.ok) throw new Error('Failed to create post');
    return res.json();
  },

  async votePost(postId: string, userId: string, type: 'up' | 'down'): Promise<Post> {
    const res = await fetch(`${API_BASE}/posts/${postId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, vote_type: type }),
    });
    if (!res.ok) throw new Error('Failed to vote');
    return res.json();
  },

  async reportPost(postId: string): Promise<Post> {
      const res = await fetch(`${API_BASE}/posts/${postId}/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Failed to report');
      return res.json();
  },

  async getChats(city?: string): Promise<ChatMessage[]> {
    const url = city ? `${API_BASE}/chats?city=${encodeURIComponent(city)}` : `${API_BASE}/chats`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch chats');
    return res.json();
  },

  async createChat(chat: Omit<ChatMessage, 'id'>): Promise<ChatMessage> {
    const res = await fetch(`${API_BASE}/chats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chat),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  async moderateContent(text: string): Promise<{ isSafe: boolean; reason?: string }> {
    const res = await fetch(`${API_BASE}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
    });
    if (!res.ok) {
        // Fallback to safe if backend fails (e.g., config error)
        console.error("Moderation API failed");
        return { isSafe: true };
    }
    return res.json();
  }
};
