import React from 'react';
import { Post, Category } from '../types';
import { ChevronUp, ChevronDown, Share2, MessageCircle, MoreHorizontal, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface PostCardProps {
  post: Post;
  userId: string;
  onVote: (postId: string, type: 'up' | 'down') => void;
  onReport: (postId: string) => void;
  onShare: (post: Post) => void;
}

const categoryColors: Record<Category, string> = {
  Relationships: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/10',
  College: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/10',
  Work: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/10',
  Secrets: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/10',
  Funny: 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/10',
  General: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/10',
};

const PostCard: React.FC<PostCardProps> = ({ post, userId, onVote, onReport, onShare }) => {
  const userVote = post.votedBy[userId];
  const score = post.upvotes - post.downvotes;
  
  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className={`obsidian-card p-8 relative group overflow-hidden border-b border-border dark:border-white/[0.03] transition-all duration-700 ${userVote === 'up' ? 'border-orange-500/20 dark:border-orange-500/10' : userVote === 'down' ? 'border-blue-500/20 dark:border-blue-500/10' : ''}`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-[24px] bg-muted dark:bg-white/[0.04] flex items-center justify-center border border-border dark:border-white/[0.1] shadow-inner relative group-hover:scale-105 transition-transform">
             <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-40" />
             <span className="text-[15px] font-black text-foreground/40 dark:text-white/20 relative z-10">{post.author.slice(0, 1).toUpperCase()}</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-black text-foreground dark:text-white/90 tracking-tight">u/{post.author}</span>
              <span className="text-[11px] font-black text-foreground/20 dark:text-white/10 uppercase tracking-[0.2em]">{timeAgo(post.timestamp)}</span>
            </div>
            <div className="flex items-center gap-1.5 opacity-60">
               <ShieldCheck size={10} className="text-accent" />
               <span className="text-[9px] font-black text-accent uppercase tracking-[0.2em]">Verified Link</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => onReport(post.id)}
          className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-muted dark:hover:bg-white/5 text-foreground/10 dark:text-white/10 hover:text-accent transition-all"
        >
          <MoreHorizontal size={22} />
        </button>
      </div>

      <div className={`text-[10px] px-3.5 py-1.5 rounded-xl w-fit mb-6 font-black uppercase tracking-[0.15em] border ${categoryColors[post.category]} shadow-sm`}>
        {post.category}
      </div>

      <p className="text-foreground/95 dark:text-white/95 text-xl leading-[1.5] mb-8 font-semibold tracking-tight">
        {post.text}
      </p>

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-muted dark:bg-white/[0.02] rounded-[28px] p-1.5 border border-border dark:border-white/[0.06] shadow-xl light:shadow-sm">
            <button 
              onClick={() => onVote(post.id, 'up')}
              className={`p-3 rounded-2xl transition-all duration-500 active:scale-150 ${userVote === 'up' ? 'text-orange-500 bg-orange-500/10 shadow-[0_0_30px_rgba(249,115,22,0.3)] scale-110' : 'text-foreground/20 dark:text-white/20 hover:text-foreground dark:hover:text-white'}`}
            >
              <ChevronUp size={24} strokeWidth={3} />
            </button>
            <span className={`text-[15px] font-black min-w-[40px] text-center tracking-tighter ${userVote === 'up' ? 'text-orange-500' : userVote === 'down' ? 'text-blue-500' : 'text-foreground/40 dark:text-white/50'}`}>
              {score}
            </span>
            <button 
              onClick={() => onVote(post.id, 'down')}
              className={`p-3 rounded-2xl transition-all duration-500 active:scale-150 ${userVote === 'down' ? 'text-blue-500 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.3)] scale-110' : 'text-foreground/20 dark:text-white/20 hover:text-foreground dark:hover:text-white'}`}
            >
              <ChevronDown size={24} strokeWidth={3} />
            </button>
          </div>

          <button className="flex items-center gap-2.5 px-6 py-4 rounded-[28px] text-foreground/30 dark:text-white/20 hover:text-accent hover:bg-accent/5 transition-all group backdrop-blur-sm border border-transparent hover:border-accent/10">
            <MessageCircle size={20} className="group-hover:rotate-12 transition-transform" />
            <span className="text-[11px] font-black uppercase tracking-widest">Relay</span>
          </button>
        </div>

        <button 
          onClick={() => onShare(post)}
          className="w-16 h-16 flex items-center justify-center rounded-[32px] text-foreground/20 dark:text-white/20 hover:text-white hover:bg-accent transition-all border border-border dark:border-white/[0.08] shadow-2xl bg-muted dark:bg-[#0C0C0E] group relative overflow-hidden"
        >
          <Share2 size={24} className="relative z-10 group-hover:-translate-y-1 transition-transform" />
          <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
        </button>
      </div>
      
      {/* Sonar Glow Layer */}
      <div className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none opacity-0 group-hover:opacity-100 ${userVote === 'up' ? 'bg-[radial-gradient(circle_at_20%_80%,rgba(249,115,22,0.05),transparent_60%)]' : userVote === 'down' ? 'bg-[radial-gradient(circle_at_20%_80%,rgba(59,130,246,0.05),transparent_60%)]' : 'bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.02),transparent_70%)]'}`} />
    </motion.div>
  );
};

export default PostCard;