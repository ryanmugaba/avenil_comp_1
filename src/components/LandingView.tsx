import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  ShieldCheck, 
  Users, 
  ArrowRight,
  Zap,
  Globe,
  Lock,
  Star,
  User,
  Key
} from 'lucide-react';

interface LandingViewProps {
  onLogin: (username?: string, password?: string) => void;
}

export function LandingView({ onLogin }: LandingViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'password') {
      onLogin(username, password);
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-navy text-white overflow-hidden relative">
      <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-gold/10 blur-[150px] rounded-full animate-pulse-slow" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[150px] rounded-full animate-pulse-fast" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <nav className="max-w-7xl mx-auto px-8 h-24 flex justify-between items-center relative z-10 border-b border-white/5">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 gradient-gold rounded-xl flex items-center justify-center font-black text-navy shadow-lg shadow-gold/20 shimmer-gold">A</div>
           <h1 className="text-2xl font-black tracking-tighter text-white">AVENIL</h1>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 pt-24 pb-32 relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-3 glass border border-white/10 px-6 py-2 rounded-full">
               <span className="text-[10px] font-black uppercase tracking-widest text-gold shrink-0">AUTHENTICATION REQUIRED</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black leading-[0.95] tracking-tight font-display">
              Access the <br />
              <span className="text-gold shimmer-gold">Platform.</span>
            </h1>

            <form onSubmit={handleAuth} className="glass p-8 rounded-[2.5rem] border border-white/10 space-y-6 max-w-sm mt-8">
              {error && (
                <div className="bg-red-500/20 text-red-100 border border-red-500/50 p-4 rounded-xl text-xs font-bold text-center">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold/50" />
                  <input 
                    type="text" 
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-gold transition-colors font-bold"
                    placeholder="Enter username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Password</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold/50" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-gold transition-colors font-bold"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full px-10 py-5 gradient-gold text-navy rounded-2xl font-black tracking-widest flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-gold/20 shimmer-gold"
              >
                PROVISION SESSION <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative hidden lg:block"
          >
             {/* Abstract Floating UI Elements */}
             <div className="relative aspect-square">
                {/* Main Glass Shield */}
                <div className="absolute inset-0 glass-dark rounded-[4rem] border border-white/10 shadow-2xl p-12 flex flex-col justify-between overflow-hidden">
                   <div className="flex justify-between items-start">
                      <div className="space-y-2">
                         <div className="w-32 h-4 bg-white/10 rounded-full" />
                         <div className="w-20 h-3 bg-white/5 rounded-full" />
                      </div>
                      <div className="w-12 h-12 bg-gold/20 rounded-2xl flex items-center justify-center border border-gold/40">
                         <Zap className="w-6 h-6 text-gold" />
                      </div>
                   </div>
                   <div className="space-y-4">
                      <div className="w-full h-40 bg-white/5 rounded-3xl border border-white/10 p-6">
                         <div className="flex gap-2">
                             {[1,2,3,4].map(i => <div key={i} className="flex-1 h-2 bg-gold/40 rounded-full" />)}
                         </div>
                         <div className="mt-8 space-y-2">
                             <div className="w-full h-2 bg-white/5 rounded-full" />
                             <div className="w-4/5 h-2 bg-white/5 rounded-full" />
                             <div className="w-2/3 h-2 bg-white/5 rounded-full" />
                         </div>
                      </div>
                      <div className="flex gap-4">
                         <div className="flex-1 h-32 glass rounded-3xl flex flex-col items-center justify-center gap-2">
                             <Globe className="w-8 h-8 text-gold" />
                             <span className="text-[10px] font-black tracking-widest text-white/40">CLOUD</span>
                         </div>
                         <div className="flex-1 h-32 glass rounded-3xl flex flex-col items-center justify-center gap-2">
                             <Lock className="w-8 h-8 text-gold" />
                             <span className="text-[10px] font-black tracking-widest text-white/40">ENCRYPTED</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
