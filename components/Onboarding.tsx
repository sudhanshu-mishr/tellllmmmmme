
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, User, Globe, MapPin, Search } from 'lucide-react';
import { HeroGeometric } from './ui/shape-landing-hero';
import { TextScramble } from './ui/text-scramble';

interface OnboardingProps {
  onComplete: (username: string, city: string) => void;
}

const INDIAN_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 
  'Ahmedabad', 'Chennai', 'Kolkata', 'Pune',
  'Jaipur', 'Lucknow', 'Indore', 'Chandigarh'
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [searchCity, setSearchCity] = useState('');

  const handleNext = () => {
    if (step === 1 && username.trim().length >= 3) {
      setStep(2);
    }
  };

  const filteredCities = INDIAN_CITIES.filter(c => 
    c.toLowerCase().includes(searchCity.toLowerCase())
  );

  return (
    <HeroGeometric 
      badge="Join the Secret Network" 
      title1="Your Identity." 
      title2="Your City."
    >
      <div className="z-10 w-full max-w-md mx-auto px-4">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass rounded-[32px] p-8 w-full shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <User size={20} className="text-accent" />
                Pick a Ghost Name
              </h3>
              <p className="text-white/40 text-sm mb-6">Choose an anonymous handle. This is how others will see you.</p>
              
              <div className="relative mb-6">
                <input 
                  type="text"
                  placeholder="e.g. ShadowHunter"
                  className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 px-6 text-lg text-white focus:outline-none focus:border-accent transition-all placeholder-white/10"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={15}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white/20 uppercase">
                  {username.length}/15
                </div>
              </div>

              <button 
                onClick={handleNext}
                disabled={username.trim().length < 3}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-lg transition-all ${
                  username.trim().length >= 3
                  ? 'bg-white text-black glow-blue' 
                  : 'bg-white/5 text-white/20'
                }`}
              >
                <span>Continue</span>
                <ArrowRight size={20} />
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass rounded-[32px] p-8 w-full shadow-2xl flex flex-col max-h-[500px]"
            >
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Globe size={20} className="text-electric" />
                Select Server
              </h3>
              <p className="text-white/40 text-sm mb-6">Which Indian city's secrets do you want to explore?</p>

              <div className="relative mb-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input 
                  type="text"
                  placeholder="Search cities..."
                  className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-electric transition-all"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 overflow-y-auto no-scrollbar pr-1 mb-6">
                {filteredCities.map(c => (
                  <button 
                    key={c}
                    onClick={() => setCity(c)}
                    className={`py-3 px-4 rounded-xl border text-sm font-bold transition-all flex items-center gap-2 ${
                      city === c 
                      ? 'bg-white text-black border-white' 
                      : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'
                    }`}
                  >
                    <MapPin size={14} opacity={city === c ? 1 : 0.4} />
                    {c}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => onComplete(username, city)}
                disabled={!city}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-lg transition-all ${
                  city 
                  ? 'bg-white text-black glow-blue' 
                  : 'bg-white/5 text-white/20'
                }`}
              >
                <span>Enter Room</span>
                <ArrowRight size={20} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </HeroGeometric>
  );
};

export default Onboarding;
