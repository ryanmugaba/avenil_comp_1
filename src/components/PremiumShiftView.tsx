import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCircle, 
  Target, 
  BookOpen, 
  History, 
  GlassWater, 
  Coffee, 
  CupSoda, 
  X, 
  Camera, 
  CheckCircle2, 
  Plus, 
  ShieldCheck, 
  ShieldAlert, 
  ArrowRightLeft, 
  Zap, 
  Clock, 
  ArrowRight,
  Pill,
  Bath,
  Droplets
} from 'lucide-react';
import { Participant, Task, ShiftLog, Protocol, ContinenceLog, TransferLog, BehaviourLog, ShiftSummary } from '../types';
import { BGLCalculatorInline } from './MedicalComponents';
import { VoiceLogger } from './VoiceLogger';

interface PremiumShiftViewProps {
  participant: Participant;
  tasks: Task[];
  toggleTaskStatus: (id: string) => void;
  selectedProtocolId: string | null;
  setSelectedProtocolId: (id: string | null) => void;
  cigaretteCount: number;
  setCigaretteCount: React.Dispatch<React.SetStateAction<number>>;
  fluidTotal: number;
  setFluidTotal: React.Dispatch<React.SetStateAction<number>>;
  prnLogs: ShiftLog[];
  continenceLogs: ContinenceLog[];
  transferLogs: TransferLog[];
  behaviourLogs: BehaviourLog[];
  onShowPRNModal: () => void;
  onShowContinenceModal: () => void;
  onShowTransferModal: () => void;
  onShowBehaviourModal: () => void;
  onShowIncidentWizard: () => void;
  onShowHandover: () => void;
  onShowIDDSIScanner: () => void;
  onCompleteBGL: (reading: number, dose: string) => void;
  isClockedIn: boolean;
  userRole: string;
  onNavigate: (view: string) => void;
  onVoiceLog?: (category: string, text: string) => void;
}

