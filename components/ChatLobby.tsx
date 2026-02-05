import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Users, Activity, ShieldCheck, Radio } from 'lucide-react';
import { ChatMessage, UserState } from '../types';

interface ChatLobbyProps {
  user: UserState;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const ChatLobby: React.FC<ChatLobbyProps> = ({ user, messages, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const cityMessages = messages.filter(m => m.city === user.city);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [cityMessages]);

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-background dark:bg-background-dark">
      <div className="px-8 py-6 border-b border-border dark:border-white/[0.06] bg-background/80 dark:bg-background-dark/80 flex items-center justify-between backdrop-blur-3xl sticky top-0 z-20">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-[22px] bg-accent/10 flex items-center justify-center text-accent border border-accent/20 shadow-inner group">
            <Radio size={26} strokeWidth={2.5} className="group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <h3 className="font-black text-xl text-foreground dark:text-white tracking-tighter leading-none uppercase">{user.city} Relay</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <motion.div 
                animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_12px_rgba(16,185,129,0.8)]"
              />
              <p className="mono text-[9px] text-foreground/40 dark:text-white/30 uppercase tracking-[0.3em] font-black">Secure Uplink: Est.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
            <span className="mono text-[10px] font-black text-accent uppercase">{cityMessages.length} Messages</span>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-10 space-y-8 no-scrollbar"
      >
        <div className="text-center py-10">
          <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-muted dark:bg-white/[0.03] border border-border dark:border-white/[0.06] text-[10px] font-black text-foreground/30 dark:text-white/20 uppercase tracking-[0.4em] backdrop-blur-md">
            <ShieldCheck size={12} className="text-accent" /> E2E Encryption Active
          </div>
        </div>
        
        {cityMessages.map((msg) => {
          const isMe = msg.senderId === user.userId;
          return (
            <motion.div 
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              {!isMe && (
                <div className="flex items-center gap-2 mb-2 ml-3">
                   <div className="w-4 h-[1px] bg-accent/30" />
                   <span className="mono text-[10px] font-black text-accent uppercase tracking-widest">u/{msg.sender}</span>
                </div>
              )}
              <div 
                className={`max-w-[85%] px-6 py-4.5 rounded-[28px] text-[15px] leading-relaxed shadow-xl transition-all duration-500 obsidian-card ${
                  isMe 
                  ? 'bg-accent text-white rounded-tr-none shadow-accent/20' 
                  : 'bg-card dark:bg-white/[0.04] text-foreground dark:text-white/95 rounded-tl-none border border-border dark:border-white/[0.08] backdrop-blur-xl'
                }`}
              >
                {msg.text}
              </div>
              <span className="mono text-[8px] text-foreground/20 dark:text-white/20 mt-3 mx-4 font-black uppercase tracking-tighter">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </motion.div>
          );
        })}
      </div>

      <div className="p-8 border-t border-border dark:border-white/[0.06] bg-background/95 dark:bg-[#08080A]/95 backdrop-blur-3xl">
        <div className="relative flex items-center gap-4">
          <input 
            type="text"
            placeholder="Transmit encrypted message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-muted dark:bg-white/[0.03] border border-border dark:border-white/[0.1] rounded-[32px] py-6 px-10 text-[15px] outline-none focus:border-accent focus:ring-4 focus:ring-accent/5 transition-all text-foreground dark:text-white placeholder-foreground/20 dark:placeholder-white/20 shadow-inner obsidian-card"
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-2xl ${
              inputText.trim() ? 'bg-accent text-white hover:scale-110 active:scale-90' : 'bg-muted dark:bg-white/[0.05] text-foreground/10 dark:text-white/10'
            }`}
          >
            <Send size={24} strokeWidth={2.5} className={inputText.trim() ? 'translate-x-0.5 -translate-y-0.5' : ''} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatLobby;