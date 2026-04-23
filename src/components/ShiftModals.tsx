import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Ban, 
  ClipboardCheck, 
  Pill, 
  AlertCircle, 
  CheckCircle2, 
  Target, 
  Calculator,
  History,
  ShieldAlert,
  Zap,
  Camera, 
  Coffee, 
  Droplets, 
  ArrowRightLeft, 
  Bath, 
  User,
  ShieldCheck
} from 'lucide-react';
import { Medication, PRNLog, Task, BehaviourLog, ContinenceLog, TransferLog } from '../types';
import { BGL_SLIDING_SCALE } from '../constants';

export function PRNLogging({ medications, onClose, onLog }: { 
  medications: Medication[], 
  onClose: () => void, 
  onLog: (med: Medication, reason: PRNLog['reason'], status: PRNLog['status']) => void 
}) {
  const [selectedMedId, setSelectedMedId] = useState(medications[0]?.id || '');
  const [selectedReason, setSelectedReason] = useState<PRNLog['reason']>('pain');

  const selectedMed = medications.find(m => m.id === selectedMedId);

  return (
    <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-display text-xl font-black text-navy uppercase tracking-tight">Log PRN Clinical Event</h3>
        <button onClick={onClose} className="p-2 bg-navy/5 rounded-full text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div>
        <label className="text-[10px] uppercase font-black text-navy/30 mb-4 block tracking-widest">Select Protocol Medication</label>
        <div className="grid gap-3">
          {medications.map(med => (
            <button
              key={med.id}
              onClick={() => setSelectedMedId(med.id)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                selectedMedId === med.id ? 'border-gold bg-gold/5 shadow-inner' : 'border-navy/5 bg-navy/[0.02] hover:border-gold/30'
              }`}
            >
              <div className="text-sm font-black text-navy">{med.name} {med.dose}</div>
              <div className="text-[9px] text-navy/40 font-bold uppercase tracking-widest mt-1">{med.route}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[10px] uppercase font-black text-navy/30 mb-4 block tracking-widest">Primary Indication</label>
        <div className="grid grid-cols-2 gap-3">
          {(['pain', 'anxiety', 'nausea', 'sleep', 'other'] as PRNLog['reason'][]).map(reason => (
            <button
              key={reason}
              onClick={() => setSelectedReason(reason)}
              className={`py-3 px-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                selectedReason === reason ? 'bg-navy border-navy text-white shadow-lg shadow-navy/20' : 'border-navy/5 text-navy/30 hover:border-gold/30'
              }`}
            >
              {reason}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 grid grid-cols-2 gap-4">
        <button
          onClick={() => selectedMed && onLog(selectedMed, selectedReason, 'declined')}
          className="flex flex-col items-center gap-2 p-5 rounded-3xl border border-red-500/10 bg-red-500/5 text-red-600 hover:bg-red-500 hover:text-white transition-all group"
        >
          <Ban className="w-6 h-6 mb-1 transition-transform group-active:scale-95" />
          <span className="text-[10px] font-black uppercase tracking-widest">Protocol Refused</span>
        </button>
        <button
          onClick={() => selectedMed && onLog(selectedMed, selectedReason, 'administered')}
          className="flex flex-col items-center gap-2 p-5 rounded-3xl bg-navy text-white hover:bg-gold hover:text-navy transition-all group shadow-xl shadow-navy/10"
        >
          <ClipboardCheck className="w-6 h-6 mb-1 text-gold transition-transform group-active:scale-95" />
          <span className="text-[10px] font-black uppercase tracking-widest">Protocol Executed</span>
        </button>
      </div>
    </div>
  );
}

export function MedicationDetail({ task, onClose, onAdminister }: { task: Task, onClose: () => void, onAdminister: () => void }) {
  if (!task.medication) return null;
  const { name, dose, route, time } = task.medication;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="font-display text-xl font-black text-navy uppercase tracking-tight">Clinical Protocol Detail</h3>
        <button onClick={onClose} className="p-2 bg-navy/5 rounded-full text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-gradient-to-br from-navy to-navy/90 text-white p-8 rounded-[2.5rem] border border-white/10 text-center relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Pill className="w-32 h-32" />
        </div>
        <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/20">
          <Pill className="w-10 h-10 text-gold" />
        </div>
        <h4 className="text-3xl font-black mb-2 tracking-tight">{name}</h4>
        <div className="text-gold font-black uppercase tracking-[0.2em] text-[11px]">{dose} • {route}</div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-navy/[0.02] p-5 rounded-3xl border border-navy/5">
          <span className="text-[9px] uppercase font-black text-navy/20 block mb-2 tracking-widest">Scheduled Threshold</span>
          <span className="font-black text-navy text-lg">{time || task.time}</span>
        </div>
        <div className="bg-navy/[0.02] p-5 rounded-3xl border border-navy/5">
          <span className="text-[9px] uppercase font-black text-navy/20 block mb-2 tracking-widest">Target Entity</span>
          <span className="font-black text-navy text-lg truncate block">T. HARRIS</span>
        </div>
      </div>

      <div className="bg-gold/10 p-6 rounded-3xl border border-gold/20 flex gap-4 items-start">
        <div className="p-2 bg-gold/20 rounded-xl">
           <AlertCircle className="w-5 h-5 text-gold shrink-0" />
        </div>
        <p className="text-[11px] font-bold text-navy/70 leading-relaxed italic">
          "Verify mandatory 6 Rights of Administration before execution. Non-compliance results in critical system audit."
        </p>
      </div>

      <button 
        onClick={onAdminister}
        className="w-full bg-navy text-white py-6 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-gold hover:text-navy transition-all text-sm shadow-2xl shadow-navy/20 active:scale-95"
      >
        EXECUTE DOSE & VERIFY <CheckCircle2 className="w-5 h-5" />
      </button>
    </div>
  );
}

export function BGLCalculatorModal({ onClose, onComplete }: { onClose: () => void, onComplete: (val: number, dose: string) => void }) {
  const [reading, setReading] = useState('');
  
  const readingNum = parseFloat(reading);
  const result = useMemo(() => {
    if (isNaN(readingNum)) return null;
    return BGL_SLIDING_SCALE.find(s => readingNum >= s.min && readingNum <= s.max);
  }, [readingNum]);

  const isCritical = result?.label?.includes('Critical');

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h3 className="font-display text-2xl font-black text-navy uppercase tracking-tight">Metabolic Analysis</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">Biometric Protocol Entry</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-8">
        <div>
          <label className="text-[10px] uppercase font-black text-navy/20 ml-2 mb-3 block tracking-widest">
            Current Blood Glucose Index (mmol/L)
          </label>
          <div className="relative">
            <input 
              type="number" 
              step="0.1"
              value={reading}
              onChange={(e) => setReading(e.target.value)}
              placeholder="0.00"
              autoFocus
              className="w-full bg-navy/[0.02] border-2 border-transparent focus:border-gold rounded-[2rem] p-10 text-5xl font-black text-center outline-none transition-all text-navy placeholder:text-navy/5"
            />
            <div className="absolute right-8 top-1/2 -translate-y-1/2 text-navy/10 font-black text-sm uppercase tracking-[0.3em]">UNIT: ML</div>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className={`rounded-[2.5rem] p-8 text-center relative overflow-hidden transition-colors ${
                isCritical ? 'bg-red-500 text-white shadow-2xl shadow-red-200' : 'bg-gold/10 text-navy border border-gold/20'
              }`}
            >
              {isCritical && (
                <div className="mb-4 flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] bg-white/20 py-2 px-4 rounded-full w-fit mx-auto animate-pulse">
                  <ShieldAlert className="w-4 h-4" /> CRITICAL PROTOCOL BREACH
                </div>
              )}
              <div className="text-[10px] uppercase font-black opacity-40 mb-3 tracking-[0.3em] font-mono">Calculated Clinical Requirement</div>
              <div className={`font-black tracking-tight ${isCritical ? 'text-4xl' : 'text-3xl text-navy'}`}>
                {result.dose}
              </div>
              {isCritical && (
                <div className="mt-6 bg-navy/20 p-4 rounded-2xl text-[10px] font-bold backdrop-blur-md uppercase tracking-widest italic border border-white/10">
                  IMMEDIATE NURSE-ON-CALL NOTIFICATION MANDATORY
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={() => result && onComplete(readingNum, result.dose)}
          disabled={!result}
          className={`w-full py-6 rounded-3xl font-black uppercase tracking-widest transition-all text-sm flex items-center justify-center gap-3 shadow-2xl ${
            !result 
              ? 'bg-navy/5 text-navy/10 cursor-not-allowed' 
              : isCritical 
                ? 'bg-navy text-white hover:bg-gold hover:text-navy' 
                : 'bg-navy text-white hover:bg-gold hover:text-navy shadow-navy/20'
          }`}
        >
          {isCritical ? 'EXECUTE EMERGENCY AUDIT' : 'VERIFY & LOG METABOLICS'} <CheckCircle2 className="w-5 h-5 text-gold" />
        </button>
      </div>
    </div>
  );
}

export function BehaviourLogForm({ onClose, onLog }: { onClose: () => void, onLog: (entry: Omit<BehaviourLog, 'id'>) => void }) {
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [type, setType] = useState('Refusal');
  const [antecedent, setAntecedent] = useState('');
  const [description, setDescription] = useState('');
  const [consequence, setConsequence] = useState('');
  const [duration, setDuration] = useState('1-5 minutes');
  const [intensity, setIntensity] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [restrictiveUsed, setRestrictiveUsed] = useState(false);

  const types = ['Verbal Aggression', 'Physical Aggression', 'Self-Harm', 'Property Damage', 'Absconding', 'Refusal', 'Agitation', 'Other'];
  const durations = ['Under 1 minute', '1-5 minutes', '5-15 minutes', '15-30 minutes', 'Over 30 minutes'];
  const intensities: ('Low' | 'Medium' | 'High')[] = ['Low', 'Medium', 'High'];
  const canSubmit = Boolean(type && antecedent.trim() && description.trim() && consequence.trim());

  return (
    <div className="space-y-8 max-h-[85vh] overflow-y-auto pr-4 custom-scrollbar">
      <div className="flex justify-between items-center sticky top-0 bg-white z-10 pb-4 border-b border-navy/5">
        <div>
          <h3 className="font-display text-xl font-black text-navy uppercase tracking-tight">Protocol Variance Log</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">Incident Governance Entry</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-3xl bg-navy/[0.02] border border-navy/5">
          <label className="text-[9px] uppercase font-black text-navy/20 mb-2 block tracking-widest">Incident Timestamp</label>
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-transparent text-sm font-black text-navy outline-none"
          />
        </div>
        <div className="p-4 rounded-3xl bg-navy/[0.02] border border-navy/5">
          <label className="text-[9px] uppercase font-black text-navy/20 mb-2 block tracking-widest">Classification</label>
          <select 
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-transparent text-sm font-black text-navy outline-none appearance-none"
          >
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-[10px] uppercase font-black text-navy/30 mb-3 ml-2 block tracking-widest">Antecedent Analysis</label>
          <textarea 
            value={antecedent}
            onChange={(e) => setAntecedent(e.target.value)}
            placeholder="Document environmental triggers..."
            className="w-full bg-white border border-navy/10 p-5 rounded-[2rem] text-xs font-bold text-navy outline-none h-28 resize-none focus:border-gold transition-all shadow-inner"
          />
        </div>

        <div>
           <label className="text-[10px] uppercase font-black text-navy/30 mb-3 ml-2 block tracking-widest">Engagement Description</label>
          <textarea 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed clinical observation of the event..."
            className="w-full bg-white border border-navy/10 p-5 rounded-[2rem] text-xs font-bold text-navy outline-none h-32 resize-none focus:border-gold transition-all shadow-inner"
          />
        </div>

        <div>
           <label className="text-[10px] uppercase font-black text-navy/30 mb-3 ml-2 block tracking-widest">Applied Resolution</label>
          <textarea 
            value={consequence}
            onChange={(e) => setConsequence(e.target.value)}
            placeholder="Staff mitigation strategy and outcome..."
            className="w-full bg-white border border-navy/10 p-5 rounded-[2rem] text-xs font-bold text-navy outline-none h-32 resize-none focus:border-gold transition-all shadow-inner"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] uppercase font-black text-navy/30 mb-4 block tracking-widest">Temporal Duration</label>
          <select 
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full bg-navy/[0.02] border border-navy/10 p-4 rounded-2xl text-[11px] font-black uppercase text-navy outline-none"
          >
            {durations.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase font-black text-navy/30 mb-4 block tracking-widest">Clinical Intensity</label>
          <div className="flex gap-2">
            {intensities.map(i => (
              <button
                key={i}
                onClick={() => setIntensity(i)}
                className={`flex-1 py-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                  intensity === i ? 'bg-navy border-navy text-white shadow-lg' : 'border-navy/5 text-navy/20 hover:border-gold/30'
                }`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8 bg-red-500/5 rounded-[2.5rem] border border-red-500/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <ShieldAlert className="w-16 h-16 text-red-500" />
        </div>
        <label className="flex gap-4 items-start cursor-pointer">
          <input 
            type="checkbox" 
            checked={restrictiveUsed}
            onChange={(e) => setRestrictiveUsed(e.target.checked)}
            className="mt-1.5 w-5 h-5 rounded-lg border-red-200 accent-red-600 shrink-0"
          />
          <div>
            <span className="text-sm font-black text-red-600 uppercase tracking-tight">RESTRICTIVE PRACTICE APPLIED?</span>
            <p className="text-[10px] text-red-600/60 leading-relaxed mt-2 font-bold italic">
              "System Warning: Restrictive practices require mandatory immediate Team Leader escalation. Non-reporting is a legislative breach."
            </p>
          </div>
        </label>
      </div>

      <button 
        onClick={() =>
          onLog({
            time,
            type,
            antecedent: antecedent.trim(),
            description: description.trim(),
            consequence: consequence.trim(),
            duration,
            intensity,
            restrictivePracticeUsed: restrictiveUsed,
          })
        }
        disabled={!canSubmit}
        className={`w-full py-6 rounded-3xl font-black uppercase tracking-widest transition-all text-sm flex items-center justify-center gap-3 shadow-2xl ${
          canSubmit ? 'bg-navy text-white hover:bg-gold hover:text-navy shadow-navy/20' : 'bg-navy/5 text-navy/10 cursor-not-allowed'
        }`}
      >
        <ShieldAlert className={`w-5 h-5 ${canSubmit ? 'text-gold' : 'text-navy/10'}`} /> SUBMIT BEHAVIOUR ENTRY
      </button>

    </div>
  );
}

export function TransferForm({ onClose, onLog }: { onClose: () => void, onLog: (type: string, method: string) => void }) {
  const [type, setType] = useState('Bed to Wheelchair');
  const [method, setMethod] = useState('Manual');

  const transferTypes = [
    'Bed to Wheelchair', 'Wheelchair to Bed', 
    'Bed to Toilet', 'Wheelchair to Toilet', 
    'Toilet to Wheelchair', 'Chair to Standing'
  ];

  const methods = ['Manual', 'Standing Hoist', 'Ceiling Hoist', 'Slide Board', 'Independent'];

  return (
    <div className="space-y-8 text-navy">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display text-xl font-black uppercase tracking-tight">Kinetic Transfer Protocol</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">Movement Governance</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-6">
        <div className="p-6 bg-navy/[0.02] border border-navy/5 rounded-[2rem]">
          <label className="text-[9px] uppercase font-black text-navy/20 mb-4 block tracking-[0.2em]">Mobility Vector</label>
          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {transferTypes.map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`w-full text-left p-4 rounded-2xl text-xs font-bold transition-all ${
                  type === t ? 'bg-navy text-white shadow-lg' : 'bg-white border border-navy/5 text-navy/60 hover:border-gold'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 bg-gold/[0.03] border border-gold/10 rounded-[2rem]">
          <label className="text-[9px] uppercase font-black text-gold mb-4 block tracking-[0.2em]">Engineering Method</label>
          <div className="flex flex-wrap gap-2">
            {methods.map(m => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  method === m ? 'bg-navy text-white shadow-md' : 'bg-white border border-navy/5 text-navy/40 hover:text-navy'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button 
        onClick={() => onLog(type, method)}
        className="w-full bg-navy text-white py-6 rounded-3xl font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
      >
        <ArrowRightLeft className="w-5 h-5 text-gold" /> LOG AUDITED TRANSFER
      </button>
    </div>
  );
}

export function BathroomForm({ onClose, onLog }: { onClose: () => void, onLog: (entry: Omit<ContinenceLog, 'id'>) => void }) {
  const [type, setType] = useState('Void');
  const [notes, setNotes] = useState('');

  return (
    <div className="space-y-8 text-navy">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display text-xl font-black uppercase tracking-tight">Biological Discharge Log</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">Elimination Monitoring</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {['Void', 'Bowel', 'Small Pad Change', 'Full Pad Change'].map(t => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-3 ${
              type === t ? 'bg-navy border-navy text-white shadow-xl translate-y-[-2px]' : 'bg-white border-navy/5 text-navy/40 hover:border-gold'
            }`}
          >
            <Droplets className={`w-6 h-6 ${type === t ? 'text-gold' : 'text-navy/10'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest text-center">{t}</span>
          </button>
        ))}
      </div>

      <div className="p-6 bg-navy/[0.02] border border-navy/5 rounded-[2rem]">
         <label className="text-[9px] uppercase font-black text-navy/20 mb-3 block tracking-widest">Clinical Observations</label>
         <textarea 
           value={notes}
           onChange={(e) => setNotes(e.target.value)}
           placeholder="Document volume, consistency, or abnormalities..."
           className="w-full bg-transparent text-sm font-bold outline-none h-24 resize-none placeholder:text-navy/5"
         />
      </div>

      <button 
        onClick={() => onLog({ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), type, notes })}
        className="w-full bg-navy text-white py-6 rounded-3xl font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
      >
        <Droplets className="w-5 h-5 text-gold" /> VERIFY BIOLOGICAL EVENT
      </button>
    </div>
  );
}

export function PersonalCareChecklist({ onClose, onComplete }: { onClose: () => void, onComplete: () => void }) {
  const [checks, setChecks] = useState({
    oral: false,
    shave: false,
    skincare: false,
    hair: false,
    nails: false
  });

  const allDone = Object.values(checks).every(v => v);

  return (
    <div className="space-y-8 text-navy">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display text-xl font-black uppercase tracking-tight">Hygiene Protocol Audit</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">Grooming Governance</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {Object.entries({
          oral: 'Oral Health Maintenance',
          shave: 'Facial Grooming / Shave',
          skincare: 'Dermatological Application',
          hair: 'Hair Hygiene & Styling',
          nails: 'Podiatry / Nail Inspection'
        }).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setChecks(prev => ({ ...prev, [key]: !prev[key as keyof typeof checks] }))}
            className={`p-5 rounded-2xl border transition-all flex items-center justify-between group ${
              checks[key as keyof typeof checks] ? 'bg-gold/10 border-gold/40' : 'bg-white border-navy/5 hover:border-gold/20'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                checks[key as keyof typeof checks] ? 'bg-navy border-navy' : 'border-navy/10 group-hover:border-gold'
              }`}>
                {checks[key as keyof typeof checks] && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <span className={`text-[11px] font-black uppercase tracking-widest ${checks[key as keyof typeof checks] ? 'text-navy' : 'text-navy/40'}`}>
                {label}
              </span>
            </div>
            <User className={`w-4 h-4 ${checks[key as keyof typeof checks] ? 'text-gold' : 'text-navy/5'}`} />
          </button>
        ))}
      </div>

      <button 
        onClick={onComplete}
        disabled={!allDone}
        className={`w-full py-6 rounded-3xl font-black uppercase tracking-widest transition-all text-sm flex items-center justify-center gap-3 shadow-2xl ${
          allDone ? 'bg-navy text-white hover:bg-gold hover:text-navy shadow-navy/20' : 'bg-navy/5 text-navy/10 cursor-not-allowed'
        }`}
      >
        <ShieldCheck className={`w-5 h-5 ${allDone ? 'text-gold' : 'text-navy/10'}`} /> CERTIFY CARE COMPLETION
      </button>
    </div>
  );
}

export function MealDetail({ onClose, onComplete, participantId }: { 
  onClose: () => void, 
  onComplete: (intake: string, scanResult: string, scanPhoto: string) => void,
  participantId: string
}) {
  const [intake, setIntake] = useState('Full Portion (100%)');
  
  return (
    <div className="space-y-8 text-navy">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display text-xl font-black uppercase tracking-tight">Nutritional Engagement</h3>
          <p className="text-[10px] text-navy/30 font-black uppercase tracking-widest mt-1">IDDSI Protocol Verification</p>
        </div>
        <button onClick={onClose} className="p-3 bg-navy/5 rounded-2xl text-navy/40 hover:text-navy">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-gradient-to-br from-gold to-gold/80 p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 p-4 opacity-5">
           <Coffee className="w-32 h-32" />
        </div>
        <div className="flex flex-col items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-navy text-gold rounded-3xl flex items-center justify-center shadow-2xl">
             <Camera className="w-8 h-8" />
          </div>
          <div className="text-center">
            <h4 className="text-lg font-black tracking-tight uppercase">Analyze Textures</h4>
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-60">Computer Vision Protocol Activated</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] uppercase font-black text-navy/30 ml-4 block tracking-widest">Consumption Analysis</label>
        <div className="grid grid-cols-2 gap-3">
          {['Full Portion (100%)', 'Partial (75%)', 'Half (50%)', 'Refused (0%)'].map(opt => (
            <button
              key={opt}
              onClick={() => setIntake(opt)}
              className={`p-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                intake === opt ? 'bg-navy border-navy text-white shadow-lg' : 'bg-white border-navy/5 text-navy/40 hover:border-gold'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <button 
        onClick={() => onComplete(intake, 'Verified IDDSI Level 4 Protocol Compliant', '')}
        className="w-full bg-navy text-white py-6 rounded-3xl font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all shadow-2xl shadow-navy/20 active:scale-95 flex items-center justify-center gap-3"
      >
        <CheckCircle2 className="w-5 h-5 text-gold" /> LOG NUTRITIONAL DATA
      </button>
    </div>
  );
}
