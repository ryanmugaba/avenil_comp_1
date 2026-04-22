import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Pill, 
  Utensils, 
  Heart, 
  Clock,
  MoreHorizontal,
  ChevronDown,
  UserCircle,
  LogOut,
  Settings,
  FileText,
  ClipboardList,
  History,
  BarChart3,
  LogOut as LogOutIcon,
  ShieldCheck,
  Bell
} from 'lucide-react';
import { UserRole, BrandingConfig } from '../types';

interface NavItem {
  id: string;
  label: string;
  icon: any;
  roles?: UserRole[];
}

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'care', label: 'Home', icon: Home },
  { id: 'meds', label: 'Meds', icon: Pill },
  { id: 'meals', label: 'Meals', icon: Utensils },
  { id: 'care-activity', label: 'Care', icon: Heart },
  { id: 'admin-portal', label: 'Admin', icon: Settings, roles: ['Admin', 'Team Leader'] },
];

interface MainLayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: any) => void;
  userProfile: any;
  userRole: UserRole;
  branding: BrandingConfig;
  onLogout: () => void;
  participants: any[];
  selectedParticipantId: string;
  onParticipantChange: (id: string) => void;
  isClockedIn: boolean;
  onClockToggle: () => void;
  shiftSeconds: number;
  onShowAssistant: () => void;
}

export function MainLayout({ 
  children, 
  currentView, 
  onNavigate, 
  userProfile, 
  userRole, 
  branding,
  onLogout,
  participants,
  selectedParticipantId,
  onParticipantChange,
  isClockedIn,
  onClockToggle,
  shiftSeconds,
  onShowAssistant
}: MainLayoutProps) {
  const [isParticipantSheetOpen, setIsParticipantSheetOpen] = useState(false);
  
  const selectedParticipant = participants.find(p => p.id === selectedParticipantId) || participants[0];

  const handleParticipantSelect = (id: string) => {
    onParticipantChange(id);
    setIsParticipantSheetOpen(false);
  };

  // Determine active nav item based on current view
  // Some hidden views might map to a nav item
  const getActiveTab = () => {
    if (['care', 'dashboard', 'history'].includes(currentView)) return 'care';
    if (['meds'].includes(currentView)) return 'meds';
    if (['meals'].includes(currentView)) return 'meals';
    if (['care-activity'].includes(currentView)) return 'care-activity';
    if (['more', 'settings', 'profile', 'documents', 'analytics'].includes(currentView)) return 'more';
    return 'care';
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const activeTab = getActiveTab();

  const visibleNavItems = BOTTOM_NAV_ITEMS.filter(item => 
    !item.roles || item.roles.includes(userRole)
  );

  return (
    <div className="app-container">
      {/* Sticky Top Bar: Participant Selector */}
      <header className="sticky-top-bar h-[80px] flex items-center justify-between">
        <button 
          onClick={() => setIsParticipantSheetOpen(true)}
          className="flex flex-col items-start gap-0.5 text-left flex-1"
        >
          <p className="text-[10px] font-black tracking-[0.2em] uppercase text-white/40">Active Participant</p>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-gold tracking-tighter truncate max-w-[200px]">
              {selectedParticipant?.name || 'Select Participant'}
            </span>
            <ChevronDown className="w-5 h-5 text-gold shrink-0" />
          </div>
        </button>

        <div className="flex items-center gap-2">
          {isClockedIn && (
            <div className="timer-pill flex items-center gap-1.5 order-2">
              <Clock className="w-3 h-3" />
              <span>{formatTime(shiftSeconds)}</span>
            </div>
          )}
          <button 
            onClick={onShowAssistant}
            className="h-10 px-3 bg-gold rounded-xl flex items-center justify-center gap-2 text-navy shadow-lg shadow-gold/20 animate-pulse active:scale-95 transition-all overflow-hidden"
          >
            <span className="text-xl">🐨</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Ai</span>
          </button>
          
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-green-500' : 'bg-red-500'}`} />
            <button 
              onClick={onClockToggle}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                isClockedIn ? 'bg-red-500/20 text-red-500' : 'bg-gold text-navy'
              }`}
            >
              {isClockedIn ? 'OFF SHIFT' : 'ON SHIFT'}
            </button>
          </div>
        </div>
      </header>

      {/* Main View Content */}
      <main className="flex-1 overflow-x-hidden flex flex-col pb-nav bg-app-bg">
        {/* Particle/Gradient Mask Background */}
        <div className="absolute inset-x-0 top-0 h-[300px] -z-10 bg-gradient-to-b from-navy/5 to-transparent opacity-50" />
        
        <div className="w-full px-4 py-6 space-y-6 max-w-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] h-[80px] bg-white border-t border-navy/5 flex items-center justify-around px-2 z-[90] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        {visibleNavItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1.5 transition-all text-center flex-1 px-1 ${
                isActive ? 'text-navy' : 'text-navy/30'
              }`}
            >
              <div className={`relative p-2 rounded-2xl transition-all ${isActive ? 'bg-gold shadow-lg shadow-gold/20 scale-110' : 'bg-transparent'}`}>
                <item.icon className="w-6 h-6" />
                {isActive && (
                  <motion.div 
                    layoutId="nav-dot"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-navy rounded-full"
                  />
                )}
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest transition-opacity ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Participant Selector Bottom Sheet */}
      <AnimatePresence>
        {isParticipantSheetOpen && (
          <div className="bottom-sheet">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsParticipantSheetOpen(false)}
              className="bottom-sheet-overlay"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bottom-sheet-content"
            >
              <div className="w-12 h-1.5 bg-navy/10 rounded-full mx-auto mb-8" />
              <h3 className="text-2xl font-black text-navy tracking-tight mb-6">Select Focus</h3>
              
              <div className="space-y-4">
                {participants.map(p => (
                  <button
                    key={p.id}
                    onClick={() => handleParticipantSelect(p.id)}
                    className={`w-full p-6 rounded-[2rem] flex items-center justify-between transition-all border-2 ${
                      selectedParticipantId === p.id 
                        ? 'bg-navy text-white border-navy shadow-xl shadow-navy/20' 
                        : 'bg-app-bg border-transparent text-navy hover:border-navy/10'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${selectedParticipantId === p.id ? 'bg-gold text-navy' : 'bg-white text-navy'}`}>
                        {p.name.charAt(0)}
                      </div>
                      <div className="text-left">
                        <p className="font-black text-lg leading-tight">{p.name}</p>
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedParticipantId === p.id ? 'text-white/40' : 'text-navy/40'}`}>
                          NDIS ID: #{p.id.toUpperCase()}
                        </p>
                      </div>
                    </div>
                    {selectedParticipantId === p.id && <ShieldCheck className="w-6 h-6 text-gold" />}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => setIsParticipantSheetOpen(false)}
                className="w-full mt-10 py-5 bg-app-bg text-navy/40 font-black uppercase tracking-widest text-[10px] rounded-2xl"
              >
                CLOSE SELECTOR
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
