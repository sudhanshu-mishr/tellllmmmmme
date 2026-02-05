
export type Category = 'Relationships' | 'College' | 'Work' | 'Secrets' | 'Funny' | 'General';

export interface Post {
  id: string;
  city: string;
  author: string;
  authorId: string; // To track own posts for profile
  text: string;
  category: Category;
  timestamp: number;
  upvotes: number;
  downvotes: number;
  reports: number;
  votedBy: Record<string, 'up' | 'down'>;
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderId: string;
  text: string;
  timestamp: number;
  city: string;
}

export interface UserState {
  userId: string;
  username: string | null;
  avatar: string | null;
  city: string | null;
  onboarded: boolean;
  joinedAt: number;
}

export enum FeedTab {
  Trending = 'Trending',
  New = 'New',
  Hot = 'Hot'
}
