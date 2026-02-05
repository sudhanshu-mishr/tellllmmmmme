import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from './lib/api';
import { Post, UserState, FeedTab, Category, ChatMessage } from './types';
import Onboarding from './components/Onboarding';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';
import ChatLobby from './components/ChatLobby';
import ProfileView from './components/ProfileView';
import { 
  Home, 
  PlusSquare, 
  Flame, 
  User as UserIcon,
  X,
  MessageCircle,
  Activity,
  Zap,
  Globe,
  Share2
} from 'lucide-react';
import { TextScramble } from './components/ui/text-scramble';

const USER_KEY = 'tellme_user_v3';

const App: React.FC = () => {
  const [user, setUser] = useState<UserState | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState<FeedTab>(FeedTab.Trending);
  const [isPosting, setIsPosting] = useState(false);
  const [sharingPost, setSharingPost] = useState<Post | null>(null);
  const [currentNav, setCurrentNav] = useState('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('tellme_theme') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('tellme_theme', theme);
  }, [theme]);

  // Initial Data Fetch
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load User
        let currentUser: UserState;
        const storedUserId = localStorage.getItem(USER_KEY);

        if (storedUserId) {
          try {
             currentUser = await api.getUser(storedUserId);
          } catch (e) {
             // If user not found on backend (e.g. wiped db), create new
             const newUser: UserState = {
                userId: Math.random().toString(36).substring(2, 15),
                username: null,
                avatar: '🎭',
                city: null,
                onboarded: false,
                joinedAt: Date.now()
              };
              currentUser = await api.createUser(newUser);
              localStorage.setItem(USER_KEY, currentUser.userId);
          }
        } else {
          const newUser: UserState = {
            userId: Math.random().toString(36).substring(2, 15),
            username: null,
            avatar: '🎭',
            city: null,
            onboarded: false,
            joinedAt: Date.now()
          };
          currentUser = await api.createUser(newUser);
          localStorage.setItem(USER_KEY, currentUser.userId);
        }
        setUser(currentUser);

        // Load Posts
        const fetchedPosts = await api.getPosts(currentUser.city || undefined);
        setPosts(fetchedPosts);

        // Load Chats
        const fetchedChats = await api.getChats(currentUser.city || undefined);
        setChats(fetchedChats);

      } catch (error) {
        console.error("Failed to load data:", error);
      }
    };
    loadData();
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const cityPosts = useMemo(() => {
    if (!user?.city) return [];
    return posts.filter(p => p.city === user.city && p.reports < 5);
  }, [posts, user?.city]);

  const sortedPosts = useMemo(() => {
    const list = [...cityPosts];
    if (activeTab === FeedTab.Trending) {
      return list.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes));
    } else if (activeTab === FeedTab.New) {
      return list.sort((a, b) => b.timestamp - a.timestamp);
    } else if (activeTab === FeedTab.Hot) {
      return list.sort((a, b) => {
        const scoreA = (a.upvotes - a.downvotes) / ((Date.now() - a.timestamp) / 3600000 + 2);
        const scoreB = (b.upvotes - b.downvotes) / ((Date.now() - b.timestamp) / 3600000 + 2);
        return scoreB - scoreA;
      });
    }
    return list;
  }, [cityPosts, activeTab]);

  const handleOnboard = async (username: string, city: string) => {
    if (!user) return;
    const updatedUser = { ...user, username, city, onboarded: true };
    try {
      const savedUser = await api.createUser(updatedUser); // Update essentially
      setUser(savedUser);
      // Refresh posts/chats for new city
      const fetchedPosts = await api.getPosts(city);
      setPosts(fetchedPosts);
      const fetchedChats = await api.getChats(city);
      setChats(fetchedChats);
    } catch (error) {
      console.error("Onboarding failed:", error);
    }
  };

  const handleUpdateUser = async (newUser: UserState) => {
    try {
        const savedUser = await api.createUser(newUser);
        setUser(savedUser);
    } catch (error) {
        console.error("Update user failed:", error);
    }
  };

  const handleCreatePost = async (text: string, category: Category) => {
    if (!user) return;
    const newPost: Post = {
      id: Math.random().toString(36).substring(2, 9),
      city: user.city!,
      author: user.username || 'Anonymous',
      authorId: user.userId,
      text,
      category,
      timestamp: Date.now(),
      upvotes: 0,
      downvotes: 0,
      reports: 0,
      votedBy: {}
    };

    try {
        const savedPost = await api.createPost(newPost);

        // Auto-vote up by author
        await api.votePost(savedPost.id, user.userId, 'up');

        // Construct post state with correct vote
        const postForState: Post = {
            ...savedPost,
            upvotes: 1,
            votedBy: { [user.userId]: 'up' }
        };

        setPosts([postForState, ...posts]);
        setIsPosting(false);
        setCurrentNav('home');
    } catch (error) {
        console.error("Create post failed:", error);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!user) return;
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      sender: user.username!,
      senderId: user.userId,
      text,
      timestamp: Date.now(),
      city: user.city!
    };
    try {
        await api.createChat(newMessage);
        setChats([...chats, newMessage]);
    } catch (error) {
        console.error("Send message failed:", error);
    }
  };

  const handleVote = async (postId: string, type: 'up' | 'down') => {
    if (!user) return;

    // Optimistic Update
    const updatedPosts = posts.map(p => {
      if (p.id !== postId) return p;
      const currentVote = p.votedBy[user.userId];
      let newUp = p.upvotes;
      let newDown = p.downvotes;

      if (currentVote === type) {
        if (type === 'up') newUp--; else newDown--;
        const { [user.userId]: _, ...rest } = p.votedBy;
        return { ...p, upvotes: Math.max(0, newUp), downvotes: Math.max(0, newDown), votedBy: rest };
      } else {
        if (currentVote === 'up') newUp--;
        if (currentVote === 'down') newDown--;
        if (type === 'up') newUp++; else newDown++;
        return { ...p, upvotes: Math.max(0, newUp), downvotes: Math.max(0, newDown), votedBy: { ...p.votedBy, [user.userId]: type } };
      }
    });
    setPosts(updatedPosts);

    try {
        await api.votePost(postId, user.userId, type);
    } catch (error) {
        console.error("Vote failed:", error);
        // Revert? For now, just log.
    }
  };

  const handleReport = async (postId: string) => {
    if (!user) return;
    // Optimistic update
    const updatedPosts = posts.map(p => p.id === postId ? { ...p, reports: p.reports + 1 } : p);
    setPosts(updatedPosts);

    try {
        await api.reportPost(postId);
    } catch (error) {
        console.error("Report failed:", error);
    }
  };

  if (!user) {
     return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background dark:bg-background-dark text-accent">
            <Activity size={48} className="animate-pulse" />
        </div>
     );
  }

  if (!user.onboarded) {
    return <Onboarding onComplete={handleOnboard} />;
  }

  const renderContent = () => {
    switch(currentNav) {
      case 'home':
        return (
          <div className="pb-36">
            <header className="sticky top-0 z-40 px-6 py-6 glass border-b border-border dark:border-white/[0.04] flex items-center justify-between">
              <div className="flex flex-col">
                <TextScramble as="h1" className="text-3xl font-black tracking-tighter text-foreground dark:text-white leading-none">tellme</TextScramble>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <Globe size={10} className="text-accent" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">{user.city}</span>
                </div>
              </div>
              <div className="bg-muted dark:bg-white/[0.03] p-1 rounded-[18px] flex border border-border dark:border-white/[0.05]">
                {[FeedTab.New, FeedTab.Trending].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`text-[9px] font-black uppercase tracking-[0.15em] px-5 py-2.5 rounded-[14px] transition-all duration-500 ${
                      activeTab === tab 
                      ? 'bg-foreground dark:bg-white text-background dark:text-black shadow-lg scale-105' 
                      : 'text-foreground/30 dark:text-white/20'
                    }`}
                  >
                    {tab === FeedTab.Trending ? 'Resonant' : 'Recent'}
                  </button>
                ))}
              </div>
            </header>
            
            <AnimatePresence mode="popLayout">
              {sortedPosts.length > 0 ? (
                sortedPosts.map(post => (
                  <PostCard 
                    key={post.id} 
                    post={post} 
                    userId={user.userId} 
                    onVote={handleVote}
                    onReport={handleReport}
                    onShare={setSharingPost}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-48 opacity-20">
                  <Activity size={48} strokeWidth={1.5} className="mb-4 text-accent animate-pulse" />
                  <p className="mono text-[10px] uppercase tracking-[0.4em]">Sector silent...</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        );
      case 'lobby':
        return <ChatLobby user={user} messages={chats} onSendMessage={handleSendMessage} />;
      case 'trending':
        return (
          <div className="pt-40 px-12 text-center opacity-40">
            <Zap size={56} strokeWidth={1} className="mx-auto mb-8 text-accent animate-pulse" />
            <h2 className="text-2xl font-black tracking-tighter uppercase mb-4">Frequency Peaks</h2>
            <p className="text-[11px] font-bold uppercase tracking-widest leading-relaxed max-w-[240px] mx-auto opacity-70">Detecting high-impact transmissions across {user.city}.</p>
          </div>
        );
      case 'profile':
        return (
          <ProfileView 
            user={user} 
            posts={posts} 
            onVote={handleVote} 
            onReport={handleReport} 
            onShare={setSharingPost} 
            onUpdateUser={handleUpdateUser}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background dark:bg-background-dark relative overflow-x-hidden transition-colors duration-700">
      
      {/* Liquid Aura */}
      <div className="fixed top-[-10%] left-[-20%] w-[140%] h-[50vh] bg-gradient-to-br from-accent/10 via-transparent to-electric/5 blur-[120px] pointer-events-none z-0 dark:opacity-30" />
      
      <div className="relative z-10">
        {renderContent()}
      </div>

      {/* Floating Liquid Navigation */}
      <nav className="fixed bottom-10 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <motion.div 
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-foreground/95 dark:bg-[#0C0C0E]/95 backdrop-blur-3xl border border-white/10 rounded-[36px] flex items-center gap-1.5 p-2 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.6)] pointer-events-auto"
        >
          {[
            { id: 'home', icon: Home, label: 'Feed' },
            { id: 'lobby', icon: MessageCircle, label: 'Relay' },
            { id: 'post', icon: PlusSquare, label: 'Transmit', primary: true },
            { id: 'trending', icon: Flame, label: 'Peaks' },
            { id: 'profile', icon: UserIcon, label: 'Identity' },
          ].map((item) => {
            const isActive = currentNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'post') setIsPosting(true);
                  else setCurrentNav(item.id);
                }}
                className={`relative flex flex-col items-center justify-center rounded-[24px] transition-all duration-700 group ${
                  item.primary 
                  ? 'bg-accent text-white w-14 h-14 hover:scale-110 active:scale-90 shadow-2xl shadow-accent/40' 
                  : isActive 
                    ? 'text-foreground dark:text-white w-12 h-12' 
                    : 'text-foreground/30 dark:text-white/20 hover:text-foreground dark:hover:text-white w-12 h-12'
                }`}
              >
                <item.icon size={item.primary ? 26 : 22} strokeWidth={item.primary ? 2.5 : 2} className="relative z-10" />
                {isActive && !item.primary && (
                  <motion.div 
                    layoutId="nav-liquid" 
                    className="absolute inset-0 bg-accent/10 dark:bg-white/[0.04] rounded-[24px] z-0"
                    transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                  />
                )}
              </button>
            );
          })}
        </motion.div>
      </nav>

      <AnimatePresence>
        {isPosting && (
          <CreatePost 
            city={user.city!} 
            onClose={() => setIsPosting(false)} 
            onSubmit={handleCreatePost} 
          />
        )}
        
        {sharingPost && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-8"
          >
            <div className="w-full max-w-xs">
              <div className="flex justify-end mb-6">
                <button onClick={() => setSharingPost(null)} className="p-3 text-white/20 hover:text-white transition-colors group">
                  <X size={32} className="group-hover:rotate-90 transition-transform" />
                </button>
              </div>
              <div className="aspect-[4/5] bg-[#0A0A0B] rounded-[48px] p-12 flex flex-col justify-between items-center text-center border border-white/[0.08] relative overflow-hidden shadow-2xl obsidian-card">
                <div className="mono text-[10px] uppercase tracking-[0.6em] text-accent font-black">tellme.network</div>
                <div className="relative">
                   <div className="absolute -left-4 top-0 text-accent opacity-20 text-4xl font-serif">"</div>
                   <p className="text-2xl font-black italic text-white leading-tight px-2">{sharingPost.text}</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-2">Authenticated Relay</div>
                  <div className="text-3xl font-black text-white tracking-tighter uppercase flex items-center gap-2">
                    <Globe size={18} className="text-accent" /> {sharingPost.city}
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-accent/10 blur-[120px] pointer-events-none" />
              </div>
              <button 
                onClick={() => setSharingPost(null)}
                className="w-full mt-12 py-6 rounded-6xl bg-white text-black font-black uppercase tracking-widest text-sm shadow-2xl hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                <Share2 size={18} /> Export Transmission
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;