import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  ToggleLeft, 
  ToggleRight, 
  Calculator, 
  Search, 
  Link, 
  Share2, 
  BarChart3,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Plus,
  Trash2,
  GripVertical,
  UserPlus,
  Edit,
  X,
  ClipboardList,
  DollarSign,
  MessageSquare,
  Users,
  ShieldAlert
} from 'lucide-react';

import { BrandingConfig, FeatureSettings, Participant, Task } from '../types';
import { saveBranding } from '../services/db';
import { AdminSetupChecklist } from './AdminSetupChecklist';
import { SCHADSCalculator } from './SCHADSCalculator';

const createId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 11);
};

const DEFAULT_ACTIVITIES = [
  'Active and Engaged in Activity',
  'Resting in Room',
  'Community Access',
  'Meal Time',
  'Personal Care',
  'Sleeping',
  'Watching TV or Leisure',
  'Social Interaction with Housemates',
  'One-on-One Support',
  'Medical Appointment'
];

const FEATURES = [
  { id: 'payCalculator', name: 'SCHADS Pay Calculator', description: 'Calculate correct SCHADS Award pay rates for your staff', icon: Calculator },
  { id: 'providerDirectory', name: 'Provider Directory', description: 'Search and connect with other NDIS providers in your region', icon: Search },
  { id: 'participantMatching', name: 'Participant Matching', description: 'Help support coordinators find the right provider for participants', icon: Link },
  { id: 'multiProviderCollaboration', name: 'Multi-Provider Collaboration', description: 'Share notes and updates between multiple providers supporting the same participant', icon: Share2 },
  { id: 'benchmarkingAnalytics', name: 'Benchmarking Analytics', description: 'Compare your compliance metrics against platform averages', icon: BarChart3 }
];

interface ParticipantModalProps {
  participant?: Participant | null;
  onClose: () => void;
  onSave: (p: Partial<Participant>) => void;
}