export function PremiumShiftView({
  participant,
  tasks,
  toggleTaskStatus,
  selectedProtocolId,
  setSelectedProtocolId,
  cigaretteCount,
  setCigaretteCount,
  fluidTotal,
  setFluidTotal,
  prnLogs,
  continenceLogs,
  transferLogs,
  behaviourLogs,
  onShowPRNModal,
  onShowContinenceModal,
  onShowTransferModal,
  onShowBehaviourModal,
  onShowIncidentWizard,
  onShowHandover,
  onShowIDDSIScanner,
  onCompleteBGL,
  isClockedIn,
  userRole,
  onNavigate,
  onVoiceLog
}: PremiumShiftViewProps) {
  const selectedProtocol = participant.protocols.find(p => p.id === selectedProtocolId);

  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-8 min-h-[calc(100vh-10rem)]">
      {/* Left Column: Profile & Protocols */}
      <aside className="col-span-3 space-y-6 mb-6 lg:mb-0">
        {/* Profile Card */}
        <section className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center p-2">
              <UserCircle className="w-full h-full text-gold" />
            </div>
            <div>
              <h3 className="text-xs font-black text-navy uppercase tracking-widest">Protocol Profile</h3>
              <p className="text-[10px] text-navy/40 font-bold">Ref: #{participant.id.toUpperCase()}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-navy/5 border border-navy/5">
              <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mb-1">IDDSI Level</p>
              <p className="text-sm font-black text-navy">{participant.iddsiLevel}</p>
            </div>
            
            <div className="p-4 rounded-2xl bg-navy/5 border border-navy/5">
              <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mb-1">Dietary Requirements</p>
              <p className="text-xs font-bold text-navy/70 leading-relaxed">{participant.dietaryRequirements}</p>
            </div>

            <div className="p-4 rounded-2xl bg-gold/5 border border-gold/10">
              <p className="text-[10px] text-gold uppercase font-black tracking-widest mb-2">Primary Goals</p>
              <ul className="space-y-2">
                {participant.goals.map((goal, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-gold mt-1.5 shrink-0" />
                    <span className="text-[11px] font-bold text-navy/60 leading-tight">{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button 
              onClick={() => onNavigate('outcomes')}
              className="w-full mt-2 flex items-center justify-center gap-3 py-4 bg-navy text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all shadow-xl shadow-navy/10"
            >
              <Target className="w-4 h-4" /> Track Goal Progress
            </button>
          </div>
        </section>

        {/* Protocol Section */}
        <section className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Care Protocols</h3>
            <BookOpen className="w-4 h-4 text-navy/20" />
          </div>
          
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {selectedProtocol ? (
                <motion.div 
                  key={selectedProtocol.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 rounded-2xl border border-gold/30 bg-gold/5 shadow-inner"
                >
                  <div className="flex items-center justify-between mb-2">
                     <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                      <p className="text-xs font-black text-navy uppercase tracking-tight">{selectedProtocol.name}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-navy/60 leading-relaxed font-medium mb-4 italic">
                    "{selectedProtocol.instructions}"
                  </p>
                  {selectedProtocol.id === 'cig' && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-navy/40">
                        <span>Daily Allowance</span>
                        <span className="text-navy">{cigaretteCount}/4</span>
                      </div>
                      <div className="h-1.5 bg-navy/5 rounded-full overflow-hidden">
                        <div className="h-full bg-gold transition-all duration-500" style={{ width: `${(cigaretteCount / 4) * 100}%` }} />
                      </div>
                      <button 
                        onClick={() => cigaretteCount < 4 && setCigaretteCount(c => c + 1)}
                        disabled={cigaretteCount >= 4}
                        className={`w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          cigaretteCount >= 4 
                            ? 'bg-navy/5 text-navy/20' 
                            : 'bg-navy text-white hover:bg-navy/80 active:scale-95'
                        }`}
                      >
                        LOG SESSION
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="text-[11px] text-navy/30 font-bold italic py-8 text-center border-2 border-dashed border-navy/5 rounded-2xl">
                  Select activity protocol
                </div>
              )}
            </AnimatePresence>

            <div className="relative">
              <select 
                onChange={(e) => setSelectedProtocolId(e.target.value)}
                value={selectedProtocolId || ''}
                className="w-full bg-navy/5 border border-navy/5 py-4 px-5 rounded-2xl text-[11px] font-black uppercase tracking-widest text-navy appearance-none outline-none focus:border-gold transition-all"
              >
                <option value="">Select Activity</option>
                {participant.protocols.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Fluid Tracker Section */}
        <section className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Fluid Intake</h3>
            <div className="text-navy font-black text-lg">{fluidTotal} <span className="text-[10px] opacity-40">mL</span></div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { icon: GlassWater, amount: 250, label: '+250mL', color: 'text-blue-500' },
              { icon: Coffee, amount: 150, label: '+150mL', color: 'text-amber-600' },
              { icon: CupSoda, amount: 200, label: '+200mL', color: 'text-orange-400' }
            ].map(item => (
              <button 
                key={item.label}
                onClick={() => setFluidTotal(t => t + item.amount)} 
                className="flex flex-col items-center gap-2 p-3 bg-navy/5 rounded-2xl hover:bg-gold/10 transition-all active:scale-95"
              >
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">{item.label}</span>
              </button>
            ))}
            <button onClick={() => setFluidTotal(0)} className="flex flex-col items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 hover:bg-red-100 transition-all active:scale-95">
              <X className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-widest">Reset</span>
            </button>
          </div>
          <div className="h-2 bg-navy/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-blue-500" 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((fluidTotal / 2000) * 100, 100)}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <div className="flex justify-between mt-3">
             <p className="text-[9px] font-black uppercase tracking-widest text-navy/20">Daily Target</p>
             <p className="text-[9px] font-black uppercase tracking-widest text-navy/40 font-mono italic">2000mL</p>
          </div>
        </section>
      </aside>

      {/* Middle Column: Shift Timeline */}
      <section className="col-span-5 premium-card p-0 bg-white/80 backdrop-blur-md flex flex-col mb-6 lg:mb-0 overflow-hidden">
        <div className="p-8 border-b border-navy/5 flex justify-between items-center bg-white/50 backdrop-blur-sm z-10 sticky top-0">
          <div>
            <h2 className="text-xl font-black text-navy tracking-tight">Shift Trail</h2>
            <p className="text-[10px] text-navy/40 uppercase font-black tracking-widest mt-1">Live Protocol Execution</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onShowIDDSIScanner}
              className="flex items-center gap-3 bg-gold px-5 py-3 rounded-2xl text-navy text-[10px] font-black uppercase tracking-widest shadow-xl shadow-gold/20 hover:scale-105 active:scale-95 transition-all shimmer-gold"
            >
              <Camera className="w-4 h-4" /> IDDSI Scanner
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-gold/40 via-gold/10 to-transparent" />
            <div className="space-y-8 relative z-10">
              {tasks.map((task, index) => (
                <motion.div 
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => toggleTaskStatus(task.id)}
                  className={`flex gap-6 cursor-pointer group select-none group items-start ${task.status === 'completed' ? 'opacity-40' : 'opacity-100'}`}
                >
                  <div className={`mt-1.5 w-8 h-8 rounded-2xl border-4 border-white shadow-xl shrink-0 z-20 flex items-center justify-center transition-all ${
                    task.status === 'completed' 
                      ? 'bg-green-500 scale-90' 
                      : 'bg-gold animate-pulse group-hover:scale-110'
                  }`}>
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-navy/20" />
                    )}
                  </div>
                  
                  <div className={`flex-1 p-6 rounded-3xl border transition-all duration-300 ${
                    task.status === 'completed' 
                      ? 'bg-navy/[0.02] border-navy/5' 
                      : 'bg-white border-navy/5 shadow-xl shadow-navy/5 group-hover:border-gold/50'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                       <div className="flex flex-col">
                        <span className={`text-[9px] font-black uppercase tracking-widest mb-1 ${task.status === 'completed' ? 'text-navy/20' : 'text-gold'}`}>
                          {task.time}
                        </span>
                        <h4 className={`text-base font-black tracking-tight ${task.status === 'completed' ? 'text-navy/30 line-through' : 'text-navy'}`}>
                          {task.name}
                        </h4>
                       </div>
                       <div className={`p-2 rounded-xl ${task.status === 'completed' ? 'bg-green-50' : 'bg-gold/10'}`}>
                          {task.type === 'medication' ? <Pill className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-gold'}`} /> : 
                           task.type === 'meal' ? <Coffee className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-gold'}`} /> : 
                           <CheckCircle2 className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-gold'}`} />}
                       </div>
                    </div>
                    <p className={`text-xs font-medium leading-relaxed ${task.status === 'completed' ? 'text-navy/20' : 'text-navy/60'}`}>
                      {task.type === 'bgl' && task.status === 'completed' ? `Biological Marker Logged: ${task.bglValue} mmol/L` : 
                       task.type === 'medication' && task.status === 'completed' ? `Clinical Protocol Administered at ${task.administeredAt}` :
                       task.type === 'meal' && task.status === 'completed' ? task.notes :
                       task.type === 'meal' ? `Mandatory IDDSI Level ${participant.iddsiLevel.split(' ')[1]} protocol.` :
                       `Care engagement protocol for client ${participant.id}.`}
                    </p>
                    
                    {task.type === 'bgl' && task.status === 'pending' && (
                      <button className="mt-5 w-full py-3 bg-navy text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-navy/20 hover:bg-navy/80 active:scale-95 transition-all">
                        COMMENCE BIOLOGICAL CHECK
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Right Column: Execution & Logs */}
      <section className="col-span-4 space-y-8">
        {/* Quick Actions */}
        <div className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest text-center flex-1">Shift Command</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={onShowIncidentWizard}
              className="w-full bg-red-500/10 text-red-600 border border-red-500/20 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all group"
            >
              <ShieldAlert className="w-5 h-5 group-hover:animate-pulse" /> Urgent Incident Log
            </button>
            <button 
              onClick={() => alert('Sleep Chart loading...')}
              className="w-full bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-500 hover:text-white transition-all"
            >
               Sleep Chart (Overnight)
            </button>
            <button 
              onClick={onShowHandover}
              className="w-full bg-navy text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-gold hover:text-navy transition-all shadow-xl shadow-navy/20"
            >
              <ArrowRightLeft className="w-5 h-5" /> Generate Shift Handover
            </button>
          </div>
        </div>

        {/* PRN Medication Logs - Compact */}
        <div className="premium-card p-6 bg-white/80 backdrop-blur-md">
           <div className="flex justify-between items-center mb-6">
            <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">PRN Protocol</h3>
            <button onClick={onShowPRNModal} className="w-8 h-8 bg-gold text-navy rounded-xl flex items-center justify-center shadow-lg shadow-gold/20 active:scale-90 transition-all">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-3">
             {participant.prnMedications.slice(0, 2).map(med => (
              <div key={med.id} className="p-4 rounded-2xl bg-navy/5 border border-navy/5 flex justify-between items-center transition-all hover:bg-gold/5">
                <div>
                  <p className="text-[11px] font-black text-navy">{med.name}</p>
                  <p className="text-[9px] font-bold text-navy/30 uppercase tracking-widest">{med.dose} • {med.route}</p>
                </div>
                <button onClick={onShowPRNModal} className="text-[9px] font-black text-gold uppercase tracking-widest hover:underline">Log</button>
              </div>
            ))}
          </div>
        </div>

        {/* BGL Protocol Analysis */}
        <div className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Cellular Metabolism Check</h3>
            <ShieldCheck className="w-4 h-4 text-green-500/30" />
          </div>
          <BGLCalculatorInline onComplete={onCompleteBGL} />
        </div>

        {/* Dynamic Activity Log */}
        <div className="premium-card p-6 bg-white/80 backdrop-blur-md">
          <div className="flex justify-between items-center mb-8">
             <h3 className="text-[10px] font-black text-navy/40 uppercase tracking-widest">Clinical Event Log</h3>
             <History className="w-4 h-4 text-navy/20" />
          </div>
          
          <div className="space-y-6">
             {/* Combine Logs for a unified timeline-like feeling */}
             {[...continenceLogs, ...transferLogs, ...behaviourLogs]
               .sort((a, b) => b.time.localeCompare(a.time))
               .slice(0, 5)
               .map((log: any, i) => (
                <div key={i} className="flex gap-4">
                   <div className="w-px h-full bg-navy/5 relative">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-gold" />
                   </div>
                   <div className="flex-1 pb-4">
                      <div className="flex justify-between items-center mb-1">
                         <span className="text-[9px] font-black text-navy uppercase tracking-widest">{log.type || log.description?.substring(0, 20)}</span>
                         <span className="text-[9px] font-mono text-navy/20 font-bold">{log.time}</span>
                      </div>
                      <p className="text-[10px] font-bold text-navy/40 leading-relaxed italic">
                         {log.notes || log.method || log.description || "Routine protocol logged."}
                      </p>
                   </div>
                </div>
             ))}
             {continenceLogs.length === 0 && transferLogs.length === 0 && behaviourLogs.length === 0 && (
                <p className="text-[11px] text-navy/20 font-bold italic text-center py-4">No events logged for current session.</p>
             )}
          </div>
        </div>
      </section>
      
      {onVoiceLog && <VoiceLogger onLogEntry={onVoiceLog} />}
    </div>
  );
}

export function LastShiftPanelPremium({ summary }: { summary: ShiftSummary }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-card p-0 bg-white/90 backdrop-blur-xl overflow-hidden border border-white/50"
    >
      <div className="bg-navy p-8 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center">
            <History className="w-6 h-6 text-gold" />
          </div>
          <div>
            <h3 className="text-white font-black text-lg tracking-tight">Shift Intelligence</h3>
            <p className="text-blue-300 text-[10px] font-black uppercase tracking-widest opacity-60">Consolidated Historical Data</p>
          </div>
        </div>
        <div className="text-right">
           <span className="px-4 py-2 bg-white/5 rounded-xl text-[11px] text-white font-black uppercase tracking-widest border border-white/10">{summary.date}</span>
        </div>
      </div>
      
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="p-6 rounded-[2rem] bg-navy/[0.02] border border-navy/5">
          <h4 className="text-[10px] font-black uppercase text-navy/30 mb-5 tracking-widest flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-gold" /> Clinical & Care
          </h4>
          <div className="space-y-4">
            {summary.meds.length > 0 && (
              <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                <Pill className="w-4 h-4 text-gold" /> 
                <span className="text-[11px] text-navy font-black">{summary.meds.length} Meds Verified</span>
              </div>
            )}
            <div className="space-y-2">
              {summary.bgls.map((b, i) => (
                <div key={i} className="text-[10px] font-bold text-navy/60 pl-7 flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-navy/10" /> {b}
                </div>
              ))}
            </div>
            {summary.personalCare.length > 0 && (
              <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-gold/10">
                <Bath className="w-4 h-4 text-gold" /> 
                <span className="text-[11px] text-navy font-black">{summary.personalCare.length} PC Cycles</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-[2rem] bg-navy/[0.02] border border-navy/5">
          <h4 className="text-[10px] font-black uppercase text-navy/30 mb-5 tracking-widest flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-400" /> Bio-Metrics
          </h4>
          <div className="space-y-4">
            <div className="flex flex-col gap-1 p-3 bg-white rounded-xl shadow-sm">
               <span className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Aggregate Fluid</span>
               <span className="text-lg font-black text-blue-500 tracking-tight">{summary.nutrition.fluids} <span className="text-[10px] opacity-40">mL</span></span>
            </div>
            <div className="space-y-2">
              {summary.nutrition.meals.map((m, i) => (
                <div key={i} className="text-[10px] font-bold text-navy/60 pl-3 flex items-start gap-2 leading-relaxed">
                   <span className="text-gold mt-1">•</span> {m}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 rounded-[2rem] bg-navy/[0.02] border border-navy/5">
          <h4 className="text-[10px] font-black uppercase text-navy/30 mb-5 tracking-widest flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-red-400" /> Incident Audit
          </h4>
          <div className="space-y-3">
            {summary.behaviours.length > 0 ? (
              summary.behaviours.map((b, i) => (
                <div key={i} className="p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100/50 shadow-sm">
                  <span className="font-black uppercase text-[8px] tracking-widest block mb-1 opacity-50">{b.type}</span>
                  <p className="text-[10px] font-bold leading-tight line-clamp-2 italic">"{b.description}"</p>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-green-50/50 rounded-2xl border border-green-100 flex flex-col items-center">
                 <ShieldCheck className="w-8 h-8 text-green-500 mb-2 opacity-20" />
                 <p className="text-[10px] text-green-700 font-bold italic tracking-tight">System Normative</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-[2rem] bg-navy/[0.02] border border-navy/5">
          <h4 className="text-[10px] font-black uppercase text-navy/30 mb-5 tracking-widest flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-gray-400" /> Operational
          </h4>
          <p className="text-[11px] font-bold text-navy/60 leading-relaxed italic bg-white p-4 rounded-2xl shadow-sm border border-navy/5">
             "{summary.generalNotes || 'No anomalies recorded during protocol execution.'}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}
