import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, AlertCircle, Loader2, Globe, Hash, Shield } from 'lucide-react';
import { Category } from '../types';
import { moderateContent } from '../services/geminiService';

interface CreatePostProps {
  city: string;
  onClose: () => void;
  onSubmit: (text: string, category: Category) => void;
}

const categories: Category[] = ['Relationships', 'College', 'Work', 'Secrets', 'Funny', 'General'];

const CreatePost: React.FC<CreatePostProps> = ({ city, onClose, onSubmit }) => {
  const [text, setText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('General');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (text.trim().length < 5) {
      setError('Signal too weak. Minimum 5 characters required.');
      return;
    }
    if (text.length > 300) {
      setError('Transmission overflow. Max 300 characters.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const moderation = await moderateContent(text);
    
    if (!moderation.isSafe) {
      setError(moderation.reason || 'Transmission rejected by protocol. Sensitivity detected.');
      setIsSubmitting(false);
      return;
    }

    onSubmit(text, selectedCategory);
    setIsSubmitting(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/60 dark:bg-black/80 backdrop-blur-3xl p-8 flex flex-col justify-center items-center"
    >
      <motion.div 
        initial={{ y: 40, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.95 }}
        className="w-full max-w-md bg-white dark:bg-[#0A0A0C] border border-black/5 dark:border-white/[0.08] rounded-[48px] p-8 shadow-[0_48px_96px_-24px_rgba(0,0,0,0.4)] dark:shadow-[0_48px_96px_-24px_rgba(0,0,0,0.8)] relative overflow-hidden obsidian-card"
      >
        {/* Header Decor */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        
        <div className="flex justify-between items-center mb-10">
          <div className="flex flex-col">
            <h2 className="text-xl font-black uppercase tracking-tighter text-foreground dark:text-white">New Transmission</h2>
            <div className="flex items-center gap-2 mt-1 opacity-40">
               <Globe size={10} className="text-accent" />
               <span className="mono text-[9px] font-bold uppercase tracking-[0.2em]">Sector: {city}</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-12 h-12 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/[0.05] flex items-center justify-center text-foreground/40 dark:text-white/40 hover:text-accent transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 flex flex-col min-h-[300px]">
          <div className="relative flex-1">
            <textarea
              autoFocus
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError(null);
              }}
              placeholder="Say what you never said..."
              className="w-full bg-transparent text-xl font-medium outline-none resize-none placeholder-foreground/10 dark:placeholder-white/5 flex-1 min-h-[180px] leading-relaxed text-foreground/90 dark:text-white/90"
              maxLength={300}
            />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-foreground/5 dark:bg-white/5" />
          </div>
          
          <div className="flex justify-between items-center py-4">
            <div className={`mono text-[10px] font-bold tracking-widest ${text.length > 280 ? 'text-danger' : 'text-foreground/20 dark:text-white/20'}`}>
              <Hash size={10} className="inline mr-1" /> {text.length}/300
            </div>
            <div className="flex items-center gap-1.5 opacity-30">
               <Shield size={10} className="text-success" />
               <span className="mono text-[8px] font-bold uppercase tracking-widest">Secure Link</span>
            </div>
          </div>

          <div className="mb-10">
            <p className="mono text-[9px] text-foreground/20 dark:text-white/20 uppercase tracking-[0.4em] font-black mb-4 ml-1">Relay Category</p>
            <div className="flex flex-wrap gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all border duration-500 ${
                    selectedCategory === cat 
                    ? 'bg-accent text-white border-accent shadow-[0_8px_20px_rgba(168,85,247,0.3)] scale-105' 
                    : 'bg-black/[0.02] dark:bg-white/[0.02] text-foreground/30 dark:text-white/20 border-black/5 dark:border-white/[0.05] hover:border-accent/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-start gap-3 text-danger bg-danger/5 p-5 rounded-[24px] mb-6 border border-danger/10"
              >
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p className="text-xs font-bold leading-relaxed">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            disabled={isSubmitting || !text.trim()}
            onClick={handleSubmit}
            className={`w-full py-6 rounded-[32px] flex items-center justify-center gap-3 font-black uppercase tracking-[0.3em] text-sm transition-all relative overflow-hidden group ${
              isSubmitting || !text.trim()
              ? 'bg-black/5 dark:bg-white/5 text-foreground/10 dark:text-white/10 cursor-not-allowed'
              : 'bg-foreground dark:bg-white text-background dark:text-black hover:bg-accent hover:text-white shadow-2xl active:scale-95'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span className="mono text-[12px]">Authenticating...</span>
              </>
            ) : (
              <>
                <Zap size={18} className="group-hover:animate-pulse" />
                <span>Authorize & Transmit</span>
              </>
            )}
            
            <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500 -z-10" />
          </button>
        </div>
        
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-accent/5 blur-[80px] pointer-events-none rounded-full" />
      </motion.div>
    </motion.div>
  );
};

export default CreatePost;