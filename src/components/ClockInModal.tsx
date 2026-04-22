import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Calendar, ChevronRight, X, AlertCircle, Camera } from 'lucide-react';
import { SelfieCapture } from './SelfieCapture';

const PRESET_SHIFTS = [
  { label: 'Morning (6am - 2pm)', start: '06:00', end: '14:00' },
  { label: 'Afternoon (2pm - 10pm)', start: '14:00', end: '22:00' },
  { label: 'Night (10pm - 6am)', start: '22:00', end: '06:00' },
];

export function ClockInModal({ 
  isOpen, 
  onClose, 
  onConfirm 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onConfirm: (start: string, end: string, selfie: string, location: { lat: number, lng: number }) => void 
}) {
  const [step, setStep] = useState<'time' | 'selfie'>('time');
  const [shiftStart, setShiftStart] = useState('');
  const [shiftEnd, setShiftEnd] = useState('');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const handleTimeSelection = (startStr: string, endStr: string) => {
    const today = new Date();
    const datePrefix = today.toISOString().split('T')[0];
    
    let start = `${datePrefix}T${startStr}:00`;
    let end = `${datePrefix}T${endStr}:00`;

    if (endStr < startStr) {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      end = `${tomorrow.toISOString().split('T')[0]}T${endStr}:00`;
    }

    setShiftStart(start);
    setShiftEnd(end);
    setStep('selfie');
  };

  const handleSelfieCapture = (photo: string, location: { lat: number, lng: number }) => {
    onConfirm(shiftStart, shiftEnd, photo, location);
    setStep('time'); // Reset for next time
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-navy flex justify-center">
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="app-container modal-dark overflow-y-auto"
          >
            <div className="p-8 h-full flex flex-col">
              <div className="flex justify-between items-start mb-12">
                <div className="flex flex-col gap-2">
                  <div className="w-16 h-16 bg-gold rounded-[2rem] flex items-center justify-center text-navy shadow-2xl shadow-gold/20">
                    {step === 'time' ? <Clock className="w-8 h-8" /> : <Camera className="w-8 h-8" />}
                  </div>
                  <h2 className="text-4xl font-black text-white tracking-tighter mt-4 leading-none">
                    {step === 'time' ? 'Provision Shift' : 'Identity Check'}
                  </h2>
                </div>
                <button onClick={onClose} className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {step === 'time' ? (
                <div className="flex-1 flex flex-col">
                  {!useCustom ? (
                    <div className="space-y-4">
                      {PRESET_SHIFTS.map((shift, i) => (
                        <button
                          key={i}
                          onClick={() => handleTimeSelection(shift.start, shift.end)}
                          className="w-full h-24 flex items-center justify-between px-8 bg-white/5 border border-white/10 rounded-[2rem] group transition-all active:scale-[0.98] active:bg-gold active:border-gold"
                        >
                          <div className="text-left">
                            <span className="text-xl font-black text-white group-active:text-navy block leading-none mb-1">{shift.label.split(' (')[0]}</span>
                            <span className="text-xs font-bold text-white/40 group-active:text-navy/40 uppercase tracking-widest">{shift.label.split('(')[1].replace(')', '')}</span>
                          </div>
                          <ChevronRight className="w-6 h-6 text-white/20 group-active:text-navy/40" />
                        </button>
                      ))}
                      <button 
                        onClick={() => setUseCustom(true)}
                        className="w-full mt-10 py-6 text-xs font-black uppercase tracking-[0.2em] text-white/40 hover:text-gold transition-colors underline decoration-gold/50 underline-offset-8"
                      >
                        Manually Configure Times
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-8 flex-1">
                      <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-4">Engage At</label>
                          <input 
                            type="time" 
                            value={customStart}
                            onChange={(e) => setCustomStart(e.target.value)}
                            className="large-input bg-white/10 text-white border-white/10 h-20 text-center text-2xl"
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-4">Terminate At</label>
                          <input 
                            type="time" 
                            value={customEnd}
                            onChange={(e) => setCustomEnd(e.target.value)}
                            className="large-input bg-white/10 text-white border-white/10 h-20 text-center text-2xl"
                          />
                        </div>
                      </div>
                      
                      <div className="bg-gold/5 p-6 rounded-[2rem] border border-gold/10 flex gap-4">
                        <AlertCircle className="w-6 h-6 text-gold shrink-0" />
                        <p className="text-xs text-white/60 font-bold leading-relaxed uppercase tracking-wider">
                          Protocol engine will generate hourly slots for the entire session.
                        </p>
                      </div>
                      
                      <div className="mt-auto flex flex-col gap-4">
                        <button 
                          disabled={!customStart || !customEnd}
                          onClick={() => handleTimeSelection(customStart, customEnd)}
                          className="w-full bg-gold text-navy h-20 rounded-3xl font-black text-xs tracking-[0.2em] hover:scale-105 transition-all shadow-2xl shadow-gold/20 disabled:opacity-50 disabled:scale-100"
                        >
                          COMMENCE VERIFICATION
                        </button>
                        <button 
                          onClick={() => setUseCustom(false)}
                          className="w-full py-4 text-[10px] font-black text-white/30 uppercase tracking-widest hover:text-white transition-all"
                        >
                          CANCEL CUSTOM PROVISION
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1">
                  <SelfieCapture onCapture={handleSelfieCapture} label="ENGAGE SHIFT" />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
