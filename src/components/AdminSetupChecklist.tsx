import React from 'react';
import { motion } from 'motion/react';
import { Check, Flag, ChevronRight, User, Pill, Activity, Utensils, BookOpen, Clock, Users } from 'lucide-react';
import { Participant, BrandingConfig } from '../types';

interface AdminSetupChecklistProps {
  participants: Participant[];
  branding: BrandingConfig;
  onNavigate: (view: string) => void;
}

export function AdminSetupChecklist({ participants, branding, onNavigate }: AdminSetupChecklistProps) {
  const checkParticipantProfiles = () => participants.length > 0 && participants.every(p => p.name && p.iddsiLevel && p.dietaryRequirements);
  const checkMedications = () => participants.some(p => p.tasks.some(t => t.type === 'medication'));
  const checkBGLScale = () => participants.some(p => p.bglScale && p.bglScale.length > 0);
  const checkMealPlans = () => participants.some(p => p.mealPlan && Object.keys(p.mealPlan).length > 0);
  const checkCareProtocols = () => participants.some(p => p.protocols && p.protocols.length > 0);
  const checkActivityOptions = () => (branding.features?.activityOptions?.length || 0) > 0;
  const checkStaffRoster = () => true; // Simulated for now or we could pass staff list

  const items = [
    { id: 'profiles', label: 'Participant Profiles', icon: User, completed: checkParticipantProfiles(), view: 'care' },
    { id: 'medications', label: 'Medication Schedules', icon: Pill, completed: checkMedications(), view: 'care' },
    { id: 'bgl', label: 'BGL Sliding Scale', icon: Activity, completed: checkBGLScale(), view: 'care' },
    { id: 'meals', label: 'Meal Plans', icon: Utensils, completed: checkMealPlans(), view: 'care' },
    { id: 'protocols', label: 'Care Protocols', icon: BookOpen, completed: checkCareProtocols(), view: 'care' },
    { id: 'activities', label: 'Hourly Activity Options', icon: Clock, completed: checkActivityOptions(), view: 'admin-panel' },
    { id: 'roster', label: 'Staff Roster', icon: Users, completed: checkStaffRoster(), view: 'roster' },
  ];

  const completedCount = items.filter(i => i.completed).length;
  const progress = (completedCount / items.length) * 100;

  return (
    <div className="bg-navy p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden border border-white/5">
      {/* Background decoration */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-gold/10 blur-[100px] rounded-full" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full" />

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-2xl font-display font-black tracking-tight">Admin System Setup</h3>
            <p className="text-blue-200/50 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Provider Onboarding Checklist</p>
          </div>
          <div className="text-right">
             <p className="text-gold text-2xl font-black font-display">{completedCount}/{items.length}</p>
             <p className="text-[10px] font-bold text-blue-200/40 uppercase tracking-widest">Tasks Complete</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-10">
           <motion.div 
             initial={{ width: 0 }}
             animate={{ width: `${progress}%` }}
             className="h-full bg-gold shadow-sm shadow-gold/50"
           />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onNavigate(item.view)}
              className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 cursor-pointer group transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.completed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                   <item.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-blue-50/80 group-hover:text-white">{item.label}</span>
              </div>
              <div className="flex items-center gap-3">
                 {item.completed ? (
                   <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20">
                      <Check className="w-3 h-3 text-white" />
                   </div>
                 ) : (
                   <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg shadow-red-500/20">
                      <Flag className="w-3 h-3 text-white" />
                   </div>
                 )}
                 <ChevronRight className="w-4 h-4 text-white/10 group-hover:text-gold transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>

        {progress < 100 && (
           <div className="mt-10 p-6 bg-gold text-navy rounded-2xl flex items-center gap-4 border border-white/10 shadow-xl">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                 <Flag className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-xs font-black uppercase tracking-tight">Configuration Required</p>
                 <p className="text-[10px] font-bold opacity-70">Complete all setup items for full shift compliance.</p>
              </div>
           </div>
        )}
      </div>
    </div>
  );
}
