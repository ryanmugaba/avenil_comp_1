import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  Calendar, 
  Clock as ClockIcon, 
  User, 
  Users, 
  FileText,
  ShieldAlert,
  Search
} from 'lucide-react';
import { Incident, IncidentCategory, Participant } from '../types';
import { SignaturePad } from './SignaturePad';

interface IncidentWizardProps {
  participants: Participant[];
  currentWorker: { email: string; name: string };
  onClose: () => void;
  onSubmit: (incident: Omit<Incident, 'id'>) => Promise<void>;
}

const CATEGORIES: { label: IncidentCategory; icon: any; reportable: boolean; reason?: string }[] = [
  { label: 'Fall', icon: AlertTriangle, reportable: false },
  { label: 'Injury', icon: ShieldAlert, reportable: true, reason: 'Serious injuries must be reported to the commission.' },
  { label: 'Medication Error', icon: CheckCircle2, reportable: true, reason: 'Errors in medication administration are high risk.' },
  { label: 'Behavioural Incident', icon: Users, reportable: false },
  { label: 'Restrictive Practice Used', icon: ShieldAlert, reportable: true, reason: 'Unauthorised or regulated restrictive practices are reportable.' },
  { label: 'Property Damage', icon: FileText, reportable: false },
  { label: 'Abuse or Neglect Allegation', icon: AlertTriangle, reportable: true, reason: 'All allegations of abuse or neglect must be reported within 24 hours.' },
  { label: 'Missing Person', icon: Search, reportable: true, reason: 'Participants missing from care are reportable.' },
  { label: 'Medical Emergency', icon: FileText, reportable: true, reason: 'Life-threatening situations requiring hospitalisation are reportable.' },
  { label: 'Other', icon: Info, reportable: false }
];

