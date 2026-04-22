import React from 'react';
import { motion } from 'motion/react';
import { 
  Bell, 
  Moon, 
  Sun, 
  Languages, 
  Shield, 
  Smartphone,
  Check,
  ChevronRight,
  HelpCircle,
  LogOut
} from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
  onSignOut: () => void;
}

export function SettingsView({ settings, onUpdate, onSignOut }: SettingsViewProps) {
  const toggleNotification = (key: keyof AppSettings['notifications']) => {
    onUpdate({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key]
      }
    });
  };

  const setLanguage = (lang: string) => {
    onUpdate({ ...settings, language: lang });
  };

  const setTheme = (theme: 'light' | 'dark') => {
    onUpdate({ ...settings, theme });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-4xl font-display font-black text-navy uppercase tracking-tight">System Preferences</h1>
        <p className="text-navy/40 text-sm mt-2 font-medium tracking-wide">Customise your experience and security protocols.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-2">
           <p className="text-[10px] font-black uppercase text-navy/30 tracking-[0.2em] px-4">Configurations</p>
           <div className="space-y-1">
              {['Appearance', 'Notifications', 'Language', 'Security', 'About'].map((item) => (
                <button 
                  key={item}
                  className={`w-full text-left px-5 py-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-between group ${
                    item === 'Appearance' ? 'bg-navy text-white shadow-xl shadow-navy/20' : 'text-navy/60 hover:bg-white'
                  }`}
                >
                  {item}
                  <ChevronRight className={`w-4 h-4 transition-transform ${item === 'Appearance' ? 'text-gold' : 'text-navy/20 group-hover:translate-x-1'}`} />
                </button>
              ))}
           </div>
           
           <div className="pt-10">
              <button 
                onClick={onSignOut}
                className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-red-50 text-red-600 font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all border border-red-100"
              >
                Sign Out Session
                <LogOut className="w-4 h-4" />
              </button>
           </div>
        </div>

        <div className="md:col-span-2 space-y-8">
           {/* Appearance Section */}
           <motion.div 
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             className="premium-card p-8"
           >
              <h3 className="text-xs font-black uppercase text-navy/40 tracking-widest mb-8 flex items-center gap-2">
                 <Smartphone className="w-4 h-4" /> Interface Appearance
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                 {[
                   { id: 'light', label: 'Light Mode', icon: Sun, color: 'text-amber-500' },
                   { id: 'dark', label: 'Dark Mode', icon: Moon, color: 'text-indigo-400' }
                 ].map((t) => (
                   <button 
                     key={t.id}
                     onClick={() => setTheme(t.id as any)}
                     className={`p-10 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 relative overflow-hidden ${
                       settings.theme === t.id ? 'border-gold bg-gold/5' : 'border-navy/5 bg-app-bg hover:border-navy/10'
                     }`}
                   >
                     <t.icon className={`w-10 h-10 ${t.color}`} />
                     <span className={`text-sm font-bold ${settings.theme === t.id ? 'text-navy' : 'text-navy/40'}`}>{t.label}</span>
                     {settings.theme === t.id && (
                       <div className="absolute top-4 right-4 w-6 h-6 bg-gold rounded-full flex items-center justify-center text-navy shadow-lg">
                          <Check className="w-4 h-4 text-white stroke-[4px]" />
                       </div>
                     )}
                   </button>
                 ))}
              </div>
           </motion.div>

           {/* Notifications Section */}
           <motion.div 
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.1 }}
             className="premium-card p-8"
           >
              <h3 className="text-xs font-black uppercase text-navy/40 tracking-widest mb-8 flex items-center gap-2">
                 <Bell className="w-4 h-4" /> Intelligent Alerts
              </h3>
              
              <div className="space-y-4">
                 {[
                   { key: 'medicationReminders', label: 'Medication Prompts', desc: 'Alerts for scheduled and PRN requirements.' },
                   { key: 'bglPrompts', label: 'Health Vitals Monitoring', desc: 'Prompts for BGL checks based on participant scale.' },
                   { key: 'shiftReminders', label: 'Clock-In/Out Warnings', desc: 'Verification reminders 15m before shift timings.' },
                   { key: 'incidentAlerts', label: 'Critical Incident Sync', desc: 'Real-time notifications for reported incidents.' }
                 ].map((n) => (
                   <div key={n.key} className="flex items-center justify-between p-4 bg-app-bg rounded-2xl border border-navy/5">
                      <div>
                         <p className="text-sm font-bold text-navy">{n.label}</p>
                         <p className="text-[10px] text-navy/40 font-medium">{n.desc}</p>
                      </div>
                      <button 
                        onClick={() => toggleNotification(n.key as any)}
                        className={`w-12 h-6 rounded-full relative transition-all duration-300 ${
                          settings.notifications[n.key as keyof AppSettings['notifications']] ? 'bg-navy' : 'bg-gray-300'
                        }`}
                      >
                         <motion.div 
                           animate={{ x: settings.notifications[n.key as keyof AppSettings['notifications']] ? 24 : 4 }}
                           className={`absolute top-1 w-4 h-4 rounded-full shadow-md bg-white`}
                         />
                      </button>
                   </div>
                 ))}
              </div>
           </motion.div>

           {/* Language Section */}
           <motion.div 
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.2 }}
             className="premium-card p-8"
           >
              <h3 className="text-xs font-black uppercase text-navy/40 tracking-widest mb-8 flex items-center gap-2">
                 <Languages className="w-4 h-4" /> Global Localisation
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {[
                   { id: 'en', label: 'English', flag: '🇦🇺' },
                   { id: 'es', label: 'Español', flag: '🇪🇸' },
                   { id: 'fr', label: 'Français', flag: '🇫🇷' },
                   { id: 'zh', label: '中文', flag: '🇨🇳' }
                 ].map((l) => (
                   <button 
                     key={l.id}
                     onClick={() => setLanguage(l.id)}
                     className={`p-4 py-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                       settings.language === l.id ? 'border-gold bg-gold/5' : 'border-navy/5 bg-app-bg hover:border-navy/10'
                     }`}
                   >
                      <span className="text-2xl">{l.flag}</span>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${settings.language === l.id ? 'text-navy' : 'text-navy/20'}`}>
                         {l.label}
                      </span>
                   </button>
                 ))}
              </div>
           </motion.div>
        </div>
      </div>
    </div>
  );
}
