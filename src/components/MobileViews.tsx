import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Pill, 
  Coffee, 
  Trash2, 
  Plus, 
  Activity, 
  ChevronRight, 
  Camera,
  History,
  FileText,
  UserCircle,
  Settings,
  LogOut as LogOutIcon,
  Sparkles,
  Search,
  ArrowRight,
  Clock,
  Stethoscope,
  GlassWater,
  Droplets,
  ArrowRightLeft,
  Bath,
  ShieldAlert,
  ShieldCheck,
  ClipboardList,
  Bell,
  Heart,
  Languages,
  Users,
  MoreHorizontal
} from 'lucide-react';
import { 
  Task, 
  Medication, 
  ContinenceLog, 
  TransferLog, 
  BehaviourLog, 
  Participant,
  UserRole 
} from '../types';
import { BottomSheetSelector } from './BottomSheetSelector';

/* -------------------------------------------------------------------------- */
/* HOME: SHIFT TIMELINE (Aka "Shift Trail")                                   */
/* -------------------------------------------------------------------------- */
export function HomeShiftView({ 
  tasks, 
  toggleTaskStatus,
  onShowIDDSIScanner,
  participant
}: { 
  tasks: Task[], 
  toggleTaskStatus: (id: string) => void,
  onShowIDDSIScanner: () => void,
  participant: Participant
}) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-navy tracking-tight">Shift Trail</h2>
          <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Live Protocol Execution</p>
        </div>
        <button 
          onClick={onShowIDDSIScanner}
          className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center text-navy shadow-lg shadow-gold/20 active:scale-95 transition-all"
        >
          <Camera className="w-6 h-6" />
        </button>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-4 bottom-4 w-px bg-gradient-to-b from-gold/40 via-gold/10 to-transparent" />
        <div className="space-y-4">
          {tasks.map((task, index) => (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => toggleTaskStatus(task.id)}
              className={`flex gap-4 group cursor-pointer active:scale-[0.98] transition-all ${task.status === 'completed' ? 'opacity-50' : 'opacity-100'}`}
            >
              <div className={`mt-4 w-12 h-12 rounded-[1.2rem] border-4 border-white shadow-xl shrink-0 z-20 flex items-center justify-center transition-all ${
                task.status === 'completed' ? 'bg-green-500' : 'bg-gold'
              }`}>
                {task.status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <span className="text-[10px] font-black text-navy">{task.time}</span>
                )}
              </div>
              
              <div className={`flex-1 p-6 rounded-[2rem] border-2 transition-all ${
                task.status === 'completed' 
                  ? 'bg-navy/[0.02] border-navy/5' 
                  : 'bg-white border-navy/5 shadow-xl shadow-navy/5'
              }`}>
                <div className="flex justify-between items-start mb-2">
                   <div className="flex flex-col">
                    <span className={`text-[9px] font-black uppercase tracking-widest mb-1 ${task.status === 'completed' ? 'text-navy/20' : 'text-gold'}`}>
                      Protocol ID: #{task.id.toUpperCase()}
                    </span>
                    <h4 className={`text-lg font-black tracking-tight ${task.status === 'completed' ? 'text-navy/30 line-through' : 'text-navy'}`}>
                      {task.name}
                    </h4>
                   </div>
                </div>
                <p className={`text-sm font-bold leading-relaxed ${task.status === 'completed' ? 'text-navy/20' : 'text-navy/50'}`}>
                  {task.type === 'medication' ? 'Requires clinical verification' : 
                   task.type === 'meal' ? `Verify IDDSI Level ${participant.iddsiLevel.split(' ')[1]}` :
                   'Care engagement protocol.'}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MEDS: MEDICATION AND BGL                                                    */
/* -------------------------------------------------------------------------- */
export function MedicalView({
  onShowPRNModal,
  prnLogs,
  onCompleteBGL,
  bglTasks
}: {
  onShowPRNModal: () => void,
  prnLogs: any[],
  onCompleteBGL: (reading: number, dose: string) => void,
  bglTasks: Task[]
}) {
  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Clinical Monitoring</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Medication & Biological Checks</p>
      </header>

      <div className="space-y-6">
        <button 
          onClick={onShowPRNModal}
          className="w-full h-24 bg-gold rounded-[2rem] flex items-center justify-between px-10 shadow-2xl shadow-gold/20 active:scale-95 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-navy/10 rounded-2xl flex items-center justify-center">
              <Pill className="w-8 h-8 text-navy" />
            </div>
            <div className="text-left">
              <span className="text-xl font-black text-navy block leading-none mb-1">PRO-RE-NATA</span>
              <span className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Administer PRN Medication</span>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-navy/30" />
        </button>

        <section className="space-y-6">
          <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Biological Checkpoint</h3>
          {bglTasks.length > 0 ? bglTasks.map(task => (
            <div key={task.id} className="bg-white p-8 rounded-[2rem] border-2 border-navy/5 shadow-xl shadow-navy/5">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                   <Activity className="w-8 h-8 text-red-500" />
                </div>
                <div>
                   <h4 className="text-xl font-black text-navy">{task.name}</h4>
                   <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest">Required at {task.time}</p>
                </div>
              </div>
              <button 
                onClick={() => onCompleteBGL(0, '')} /* Logic handled in App but triggering here */
                className="w-full py-5 bg-navy text-white rounded-2xl font-black text-xs tracking-widest shadow-xl shadow-navy/20 active:scale-95"
              >
                EXECUTE SCAN
              </button>
            </div>
          )) : (
            <div className="bg-navy/5 p-10 rounded-[2rem] text-center border-2 border-dashed border-navy/10">
              <Activity className="w-12 h-12 text-navy/10 mx-auto mb-4" />
              <p className="text-[10px] font-black text-navy/20 uppercase tracking-widest">No pending biological checks</p>
            </div>
          )}
        </section>
        
        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Recent Administration Log</h3>
          <div className="space-y-3">
            {prnLogs.slice(0, 3).map(log => (
              <div key={log.id} className="bg-white p-6 rounded-3xl border border-navy/5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-black text-navy">{log.medicationName}</p>
                  <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">{log.timestamp} • {log.reason}</p>
                </div>
                <div className="p-2 bg-gold/10 rounded-xl">
                  <Pill className="w-4 h-4 text-gold" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MEALS: MEAL LOGGING AND IDDSI                                              */
/* -------------------------------------------------------------------------- */
export function NutritionView({
  onShowIDDSIScanner,
  mealTasks,
  fluidTotal,
  setFluidTotal,
  participant,
  onAddFluid
}: {
  onShowIDDSIScanner: () => void,
  mealTasks: Task[],
  fluidTotal: number,
  setFluidTotal: React.Dispatch<React.SetStateAction<number>>,
  participant: Participant,
  onAddFluid?: (amount: number, type: string) => void
}) {
  const [fluidType, setFluidType] = useState('Water');
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const fluidTypes = ['Water', 'Cordial', 'Juice', 'Tea/Coffee', 'Milk', 'Supplement'];

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Nutrition & Hydration</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">IDDSI Compliance & Fluid Balance</p>
      </header>

      <div className="space-y-8">
        <section className="p-8 bg-blue-500/10 rounded-[3rem] border border-blue-500/20 text-center">
          <div className="flex flex-col items-center gap-2 mb-6">
            <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Liquid Intake</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowTypeSelector(true)}
                className="px-4 py-2 bg-blue-500/20 rounded-full text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2"
              >
                 {fluidType} <ChevronRight className="w-3 h-3" />
              </button>
              <button 
                onClick={() => {
                  const custom = prompt("Enter liquid type:");
                  if (custom) {
                    onAddFluid?.(250, custom);
                  }
                }}
                className="p-2 bg-blue-500/10 rounded-full text-blue-500"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <p className="text-6xl font-black text-navy tracking-tighter mb-4">{fluidTotal}<span className="text-xl opacity-20 ml-2">mL</span></p>
          
          <div className="flex justify-center gap-4">
            {[100, 250, 500].map(amount => (
              <button 
                key={amount}
                onClick={() => {
                  if (onAddFluid) {
                    onAddFluid(amount, fluidType);
                  } else {
                    setFluidTotal(prev => prev + amount);
                  }
                }}
                className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-navy font-black text-xs shadow-xl active:scale-95 transition-all"
              >
                +{amount}
              </button>
            ))}
            <button 
              onClick={() => setFluidTotal(0)}
              className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 flex-shrink-0"
            >
              <Trash2 className="w-6 h-6" />
            </button>
          </div>
        </section>

        <BottomSheetSelector 
          isOpen={showTypeSelector}
          onClose={() => setShowTypeSelector(false)}
          title="Select Fluid Type"
          options={fluidTypes}
          selectedOption={fluidType}
          onSelect={(t) => setFluidType(t)}
        />

        <section className="space-y-6">
          <div className="flex justify-between items-center ml-4">
            <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Dietary Protocols</h3>
            <span className="bg-gold text-navy text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest">LEVEL {participant.iddsiLevel.charAt(0)} REQUIRED</span>
          </div>
          
          <button 
            onClick={onShowIDDSIScanner}
            className="w-full py-8 bg-navy text-white rounded-[2.5rem] flex flex-col items-center justify-center gap-4 shadow-2xl shadow-navy/20 active:scale-95 transition-all border-4 border-white/5"
          >
            <Camera className="w-10 h-10 text-gold" />
            <div className="text-center">
              <span className="text-sm font-black uppercase tracking-[0.2em] block mb-1">Commence IDDSI Scan</span>
              <span className="text-[8px] text-white/40 uppercase tracking-widest">Verify food texture compliance</span>
            </div>
          </button>

          <div className="space-y-4">
            {mealTasks.map(task => (
              <div key={task.id} className="bg-white p-6 rounded-[2rem] border-2 border-navy/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center">
                     <Coffee className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-navy">{task.name}</h4>
                    <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest">{task.time} Protocol</p>
                  </div>
                </div>
                <div className={`p-3 rounded-2xl ${task.status === 'completed' ? 'bg-green-500 text-white' : 'bg-navy/5 text-navy/20'}`}>
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CARE: PERSONAL CARE, CONTINENCE, TRANSFERS, BEHAVIOUR                       */
/* -------------------------------------------------------------------------- */
export function CareActivityView({
  onShowContinenceModal,
  onShowTransferModal,
  onShowBehaviourModal,
  onShowIncidentWizard,
  onLogCommunityAccess,
  continenceLogs,
  transferLogs,
  behaviourLogs
}: {
  onShowContinenceModal: () => void,
  onShowTransferModal: () => void,
  onShowBehaviourModal: () => void,
  onShowIncidentWizard: () => void,
  onLogCommunityAccess?: () => void,
  continenceLogs: any[],
  transferLogs: any[],
  behaviourLogs: any[]
}) {
  const actions = [
    { label: 'Bathroom', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-500/10', action: onShowContinenceModal },
    { label: 'Transfers', icon: ArrowRightLeft, color: 'text-purple-500', bg: 'bg-purple-500/10', action: onShowTransferModal },
    { label: 'Behaviour', icon: ShieldAlert, color: 'text-orange-500', bg: 'bg-orange-500/10', action: onShowBehaviourModal },
    { label: 'Sleep Chart', icon: ClipboardList, color: 'text-indigo-500', bg: 'bg-indigo-500/10', action: () => alert('Sleep Chart form loading...') },
    { label: 'Community', icon: Users, color: 'text-green-500', bg: 'bg-green-500/10', action: onLogCommunityAccess || (() => {}) },
    { label: 'Incident', icon: ClipboardList, color: 'text-red-500', bg: 'bg-red-500/10', action: onShowIncidentWizard },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Care Engagement</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Interventions & Daily Living</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        {actions.map((act) => (
          <button 
            key={act.label}
            onClick={act.action}
            className="p-8 bg-white rounded-[2.5rem] border-2 border-navy/5 shadow-xl shadow-navy/5 flex flex-col items-center gap-4 active:scale-95 transition-all text-center"
          >
            <div className={`p-4 ${act.bg} rounded-3xl`}>
               <act.icon className={`w-8 h-8 ${act.color}`} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-navy">{act.label}</span>
          </button>
        ))}
      </div>

      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Activity Stream</h3>
        <div className="space-y-4">
          {[...continenceLogs, ...transferLogs, ...behaviourLogs]
            .sort((a,b) => b.time?.localeCompare(a.time))
            .slice(0, 5)
            .map((log, i) => (
              <div key={i} className="bg-white p-6 rounded-[2rem] border-2 border-navy/5 flex items-center justify-between">
                <div className="flex items-center gap-4 text-left">
                  <div className="w-10 h-10 bg-navy/5 rounded-xl flex items-center justify-center">
                    {log.type === 'Urine' || log.type === 'Bowel Movement' ? <Droplets className="w-5 h-5 text-blue-500" /> :
                     log.antecedent ? <ShieldAlert className="w-5 h-5 text-orange-500" /> :
                     <ArrowRightLeft className="w-5 h-5 text-purple-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-black text-navy truncate max-w-[200px]">{log.type || log.method || 'Observation'}</p>
                    <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-0.5">{log.time}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-navy/20" />
              </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MORE: HANDOVER, DOCUMENTS, PROFILE, SETTINGS, ETC.                         */
/* -------------------------------------------------------------------------- */
export function MoreMenuView({
  onNavigate,
  onLogout,
  userProfile,
  userRole,
  isClockedIn,
  onClockToggle,
  onShowAssistant,
  onUpdateProfilePhoto
}: {
  onNavigate: (view: string) => void,
  onLogout: () => void,
  userProfile: any,
  userRole: UserRole,
  isClockedIn: boolean,
  onClockToggle: () => void,
  onShowAssistant: () => void,
  onUpdateProfilePhoto?: (photo: string) => void
}) {
  const menuItems = [
    { label: 'Ai Assistant', icon: Sparkles, view: 'assistant', roles: ['Support Worker', 'Team Leader', 'Admin'], action: onShowAssistant },
    { label: 'Operational History', icon: History, view: 'history', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Library & SOPs', icon: FileText, view: 'documents', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Intelligent Alerts', icon: Bell, view: 'notifications', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Personnel Profile', icon: UserCircle, view: 'profile', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Security & Access', icon: ShieldCheck, view: 'security', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Languages', icon: Languages, view: 'languages', roles: ['Support Worker', 'Team Leader', 'Admin'] },
    { label: 'Governance Controls', icon: Settings, view: 'settings', roles: ['Admin', 'Team Leader'] },
    { label: 'About Avenil', icon: Heart, view: 'about', roles: ['Support Worker', 'Team Leader', 'Admin'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="space-y-10">
      <header className="flex flex-col items-center text-center space-y-6 pt-4">
        <div className="relative">
          <div className="w-32 h-32 rounded-[3rem] bg-navy p-1 shadow-2xl shadow-navy/20 overflow-hidden border-4 border-white ripple">
             <img 
               src={userProfile?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.fullName || 'User')}&background=1a2b4b&color=fff`} 
               className="w-full h-full object-cover rounded-[2.5rem]" 
             />
          </div>
          <button 
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = 'image/*';
              input.onchange = (e: any) => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const base64 = reader.result as string;
                    if (onUpdateProfilePhoto) onUpdateProfilePhoto(base64);
                  };
                  reader.readAsDataURL(file);
                }
              };
              input.click();
            }}
            className="absolute -top-2 -right-2 w-10 h-10 bg-gold rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all text-navy"
          >
            <Camera className="w-5 h-5" />
          </button>
          <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl border-4 border-white flex items-center justify-center shadow-lg ${isClockedIn ? 'bg-green-500' : 'bg-red-500'}`}>
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          </div>
        </div>
        
        <div>
          <h2 className="text-3xl font-black text-navy tracking-tight">{userProfile?.fullName || 'Authorising...'}</h2>
          <span className="inline-block px-4 py-1.5 bg-gold text-navy text-[10px] font-black uppercase tracking-widest rounded-full mt-2">
            {userRole}
          </span>
        </div>
      </header>

      <div className="space-y-4">
        <button 
          onClick={onClockToggle}
          className={`w-full py-6 rounded-[2rem] font-black text-xs tracking-widest transition-all shadow-xl flex items-center justify-center gap-4 ${
            isClockedIn ? 'bg-red-500 text-white shadow-red-500/20' : 'bg-gold text-navy shadow-gold/20'
          }`}
        >
          {isClockedIn ? (
            <><LogOutIcon className="w-5 h-5" /> TERMINATE SESSION</>
          ) : (
            <><ArrowRight className="w-5 h-5" /> ENGAGE SESSION</>
          )}
        </button>

        <div className="py-4 space-y-2">
          <p className="text-[10px] font-black text-navy/20 uppercase tracking-widest ml-6 mb-4">Central Registry</p>
          {filteredMenu.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  onNavigate(item.view);
                }
              }}
              className="w-full p-6 bg-white rounded-[2rem] border-2 border-navy/5 shadow-xl shadow-navy/5 flex items-center justify-between active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-navy/5 rounded-xl flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-navy/40" />
                </div>
                <span className="text-[13px] font-black text-navy uppercase tracking-widest">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-navy/20" />
            </button>
          ))}
        </div>
        
        <button
          onClick={onLogout}
          className="w-full p-6 bg-red-500/10 text-red-500 border-2 border-red-500/20 rounded-[2rem] font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 active:scale-95 transition-all mt-8"
        >
          <LogOutIcon className="w-5 h-5" /> REVOKE ACCESS & SIGN OUT
        </button>
      </div>

      <div className="text-center pt-8">
        <p className="text-[8px] font-black text-navy/20 uppercase tracking-[0.5em]">AVENIL PROTOCOL V2.4.0</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ADMIN: PARTICIPANTS, SHIFTS, DOCUMENTS                                     */
/* -------------------------------------------------------------------------- */
export function AdminPortalView({
  participants,
  onAddParticipant,
  onUploadDoc,
  onManageParticipant,
  onAllocateShift
}: {
  participants: Participant[],
  onAddParticipant: () => void,
  onUploadDoc: (file: File) => void,
  onManageParticipant: (id: string) => void,
  onAllocateShift: () => void
}) {
  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Admin Portal</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Governance & Operations</p>
      </header>

      <div className="space-y-6">
        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Participants</h3>
          <div className="space-y-3">
            {participants.map(p => (
              <div key={p.id} className="p-6 bg-white rounded-3xl border border-navy/5 flex items-center justify-between shadow-sm">
                <div>
                  <p className="font-black text-navy">{p.name}</p>
                  <p className="text-[10px] text-navy/40 font-bold uppercase tracking-widest">ID: {p.id}</p>
                </div>
                <button 
                  onClick={() => onManageParticipant(p.id)}
                  className="text-gold font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
                >
                  Manage
                </button>
              </div>
            ))}
            <button 
              onClick={onAddParticipant}
              className="w-full p-6 bg-navy text-white rounded-3xl flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-navy/20"
            >
              <Plus className="w-5 h-5 text-gold" /> ADD PARTICIPANT
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Sensitive Documents</h3>
          <div className="p-8 bg-gold/5 border-2 border-dashed border-gold/20 rounded-[3rem] text-center space-y-4">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-xl">
              <FileText className="w-8 h-8 text-gold" />
            </div>
            <div>
              <p className="font-black text-navy">Upload BSP or Care Plan</p>
              <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">PDF or Images accepted</p>
            </div>
            <input 
              type="file" 
              id="doc-upload"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadDoc(file);
              }}
            />
            <label 
              htmlFor="doc-upload"
              className="w-full bg-navy text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all"
            >
              Select File
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-navy/30 uppercase tracking-widest ml-4">Rostering</h3>
          <button 
            onClick={onAllocateShift}
            className="w-full p-6 bg-white rounded-3xl border border-navy/5 flex items-center justify-between shadow-sm active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-app-bg rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-gold" />
              </div>
              <p className="font-bold text-sm text-navy">Allocate New Shift</p>
            </div>
            <ArrowRight className="w-5 h-5 text-navy/20" />
          </button>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SETTINGS: NOTIFICATIONS, LANGUAGES, SECURITY, ABOUT                        */
/* -------------------------------------------------------------------------- */
export function NotificationsView({ settings, onUpdate }: { settings: any, onUpdate: (s: any) => void }) {
  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Intelligent Alerts</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Notification Governance</p>
      </header>
      <div className="space-y-4">
        {Object.entries(settings.notifications).map(([key, val]) => (
          <button 
            key={key}
            onClick={() => onUpdate({ ...settings, notifications: { ...settings.notifications, [key]: !val } })}
            className="w-full p-6 bg-white rounded-3xl border border-navy/5 flex items-center justify-between shadow-sm"
          >
            <span className="text-sm font-black text-navy uppercase tracking-widest">{key.replace(/([A-Z])/g, ' $1')}</span>
            <div className={`w-12 h-6 rounded-full transition-all relative ${val ? 'bg-gold' : 'bg-navy/10'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${val ? 'right-1' : 'left-1'}`} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function LanguagesView() {
  return (
    <div className="space-y-10 text-center py-20">
      <Languages className="w-16 h-16 text-gold mx-auto mb-6" />
      <h2 className="text-2xl font-black text-navy">Language Selection</h2>
      <p className="text-sm text-navy/40 max-w-[200px] mx-auto">English is currently the only supported language for clinical accuracy.</p>
    </div>
  );
}

export function SecurityView({ onChangePasscode }: { onChangePasscode?: () => void }) {
  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">Security & Access</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Audit & Authentication</p>
      </header>
      <div className="p-8 bg-gold/5 rounded-[3rem] border border-gold/10 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl">
             <ShieldCheck className="w-6 h-6 text-gold" />
          </div>
          <div>
            <p className="font-black text-navy">Identity Verified</p>
            <p className="text-[10px] text-navy/40 font-bold uppercase tracking-widest">Biometric Protocol Active</p>
          </div>
        </div>
        <button 
          onClick={onChangePasscode}
          className="w-full py-4 bg-navy text-white rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
        >
          Change Passcode
        </button>
      </div>
    </div>
  );
}

export function AboutView() {
  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-black text-navy tracking-tight">About Avenil</h2>
        <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">System Information</p>
      </header>
      <div className="p-8 bg-white rounded-[3rem] border border-navy/5 space-y-8">
        <h1 className="text-4xl font-black text-navy tracking-tighter">AVENIL</h1>
        <p className="text-sm text-navy/60 leading-relaxed">
          Avenil replaces the entire NDIS paper binder with one intelligent clinical app. Built for accuracy, governance, and the dignity of care.
        </p>
        <div className="pt-4 border-t border-navy/5">
          <p className="text-[10px] font-black text-navy/20 uppercase tracking-widest">Version 2.4.0 (Clinical Build)</p>
        </div>
      </div>
    </div>
  );
}

const BarChart3 = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
);
