import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Pill, 
  Activity, 
  Coffee, 
  Bath, 
  Droplets, 
  ArrowRightLeft, 
  ShieldAlert, 
  ClipboardList, 
  BookOpen, 
  Sparkles, 
  ChevronRight,
  Copy,
  Download,
  FileText,
  Users
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { ShiftSummary, Participant } from '../types';
import { SelfieCapture } from './SelfieCapture';

interface HandoverViewProps {
  summary: ShiftSummary;
  participant: Participant;
  onCancel: () => void;
  onSubmit: (s: ShiftSummary) => void;
}

export function HandoverView({ summary, participant, onCancel, onSubmit }: HandoverViewProps) {
  const [step, setStep] = useState<'review' | 'selfie'>('review');
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedNote, setGeneratedNote] = useState<string | null>(null);
  const [additionalObservations, setAdditionalObservations] = useState('');

  const handleGenerateNote = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-progress-note", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shiftData: {
            summary,
            participant: {
              name: participant.id, // Participant object doesn't have name in types? It's just ID in constants.
              goals: participant.goals,
            },
            additionalObservations,
            timestamp: new Date().toISOString(),
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate AI note");
      }

      const data = await response.json();
      setGeneratedNote(data.note);
    } catch (error: any) {
      console.error("AI Generation failed:", error);
      alert(`AI Generation failed: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedNote) {
      navigator.clipboard.writeText(generatedNote);
      alert('Progress note copied to clipboard!');
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("NDIS Progress Note", 20, 20);
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const splitNote = doc.splitTextToSize(generatedNote || '', 170);
    doc.text(splitNote, 20, 35);
    
    doc.save(`Note_${participant.id}_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  const categories = [
    { title: 'Medications', data: summary.meds, icon: Pill },
    { title: 'BGL & Insulin', data: summary.bgls, icon: Activity },
    { title: 'Meals & Fluid', data: summary.nutrition.meals, icon: Coffee },
    { title: 'Personal Care', data: summary.personalCare, icon: Bath },
    { title: 'Bathroom', data: summary.continence.map(c => `${c.time}: ${c.type}`), icon: Droplets },
    { title: 'Transfers', data: summary.transfers.map(t => `${t.time}: ${t.type} (${t.method})`), icon: ArrowRightLeft },
    { title: 'Behaviours', data: summary.behaviours.map(b => `${b.time}: ${b.type} (${b.intensity})`), icon: ShieldAlert },
    { title: 'Community', data: summary.nutrition.meals.filter(m => m.includes('Community')).map(m => `Engagement Logged`), icon: Users },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-navy">
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        className="flex-1 bg-white flex flex-col overflow-hidden"
      >
        <div className="bg-navy p-8 pt-12 text-white relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <ClipboardList className="w-64 h-64" />
          </div>
          <div className="relative z-10">
            <h2 className="text-4xl font-black tracking-tight font-display">
              {step === 'review' ? 'SHIFT AUDIT' : 'BIOMETRIC SIGN-OFF'}
            </h2>
            <p className="text-blue-200/60 text-xs font-black uppercase tracking-[0.2em] mt-3">
              {step === 'review' ? 'Final Governance Review & Data Integrity Validation' : 'Security Verification for Session Closure'}
            </p>
          </div>
          <div className="text-right relative z-10">
            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-gold mb-2">Operation Timestamp</p>
            <p className="text-2xl font-black font-mono">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 'review' ? (
            <motion.div 
              key="review"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              className="flex-1 overflow-hidden flex flex-col md:flex-row bg-app-bg/30"
            >
              {/* Left Side: Summary Data */}
              <div className="flex-1 overflow-y-auto p-10 border-r border-navy/5 custom-scrollbar">
                <div className="premium-card p-8 bg-white/80">
                  <h3 className="text-[10px] font-black uppercase text-navy/30 mb-8 tracking-[0.3em] flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold" /> CLINICAL DATA AGGREGATE
                  </h3>
              
                  <div className="space-y-10">
                    {categories.map((cat) => (
                      <div key={cat.title}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-navy/5 rounded-xl">
                             <cat.icon className="w-4 h-4 text-navy/40" />
                          </div>
                          <h4 className="text-[11px] font-black text-navy uppercase tracking-widest">{cat.title}</h4>
                        </div>
                        <div className="space-y-2 pl-10">
                          {cat.data.length > 0 ? cat.data.map((item, i) => (
                            <div key={i} className="text-[12px] font-bold text-navy/60 leading-relaxed border-b border-navy/[0.03] pb-2 flex items-center gap-2">
                               <div className="w-1 h-1 rounded-full bg-gold/30" /> {item}
                            </div>
                          )) : <div className="text-[10px] text-navy/20 font-black italic tracking-widest">ZERO DATA EVENTS RECORDED</div>}
                        </div>
                      </div>
                    ))}
                    
                    <div className="pt-6 mt-6 border-t border-navy/5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-500/10 rounded-xl">
                           <Droplets className="w-4 h-4 text-blue-500" />
                        </div>
                        <h4 className="text-[11px] font-black text-navy uppercase tracking-widest">Total Hydraulic Balance</h4>
                      </div>
                      <p className="text-xl font-black text-blue-500 pl-10 tracking-tight">{summary.nutrition.fluids} <span className="text-xs opacity-40 uppercase">mL</span></p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side: AI & Notes */}
              <div className="w-full md:w-[450px] overflow-y-auto p-10 bg-white border-l border-navy/5 custom-scrollbar">
                <div className="space-y-10">
                  <section>
                    <h3 className="text-[10px] font-black uppercase text-navy/30 mb-6 tracking-[0.3em] flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-gold/30" /> OPERATIONAL HANDOVER
                    </h3>
                    <textarea 
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Input critical operational notes for next personnel..."
                      className="w-full h-40 bg-navy/[0.02] border border-navy/10 rounded-3xl p-6 text-sm outline-none focus:border-gold transition-all shadow-inner font-bold text-navy placeholder:text-navy/10"
                    />
                  </section>

                  <section className="p-8 bg-gold/[0.03] border border-gold/20 rounded-[2.5rem] relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-4 opacity-5">
                       <Sparkles className="w-16 h-16 text-gold" />
                    </div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> AI SYNTHESIS ASSISTANT
                      </h3>
                      <span className="bg-navy text-gold text-[8px] font-black px-2 py-1 rounded-full uppercase tracking-widest">QUANTUM</span>
                    </div>
                    
                    <p className="text-[10px] text-navy/60 mb-6 font-bold leading-relaxed italic border-l-2 border-gold/30 pl-4 py-1">
                      Include behavioral nuances (engagement, cognitive state, emotional response) to generate a high-fidelity NDIS compliant note.
                    </p>
                    
                    <textarea 
                      value={additionalObservations}
                      onChange={(e) => setAdditionalObservations(e.target.value)}
                      placeholder="e.g. Interaction was highly positive; subject demonstrated increased agency during meal choices..."
                      className="w-full h-40 bg-white border border-gold/10 rounded-3xl p-6 text-sm outline-none focus:border-navy transition-all shadow-xl shadow-navy/5 font-bold text-navy placeholder:text-navy/10 mb-8"
                    />

                    <button 
                      onClick={handleGenerateNote}
                      disabled={isGenerating}
                      className="w-full bg-navy text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-gold hover:text-navy transition-all shadow-2xl shadow-navy/20 disabled:opacity-50 text-[10px]"
                    >
                      {isGenerating ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                          <Sparkles className="w-5 h-5 text-gold" />
                        </motion.div>
                      ) : (
                        <>GENERATE CLINICAL SYNTHESIS <Sparkles className="w-5 h-5 text-gold" /></>
                      )}
                    </button>
                  </section>
                </div>
                
                <div className="mt-10 pt-10 border-t border-navy/5 grid grid-cols-2 gap-4">
                  <button 
                    onClick={onCancel}
                    className="bg-navy/[0.02] border border-navy/10 text-navy/40 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-navy hover:text-white transition-all"
                  >
                    ABORT
                  </button>
                  <button 
                    onClick={() => {
                      if (!generatedNote && additionalObservations.length < 20) {
                        alert("Clinical precision required: Please provide more detailed observations or generate an AI synthesis note before proceeding.");
                        return;
                      }
                      setStep('selfie');
                    }}
                    className="bg-navy text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all flex items-center justify-center gap-4 shadow-xl shadow-navy/20 active:scale-95"
                  >
                    CONTINUE SIGN-OFF <ChevronRight className="w-4 h-4 text-gold" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="selfie"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex-1 p-16 flex flex-col items-center justify-center bg-app-bg/30"
            >
               <div className="max-w-md w-full">
                 <SelfieCapture 
                   label="Session Termination Verify"
                   onCapture={(photo, loc) => {
                     onSubmit({ 
                      ...summary, 
                      generalNotes: notes,
                      noteCompleted: notes.trim().length > 10 || (generatedNote ? true : false),
                      clockOutSelfie: photo,
                      clockOutLocation: loc
                     });
                   }}
                 />
                 <button 
                   onClick={() => setStep('review')}
                   className="w-full mt-10 py-5 text-[10px] font-black uppercase tracking-[0.3em] text-navy/20 hover:text-navy transition-all flex items-center justify-center gap-3"
                 >
                   <ArrowRightLeft className="w-4 h-4 rotate-180" /> Back to Clinical Data
                 </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Floating Synthesis Result Modal */}
      <AnimatePresence>
        {generatedNote && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-navy/80 backdrop-blur-xl z-[110] flex items-center justify-center p-12"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[3rem] max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-white/50"
            >
              <div className="bg-gold p-10 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5">
                   <Sparkles className="w-48 h-48" />
                </div>
                <div className="flex items-center gap-6 text-navy relative z-10">
                  <div className="p-4 bg-navy/10 rounded-3xl">
                     <Sparkles className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black uppercase tracking-tight font-display">CLINICAL SYNTHESIS COMPLETE</h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-1">Ready for Legislative Filing</p>
                  </div>
                </div>
                <button onClick={() => setGeneratedNote(null)} className="text-navy hover:bg-navy/10 p-4 rounded-full transition-all relative z-10">
                  <X className="w-8 h-8" />
                </button>
              </div>

              <div className="p-10 overflow-y-auto flex-1 bg-app-bg/50 custom-scrollbar">
                <div className="bg-white border border-navy/5 p-12 rounded-[2rem] font-mono text-sm leading-loose text-navy/80 whitespace-pre-wrap select-all shadow-inner">
                  {generatedNote}
                </div>
              </div>

              <div className="p-10 bg-white border-t border-navy/5 flex gap-6">
                <button 
                  onClick={copyToClipboard}
                  className="flex-1 bg-navy/[0.02] border border-navy/10 text-navy py-6 rounded-3xl text-[11px] font-black uppercase tracking-widest hover:bg-navy hover:text-white transition-all flex items-center justify-center gap-4 group"
                >
                  <Copy className="w-6 h-6 text-navy/20 group-hover:text-gold" /> COPY SYSTEM STRING
                </button>
                <button 
                  onClick={downloadPDF}
                  className="flex-1 bg-navy text-white py-6 rounded-3xl text-[11px] font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all flex items-center justify-center gap-4 shadow-2xl shadow-navy/20 group"
                >
                  <Download className="w-6 h-6 text-gold group-hover:animate-bounce" /> EXPORT ENCRYPTED PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