function ParticipantModal({ participant, onClose, onSave }: ParticipantModalProps) {
  const [formData, setFormData] = useState<Partial<Participant>>(participant || {
    name: '',
    iddsiLevel: 'Level 7 (Regular)',
    dietaryRequirements: '',
    tasks: [],
    goals: [],
    prnMedications: [],
    protocols: []
  });

  const [newTask, setNewTask] = useState<Partial<Task>>({ name: '', time: '08:00', type: 'custom', status: 'pending' });

  const handleAddTask = () => {
    if (newTask.name) {
      setFormData(prev => ({
        ...prev,
        tasks: [...(prev.tasks || []), { ...newTask, id: createId() } as Task]
      }));
      setNewTask({ name: '', time: '08:00', type: 'custom', status: 'pending' });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-navy/80 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-[3rem] overflow-hidden flex flex-col max-h-[90vh] shadow-2xl"
      >
        <div className="bg-navy p-8 text-white flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-2xl font-display font-black uppercase tracking-tight">
              {participant ? 'Manage Profile' : 'New Participant Registration'}
            </h3>
            <p className="text-blue-200/40 text-[10px] font-black uppercase tracking-widest mt-1">NDIS Compliance Onboarding</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 space-y-8 custom-scrollbar">
          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-navy/30 tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Core Identity Details
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-navy/40 ml-4">Full Legal Name</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-navy transition-all"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-navy/40 ml-4">IDDSI Meal Level</label>
                <select 
                  value={formData.iddsiLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, iddsiLevel: e.target.value as any }))}
                  className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-navy transition-all"
                >
                  <option>Level 3 (Liquidised)</option>
                  <option>Level 4 (Pureed)</option>
                  <option>Level 5 (Minced & Moist)</option>
                  <option>Level 6 (Soft & Bite-sized)</option>
                  <option>Level 7 (Regular)</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-navy/40 ml-4">Dietary Requirements & Allergies</label>
              <textarea 
                value={formData.dietaryRequirements}
                onChange={(e) => setFormData(prev => ({ ...prev, dietaryRequirements: e.target.value }))}
                className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-bold outline-none focus:border-navy transition-all h-20"
                placeholder="e.g. Diabetic diet, Gluten free, No peanuts..."
              />
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-navy/30 tracking-widest flex items-center gap-2">
              <ClipboardList className="w-4 h-4" /> Recurring Shift Tasks
            </h4>
            <div className="p-6 bg-app-bg rounded-[2rem] border border-navy/5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input 
                  type="text"
                  placeholder="Task Name"
                  value={newTask.name}
                  onChange={(e) => setNewTask(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-white border border-navy/5 rounded-xl p-3 text-xs font-bold outline-none"
                />
                <input 
                  type="time"
                  value={newTask.time}
                  onChange={(e) => setNewTask(prev => ({ ...prev, time: e.target.value }))}
                  className="bg-white border border-navy/5 rounded-xl p-3 text-xs font-bold outline-none"
                />
                <button 
                  onClick={handleAddTask}
                  className="bg-navy text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all"
                >
                  Add Task
                </button>
              </div>

              <div className="space-y-2 mt-4">
                {formData.tasks?.map((task, i) => (
                  <div key={i} className="flex items-center justify-between bg-white p-3 rounded-xl border border-navy/5">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-gold bg-navy px-2 py-1 rounded-md">{task.time}</span>
                      <span className="text-xs font-bold text-navy">{task.name}</span>
                    </div>
                    <button 
                      onClick={() => setFormData(prev => ({ ...prev, tasks: prev.tasks?.filter((_, idx) => idx !== i) }))}
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="p-8 border-t border-navy/5 bg-app-bg/50 flex gap-4 shrink-0">
          <button 
            onClick={onClose}
            className="flex-1 bg-white border border-navy/10 text-navy py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-navy hover:text-white transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 bg-navy text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all shadow-xl shadow-navy/20"
          >
            Commit Changes
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function AdminPanelView({ 
  branding, 
  onUpdateBranding,
  participants,
  onNavigate,
  onUpdateParticipant,
  onAddParticipant
}: { 
  branding: BrandingConfig, 
  onUpdateBranding: (newBranding: BrandingConfig) => void,
  participants: Participant[],
  onNavigate: (view: any) => void,
  onUpdateParticipant: (p: Partial<Participant>) => void,
  onAddParticipant: (p: Partial<Participant>) => void
}) {
  const [showModal, setShowModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [showSchads, setShowSchads] = useState(false);
  const [showMarAudit, setShowMarAudit] = useState(false);
  const [showMoneyForm, setShowMoneyForm] = useState(false);
  const [showCommsLog, setShowCommsLog] = useState(false);

  const currentFeatures = branding.features || {
    payCalculator: false,
    providerDirectory: false,
    participantMatching: false,
    multiProviderCollaboration: false,
    benchmarkingAnalytics: false,
    activityOptions: DEFAULT_ACTIVITIES
  };

  const activityOptions = currentFeatures.activityOptions || DEFAULT_ACTIVITIES;

  const handleToggleFeature = async (featureId: keyof FeatureSettings) => {
    const updatedFeatures = {
      ...currentFeatures,
      [featureId]: !currentFeatures[featureId]
    };

    const updatedBranding = {
      ...branding,
      features: updatedFeatures
    };

    onUpdateBranding(updatedBranding);
    await saveBranding(updatedBranding);
  };

  const handleAddActivity = async () => {
    const newActivity = prompt('Enter new activity type:');
    if (newActivity) {
      const updatedFeatures = {
        ...currentFeatures,
        activityOptions: [...activityOptions, newActivity]
      };
      const updatedBranding = { ...branding, features: updatedFeatures };
      onUpdateBranding(updatedBranding);
      await saveBranding(updatedBranding);
    }
  };

  const handleRemoveActivity = async (index: number) => {
    const updatedOptions = activityOptions.filter((_, i) => i !== index);
    const updatedFeatures = {
      ...currentFeatures,
      activityOptions: updatedOptions
    };
    const updatedBranding = { ...branding, features: updatedFeatures };
    onUpdateBranding(updatedBranding);
    await saveBranding(updatedBranding);
  };

  const handleRenameActivity = async (index: number) => {
    const newName = prompt('Rename activity:', activityOptions[index]);
    if (newName) {
      const updatedOptions = [...activityOptions];
      updatedOptions[index] = newName;
      const updatedFeatures = {
        ...currentFeatures,
        activityOptions: updatedOptions
      };
      const updatedBranding = { ...branding, features: updatedFeatures };
      onUpdateBranding(updatedBranding);
      await saveBranding(updatedBranding);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Admin Control Panel</h2>
          <p className="text-navy/40 text-[10px] font-black uppercase tracking-widest mt-1 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-gold" /> System Configuration & Modules
          </p>
        </div>
      </div>

      <AdminSetupChecklist 
        participants={participants} 
        branding={branding} 
        onNavigate={onNavigate} 
      />

      {/* Participant Management Hub */}
      <section className="bg-white rounded-[3rem] border border-navy/5 p-8 shadow-sm overflow-hidden relative">
        <div className="flex items-center justify-between mb-8">
           <div>
              <h3 className="text-xl font-bold font-display text-navy">Participant Management</h3>
              <p className="text-[10px] font-black text-navy/30 uppercase tracking-widest mt-1">Audit-Ready Care Profiles</p>
           </div>
           <button 
             onClick={() => {
               setSelectedParticipant(null);
               setShowModal(true);
             }}
             className="bg-navy text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gold hover:text-navy transition-all flex items-center gap-3 shadow-xl shadow-navy/20 active:scale-95"
           >
              <UserPlus className="w-5 h-5 text-gold" /> Add Participant
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {participants.map(p => (
             <div key={p.id} className="p-6 bg-app-bg border border-navy/5 rounded-[2.5rem] flex items-center justify-between group hover:border-gold transition-all">
                <div className="flex items-center gap-6">
                   <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-navy shadow-sm group-hover:bg-navy group-hover:text-gold transition-all">
                      <ShieldCheck className="w-6 h-6" />
                   </div>
                   <div>
                      <h4 className="text-sm font-bold text-navy">{p.name}</h4>
                      <p className="text-[10px] font-bold text-navy/40 uppercase tracking-widest">{p.iddsiLevel}</p>
                   </div>
                </div>
                <button 
                  onClick={() => {
                    setSelectedParticipant(p);
                    setShowModal(true);
                  }}
                  className="w-10 h-10 bg-white border border-navy/5 rounded-full flex items-center justify-center text-navy/30 hover:text-navy hover:border-gold transition-all"
                >
                   <Edit className="w-4 h-4" />
                </button>
             </div>
           ))}
        </div>
      </section>

      <div className="bg-white rounded-[2.5rem] border border-navy/5 p-8 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Settings className="w-40 h-40" />
        </div>

        <div className="relative z-10">
          <h3 className="text-xs font-black uppercase text-navy/30 mb-8 tracking-widest flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" /> Feature Add-Ons
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {FEATURES.map((feature) => {
              const isEnabled = currentFeatures[feature.id as keyof FeatureSettings];
              return (
                <div 
                  key={feature.id}
                  className={`p-6 rounded-3xl border transition-all flex items-center justify-between group ${
                    isEnabled ? 'bg-gold/5 border-gold shadow-sm' : 'bg-app-bg border-navy/5'
                  }`}
                >
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                      isEnabled ? 'bg-gold text-navy shadow-lg' : 'bg-white text-navy/20'
                    }`}>
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-navy mb-1">{feature.name}</h4>
                      <p className="text-xs text-navy/50 font-medium">{feature.description}</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleToggleFeature(feature.id as keyof FeatureSettings)}
                    className="flex items-center gap-2 outline-none"
                  >
                    <span className={`text-[9px] font-black uppercase tracking-widest ${isEnabled ? 'text-gold' : 'text-navy/20'}`}>
                      {isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                    {isEnabled ? (
                      <ToggleRight className="w-10 h-10 text-gold fill-gold/10" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-navy/10" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {currentFeatures.payCalculator && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden pb-4"
          >
            <SCHADSCalculator />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[2.5rem] border border-navy/5 p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xs font-black uppercase text-navy/30 tracking-widest flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" /> Hourly Activity Log Options
          </h3>
          <button 
            onClick={handleAddActivity}
            className="flex items-center gap-2 bg-navy text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all"
          >
            <Plus className="w-4 h-4" /> Add Option
          </button>
        </div>

        <div className="space-y-2">
          {activityOptions.map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-app-bg rounded-2xl border border-navy/5 group hover:border-gold transition-all">
              <div className="flex items-center gap-4">
                <GripVertical className="w-4 h-4 text-navy/10" />
                <span className="text-sm font-bold text-navy">{activity}</span>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleRenameActivity(index)}
                  className="p-2 text-navy/40 hover:text-navy transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleRemoveActivity(index)}
                  className="p-2 text-navy/40 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit & Logs Shortcut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-navy p-8 rounded-[2.5rem] text-white flex flex-col justify-between group overflow-hidden relative border border-white/5 shadow-2xl">
            <div className="absolute top-0 right-0 p-4 opacity-10 blur-sm group-hover:blur-0 transition-all duration-700">
               <ShieldCheck className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-4">
               <div>
                 <h4 className="text-[10px] font-black text-gold uppercase tracking-widest mb-1">Compliance Hub</h4>
                 <p className="text-xl font-bold mb-4 max-w-[200px] leading-tight">Daily Administration Tasks</p>
               </div>
               
               <div className="flex flex-col gap-2">
                 <button 
                  onClick={() => setShowMarAudit(true)}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-gold hover:text-navy px-4 py-3 rounded-xl transition-all border border-white/10"
                 >
                    MAR Audit & Reconciliation <ChevronRight className="w-3 h-3" />
                 </button>
                 <button 
                  onClick={() => setShowMoneyForm(true)}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-gold hover:text-navy px-4 py-3 rounded-xl transition-all border border-white/10"
                 >
                    Reconcile Participant Money <DollarSign className="w-3 h-3" />
                 </button>
                 <button 
                  onClick={() => setShowCommsLog(true)}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-gold hover:text-navy px-4 py-3 rounded-xl transition-all border border-white/10"
                 >
                    Family Communications <MessageSquare className="w-3 h-3" />
                 </button>
               </div>
            </div>
         </div>

         <div className="bg-gold p-8 rounded-[2.5rem] text-navy flex flex-col justify-between group overflow-hidden relative border border-navy/5 shadow-xl">
            <div className="relative z-10 space-y-4">
               <div>
                 <h4 className="text-[10px] font-black text-navy/30 uppercase tracking-widest mb-1">Operations Team</h4>
                 <p className="text-xl font-bold mb-4 max-w-[200px] leading-tight">Staff & Roster Management</p>
               </div>
               <div className="flex flex-col gap-2">
                 <button 
                  onClick={() => onNavigate('roster')}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-navy/10 hover:bg-navy hover:text-white px-4 py-3 rounded-xl transition-all border border-navy/10"
                 >
                    Shift Allocation <ChevronRight className="w-3 h-3" />
                 </button>
                 <button 
                  onClick={() => onNavigate('staff')}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-navy/10 hover:bg-navy hover:text-white px-4 py-3 rounded-xl transition-all border border-navy/10"
                 >
                    User Directory <Users className="w-3 h-3" />
                 </button>
                 <button 
                  onClick={() => alert('Incident Dashboard loading...')}
                  className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest bg-navy/10 hover:bg-red-500 hover:text-white px-4 py-3 rounded-xl transition-all border border-navy/10"
                 >
                    Incident Review <ShieldAlert className="w-3 h-3" />
                 </button>
               </div>
            </div>
         </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <ParticipantModal 
            participant={selectedParticipant}
            onClose={() => setShowModal(false)}
            onSave={(p) => {
              if (selectedParticipant) {
                onUpdateParticipant(p);
              } else {
                onAddParticipant(p);
              }
              setShowModal(false);
            }}
          />
        )}

        {showMarAudit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white max-w-xl w-full rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-navy uppercase tracking-tight">MAR Audit Tool</h3>
                <button onClick={() => setShowMarAudit(false)} className="p-2 bg-navy/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 bg-red-50 text-red-800 rounded-2xl mb-4 text-xs font-bold border border-red-100">
                ⚠️ 2 Medication Misses Detected in last 48 hours for participant "Todd Harris".
              </div>
              <button onClick={() => setShowMarAudit(false)} className="w-full py-4 bg-navy text-white rounded-xl text-xs font-black uppercase tracking-widest mt-4">Acknowledge & Sign Audit</button>
            </motion.div>
          </div>
        )}

        {showMoneyForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white max-w-xl w-full rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-navy uppercase tracking-tight">Financial Reconciliation</h3>
                <button onClick={() => setShowMoneyForm(false)} className="p-2 bg-navy/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Participant Name" className="w-full p-4 bg-navy/5 rounded-xl text-sm" />
                <input type="number" placeholder="Petty Cash Start Amount ($)" className="w-full p-4 bg-navy/5 rounded-xl text-sm" />
                <input type="number" placeholder="Petty Cash End Amount ($)" className="w-full p-4 bg-navy/5 rounded-xl text-sm" />
                <textarea placeholder="Receipt Details / Notes" className="w-full p-4 bg-navy/5 rounded-xl text-sm h-32"></textarea>
              </div>
              <button onClick={() => setShowMoneyForm(false)} className="w-full py-4 bg-gold text-navy rounded-xl text-xs font-black uppercase tracking-widest mt-6">Submit Report</button>
            </motion.div>
          </div>
        )}

        {showCommsLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/80 backdrop-blur-md">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white max-w-xl w-full rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-navy uppercase tracking-tight">Family Communication Log</h3>
                <button onClick={() => setShowCommsLog(false)} className="p-2 bg-navy/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                 <select className="w-full p-4 bg-navy/5 rounded-xl text-sm">
                   <option>Select Participant...</option>
                   {participants.map(p => <option key={p.id}>{p.name}</option>)}
                 </select>
                 <select className="w-full p-4 bg-navy/5 rounded-xl text-sm">
                   <option>Channel (Phone, Email, In-Person)</option>
                   <option>Phone</option>
                   <option>Email</option>
                   <option>In-Person</option>
                 </select>
                 <textarea placeholder="Notes on discussion..." className="w-full p-4 bg-navy/5 rounded-xl text-sm h-32"></textarea>
              </div>
              <button onClick={() => setShowCommsLog(false)} className="w-full py-4 bg-navy text-white rounded-xl text-xs font-black uppercase tracking-widest mt-6">Log Communication</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
