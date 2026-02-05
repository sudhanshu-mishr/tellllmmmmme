import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserState, Post } from '../types';
import { Award, TrendingUp, MessageSquare, Edit2, X, Shield, Sun, Moon, Map, ChevronRight, Fingerprint, Power } from 'lucide-react';
import PostCard from './PostCard';
import { AvatarPicker, Avatar, avatars } from './ui/avatar-picker';

interface ProfileViewProps {
  user: UserState;
  posts: Post[];
  onVote: (postId: string, type: 'up' | 'down') => void;
  onReport: (postId: string) => void;
  onShare: (post: Post) => void;
  onUpdateUser: (newUser: UserState) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, posts, onVote, onReport, onShare, onUpdateUser, theme, onToggleTheme }) => {
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const myPosts = posts.filter(p => p.authorId === user.userId);
  const resonance = myPosts.reduce((acc, p) => acc + (p.upvotes - p.downvotes), 0);
  
  const handleAvatarSelect = (avatar: Avatar) => {
    onUpdateUser({ ...user, avatar: `avatar-${avatar.id}` });
  };

  const currentAvatarId = parseInt(user.avatar?.split('-')[1] || '1');
  const currentAvatar = avatars.find(a => a.id === currentAvatarId) || avatars[0];

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background-dark transition-colors duration-700">
      <div className="relative pt-24 pb-16 px-8 overflow-hidden">
        {/* Background Network Mesh Effect */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, var(--accent) 1px, transparent 0)`, backgroundSize: '24px 24px' }} />
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[160%] h-full bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.1),transparent_70%)] blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-10 group">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 2 }}
              onClick={() => setIsEditingAvatar(true)}
              className="w-36 h-36 rounded-6xl bg-white dark:bg-[#0A0A0C] border-[8px] border-black/5 dark:border-white/10 flex items-center justify-center shadow-2xl overflow-hidden cursor-pointer obsidian-card"
            >
              <div className="absolute inset-0 bg-accent/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10 backdrop-blur-md">
                <Fingerprint size={40} className="text-white animate-pulse" />
              </div>
              <div className="scale-[3.2] transform transition-all duration-1000 group-hover:scale-[3.5] group-hover:rotate-12">
                {currentAvatar.svg}
              </div>
            </motion.div>
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-3 rounded-6xl border border-dashed border-accent/30 opacity-40 pointer-events-none"
            />
          </div>
          
          <div className="flex flex-col items-center gap-3 mb-10 text-center">
            <h2 className="text-4xl font-black text-foreground dark:text-white tracking-tighter uppercase leading-none">u/{user.username}</h2>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-accent/10 dark:bg-white/[0.04] border border-accent/20 px-5 py-2 rounded-full">
                <Shield size={12} className="text-accent" />
                <span className="mono text-[10px] font-bold text-accent uppercase tracking-[0.2em]">Ghost Link</span>
              </div>
              <div className="flex items-center gap-1.5 bg-success/10 border border-success/20 px-3 py-2 rounded-full">
                 <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                 <span className="mono text-[9px] font-bold text-success uppercase">Synced</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-sm mb-14">
            <StatCard icon={<TrendingUp size={20} />} value={resonance} label="Impact" color="text-success" />
            <StatCard icon={<MessageSquare size={20} />} value={myPosts.length} label="Logs" color="text-accent" />
            <StatCard icon={<Award size={20} />} value="IX" label="Tier" color="text-orange-500" />
          </div>

          <div className="w-full max-w-sm space-y-6">
            <div className="flex items-center justify-between px-4">
               <h4 className="mono text-[10px] font-bold uppercase tracking-[0.4em] text-foreground/30 dark:text-white/20">System Config</h4>
               <div className="h-px flex-1 bg-border dark:bg-white/5 ml-4" />
            </div>
            
            <div className="bg-white/60 dark:bg-[#0A0A0E]/80 border border-black/5 dark:border-white/[0.06] rounded-[40px] p-3 flex flex-col backdrop-blur-3xl shadow-xl dark:shadow-2xl obsidian-card">
              <button 
                onClick={onToggleTheme}
                className="flex items-center justify-between px-6 py-6 hover:bg-accent/5 transition-all rounded-[32px] group"
              >
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-muted dark:bg-white/5 flex items-center justify-center text-foreground dark:text-white border border-border dark:border-white/10 group-hover:scale-110 transition-all shadow-sm">
                    {theme === 'dark' ? <Moon size={22} /> : <Sun size={22} />}
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-[16px] font-black text-foreground dark:text-white tracking-tight">Interface</span>
                    <span className="mono text-[9px] text-foreground/30 dark:text-white/20 font-bold uppercase tracking-widest">{theme === 'dark' ? 'Stealth Mode' : 'Daylight Mode'}</span>
                  </div>
                </div>
                <div className={`w-14 h-8 rounded-full transition-all relative border-2 ${theme === 'dark' ? 'bg-accent border-accent shadow-[0_0_25px_rgba(168,85,247,0.4)]' : 'bg-muted border-border'}`}>
                  <motion.div 
                    animate={{ x: theme === 'dark' ? 24 : 4 }}
                    className="w-5 h-5 bg-white rounded-full absolute top-1 shadow-md"
                  />
                </div>
              </button>
              
              <div className="h-px bg-border dark:bg-white/5 mx-6 opacity-50" />

              <button 
                className="flex items-center justify-between px-6 py-6 hover:bg-accent/5 transition-all rounded-[32px] group"
              >
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-muted dark:bg-white/5 flex items-center justify-center text-foreground dark:text-white border border-border dark:border-white/10 group-hover:scale-110 transition-all shadow-sm">
                    <Map size={22} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-[16px] font-black text-foreground dark:text-white tracking-tight">Active Relay</span>
                    <span className="mono text-[9px] text-foreground/30 dark:text-white/20 font-bold uppercase tracking-widest">{user.city}</span>
                  </div>
                </div>
                <ChevronRight size={22} className="text-foreground/20 dark:text-white/10 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <button className="w-full py-6 rounded-6xl border border-danger/10 text-danger/40 hover:text-danger hover:bg-danger/5 transition-all flex items-center justify-center gap-3 mono text-[11px] font-bold uppercase tracking-[0.2em]">
               <Power size={14} /> Kill Switch
            </button>
          </div>
        </div>
      </div>

      <div className="px-10 mb-8 mt-12 flex items-center gap-4">
        <h3 className="mono text-[11px] font-bold uppercase tracking-[0.4em] text-foreground/20 dark:text-white/20 whitespace-nowrap">Archives</h3>
        <div className="h-px flex-1 bg-border dark:bg-white/5" />
        <span className="mono text-[10px] font-bold text-accent uppercase tracking-widest">{myPosts.length} Logs</span>
      </div>

      <div className="px-4 pb-48 space-y-4">
        {myPosts.length > 0 ? (
          myPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              userId={user.userId} 
              onVote={onVote}
              onReport={onReport}
              onShare={onShare}
            />
          ))
        ) : (
          <div className="text-center py-32 opacity-20 border-2 border-dashed border-border dark:border-white/5 rounded-[48px] mx-6">
            <p className="mono text-[10px] uppercase tracking-[0.6em] text-foreground dark:text-white">Empty Sector</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isEditingAvatar && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-white/95 dark:bg-black/98 backdrop-blur-3xl flex items-center justify-center p-8"
          >
            <div className="w-full max-w-md relative">
              <button 
                onClick={() => setIsEditingAvatar(false)}
                className="absolute -top-16 right-0 p-4 text-foreground/30 dark:text-white/30 hover:text-accent transition-all group"
              >
                <X size={36} className="group-hover:rotate-90 transition-transform" />
              </button>
              <AvatarPicker 
                initialAvatarId={currentAvatarId}
                onSelect={handleAvatarSelect}
              />
              <button 
                onClick={() => setIsEditingAvatar(false)}
                className="w-full mt-10 py-7 rounded-[40px] bg-foreground dark:bg-white text-background dark:text-black font-black uppercase tracking-[0.3em] text-[13px] shadow-2xl active:scale-95 transition-all"
              >
                Confirm Identity
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ icon, value, label, color }: { icon: React.ReactNode, value: string | number, label: string, color: string }) => (
  <div className="bg-white dark:bg-white/[0.04] border border-black/5 dark:border-white/[0.1] p-7 rounded-[36px] flex flex-col items-center justify-center shadow-lg dark:shadow-xl backdrop-blur-3xl group hover:border-accent/40 transition-all duration-700 obsidian-card">
    <div className={`${color} mb-3 group-hover:scale-125 group-hover:rotate-12 transition-all duration-700`}>{icon}</div>
    <span className="text-2xl font-black text-foreground dark:text-white tracking-tighter leading-none">{value}</span>
    <span className="mono text-[8px] text-foreground/40 dark:text-white/30 uppercase font-black tracking-[0.3em] mt-2">{label}</span>
  </div>
);

export default ProfileView;