export function IncidentWizard({ participants, currentWorker, onClose, onSubmit }: IncidentWizardProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Incident>>({
    category: 'Other',
    isReportable: false,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    participantId: participants[0]?.id || '',
    participantName: participants[0]?.name || '',
    staffInvolved: [currentWorker.name],
    description: '',
    immediateActions: '',
    injuries: '',
    witnesses: '',
    severity: 'Medium',
    status: 'Submitted'
  });

  const currentCategory = CATEGORIES.find(c => c.label === formData.category);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    await onSubmit({
      ...formData,
      reportedAt: new Date().toISOString(),
      reportedBy: currentWorker.email,
    } as Omit<Incident, 'id'>);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 pb-4 flex justify-between items-start border-b border-navy/5">
          <div>
            <h2 className="text-2xl font-display font-black text-navy uppercase tracking-tight">Log Incident</h2>
            <p className="text-[10px] text-navy/40 font-black uppercase tracking-widest mt-1">Step {step} of 5</p>
          </div>
          <button onClick={onClose} className="p-2 bg-app-bg rounded-full text-navy/40 hover:text-navy">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold text-navy">What happened?</h3>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.label}
                      onClick={() => setFormData({ ...formData, category: cat.label, isReportable: cat.reportable })}
                      className={`p-4 rounded-2xl border text-left flex flex-col gap-3 transition-all ${
                        formData.category === cat.label 
                          ? 'border-gold bg-gold/5 shadow-sm' 
                          : 'border-navy/5 bg-app-bg hover:border-gold/30'
                      }`}
                    >
                      <cat.icon className={`w-5 h-5 ${formData.category === cat.label ? 'text-gold' : 'text-navy/20'}`} />
                      <span className="text-xs font-bold text-navy">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold text-navy">Incident Categorisation</h3>
                
                {formData.isReportable ? (
                  <div className="bg-red-50 border border-red-100 p-6 rounded-3xl space-y-4">
                    <div className="flex items-center gap-3 text-red-600">
                      <ShieldAlert className="w-8 h-8" />
                      <h4 className="text-lg font-black uppercase tracking-tight leading-none">REPORTABLE INCIDENT</h4>
                    </div>
                    <p className="text-sm text-red-700 font-bold leading-relaxed">
                      This category is classified as reportable under NDIS rules. You MUST notify the NDIS Commission within 24 hours.
                    </p>
                    <div className="bg-white/50 p-4 rounded-xl border border-red-100/50">
                       <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mb-1">Why?</p>
                       <p className="text-xs text-red-700">{currentCategory?.reason}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-100 p-6 rounded-3xl space-y-4">
                    <div className="flex items-center gap-3 text-green-600">
                      <CheckCircle2 className="w-8 h-8" />
                      <h4 className="text-lg font-black uppercase tracking-tight leading-none">INTERNAL INCIDENT</h4>
                    </div>
                    <p className="text-sm text-green-700 font-bold leading-relaxed">
                      This is an internal incident. Log the details here and notify your Team Leader immediately.
                    </p>
                  </div>
                )}

                <div className="bg-app-bg p-6 rounded-3xl space-y-4 border border-navy/5">
                   <h4 className="text-[10px] font-black text-navy/30 uppercase tracking-widest">Select Severity</h4>
                   <div className="grid grid-cols-4 gap-2">
                     {['Low', 'Medium', 'High', 'Critical'].map((s) => (
                       <button
                         key={s}
                         onClick={() => setFormData({ ...formData, severity: s as any })}
                         className={`py-2 rounded-xl text-[10px] font-black border transition-all ${
                           formData.severity === s 
                             ? 'bg-navy border-navy text-white' 
                             : 'bg-white border-navy/5 text-navy/40 hover:border-gold'
                         }`}
                       >
                         {s}
                       </button>
                     ))}
                   </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-navy/30 mb-2 block tracking-widest">Date</label>
                    <div className="relative border border-navy/5 bg-app-bg rounded-2xl p-3 flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-navy/20" />
                      <input 
                        type="date" 
                        value={formData.date} 
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="bg-transparent text-sm font-bold text-navy outline-none w-full"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-navy/30 mb-2 block tracking-widest">Time</label>
                    <div className="relative border border-navy/5 bg-app-bg rounded-2xl p-3 flex items-center gap-3">
                      <ClockIcon className="w-4 h-4 text-navy/20" />
                      <input 
                        type="time" 
                        value={formData.time} 
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="bg-transparent text-sm font-bold text-navy outline-none w-full"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-navy/30 mb-2 block tracking-widest">Participant Involved</label>
                  <div className="relative border border-navy/5 bg-app-bg rounded-2xl p-3 flex items-center gap-3">
                    <User className="w-4 h-4 text-navy/20" />
                    <select 
                      value={formData.participantId} 
                      onChange={(e) => {
                        const p = participants.find(p => p.id === e.target.value);
                        setFormData({ ...formData, participantId: e.target.value, participantName: p?.name || '' });
                      }}
                      className="bg-transparent text-sm font-bold text-navy outline-none w-full"
                    >
                      {participants.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-navy/30 mb-2 block tracking-widest">Description of Incident</label>
                  <textarea 
                    value={formData.description} 
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-medium focus:border-gold outline-none h-32"
                    placeholder="Provide a clear, objective account of what happened..."
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-navy/30 mb-2 block tracking-widest">Immediate Actions Taken</label>
                  <textarea 
                    value={formData.immediateActions} 
                    onChange={(e) => setFormData({ ...formData, immediateActions: e.target.value })}
                    className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-medium focus:border-gold outline-none h-20"
                    placeholder="First aid, calling emergency services, separating parties..."
                  />
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-navy text-white p-6 rounded-3xl">
                   <div className="flex justify-between items-start mb-4">
                      <div>
                         <p className="text-[10px] font-black text-gold uppercase tracking-widest">Summary Review</p>
                         <h4 className="text-xl font-bold">{formData.category}</h4>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                        formData.isReportable ? 'bg-red-500' : 'bg-green-500'
                      }`}>
                         {formData.isReportable ? 'Reportable' : 'Internal'}
                      </div>
                   </div>
                   
                   <div className="space-y-4 text-sm text-white/70">
                      <div className="flex justify-between">
                         <span>Date/Time:</span>
                         <span className="text-white font-bold">{formData.date} at {formData.time}</span>
                      </div>
                      <div className="flex justify-between">
                         <span>Participant:</span>
                         <span className="text-white font-bold">{formData.participantName}</span>
                      </div>
                      <div className="border-t border-white/10 pt-4">
                         <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Description</p>
                         <p className="text-xs text-white/80 italic leading-relaxed">{formData.description || 'No description provided.'}</p>
                      </div>
                   </div>
                </div>

                <div className="bg-app-bg p-6 rounded-3xl border border-navy/5 space-y-4">
                   <div className="flex items-center gap-3 text-gold">
                      <ShieldAlert className="w-6 h-6" />
                      <p className="text-xs font-bold text-navy leading-tight">
                        By submitting, you confirm this information is accurate and clinical evidence will be logged in the system.
                      </p>
                   </div>
                </div>
              </motion.div>
            )}
            {step === 5 && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-6">
                   <h3 className="text-lg font-bold text-navy">Digital Signature</h3>
                   <p className="text-[10px] text-navy/40 font-black uppercase tracking-widest mt-1">Formal Verification of Record</p>
                </div>
                
                <SignaturePad 
                  onSave={(signature) => {
                    setFormData({ ...formData, signatureUrl: signature, signedAt: new Date().toISOString(), signerName: currentWorker.name });
                    handleSubmit();
                  }} 
                />
                
                <p className="text-[9px] text-gray-400 text-center italic">
                  By signing, you confirm that the details provided are accurate and complete to the best of your knowledge.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-8 pt-4 bg-app-bg flex justify-between gap-4">
          {step > 1 ? (
            <button 
              onClick={handleBack}
              className="px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 border border-navy/10 text-navy hover:bg-white transition-all w-1/3"
            >
              <ChevronLeft className="w-5 h-5" /> Back
            </button>
          ) : (
             <div className="w-1/3" />
          )}

          {step < 5 ? (
            <button 
              onClick={handleNext}
              className="px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 bg-navy text-white hover:bg-navy/90 transition-all shadow-xl shadow-navy/20 w-1/2"
            >
              Next Step <ChevronRight className="w-5 h-5" />
            </button>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
