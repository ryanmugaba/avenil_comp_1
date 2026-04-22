import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Clock, 
  MapPin,
  Clock3,
  Coffee,
  Moon,
  Zap,
  Plus,
  X,
  ShieldCheck
} from 'lucide-react';
import { RosterEntry, StaffMember, Participant } from '../types';
import { getRoster, getAllStaff, allocateShift } from '../services/db';

export function RosterView({ participants }: { participants: Participant[] }) {
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showAllocModal, setShowAllocModal] = useState<{ pId: string, date: string } | null>(null);
  const [allocForm, setAllocForm] = useState({ workerName: '', shiftType: 'Morning' as any });

  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    const rData = await getRoster();
    const sData = await getAllStaff();
    setRoster(rData as RosterEntry[]);
    setStaff(sData as StaffMember[]);
  };

  const handleAllocate = async () => {
    if (showAllocModal && allocForm.workerName) {
      await allocateShift({
        participantId: showAllocModal.pId,
        date: showAllocModal.date,
        workerName: allocForm.workerName,
        shiftType: allocForm.shiftType
      });
      loadData();
      setShowAllocModal(null);
    }
  };

  const daysAhead = 7;
  const days = Array.from({ length: daysAhead }, (_, i) => {
    const d = new Date(currentDate);
    d.setDate(currentDate.getDate() + i);
    return d;
  });

  const getShiftIcon = (type: string) => {
    switch (type) {
      case 'Morning': return <Clock3 className="w-3 h-3 text-orange-500" />;
      case 'Afternoon': return <Coffee className="w-3 h-3 text-gold" />;
      case 'Night': return <Moon className="w-3 h-3 text-blue-500" />;
      default: return <Zap className="w-3 h-3 text-gold" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Shift Roster</h2>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1">Practice Logistics & Assignments</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => {
             const d = new Date(currentDate);
             d.setDate(d.getDate() - 7);
             setCurrentDate(d);
           }} className="p-3 bg-white rounded-2xl border border-navy/5 hover:bg-app-bg transition-all">
              <ChevronLeft className="w-5 h-5" />
           </button>
           <button onClick={() => {
             const d = new Date(currentDate);
             d.setDate(d.getDate() + 7);
             setCurrentDate(d);
           }} className="p-3 bg-white rounded-2xl border border-navy/5 hover:bg-app-bg transition-all">
              <ChevronRight className="w-5 h-5" />
           </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-navy/5 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-app-bg border-b border-navy/5">
                <th className="p-6 text-[10px] font-black text-navy/40 uppercase tracking-widest min-w-[200px]">Participant</th>
                {days.map(day => (
                  <th key={day.toISOString()} className="p-6 text-[10px] font-black text-navy uppercase tracking-widest min-w-[160px] border-l border-navy/5">
                    <div className="flex flex-col">
                      <span className="text-navy/30">{day.toLocaleDateString('en-AU', { weekday: 'short' })}</span>
                      <span className="text-lg">{day.getDate()} {day.toLocaleDateString('en-AU', { month: 'short' })}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {participants.map(p => (
                <tr key={p.id} className="border-b border-navy/5 last:border-0">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center font-bold text-gold border border-gold/10">
                        {p.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-navy">{p.name}</p>
                        <p className="text-[10px] text-navy/40 font-black uppercase tracking-tight">Level {p.iddsiLevel.split(' ')[1] || '?'}</p>
                      </div>
                    </div>
                  </td>
                  {days.map(day => {
                    const dayStr = day.toISOString().split('T')[0];
                    const entry = roster.find(r => r.participantId === p.id && r.date === dayStr);
                    
                    return (
                      <td key={day.toISOString()} className="p-4 border-l border-navy/5 vertical-top h-32">
                        {entry ? (
                          <motion.div 
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-app-bg p-4 rounded-2xl border border-navy/5 space-y-3"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center border border-navy/5">
                                 <User className="w-3 h-3 text-navy/40" />
                              </div>
                              <span className="text-[11px] font-black text-navy uppercase truncate">{entry.workerName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-navy/40">
                               {getShiftIcon(entry.shiftType)}
                               <span className="text-[10px] font-bold">{entry.shiftType}</span>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => setShowAllocModal({ pId: p.id, date: dayStr })}
                               className="w-8 h-8 rounded-full border border-dashed border-navy/20 flex items-center justify-center text-navy/20 hover:border-gold hover:text-gold hover:bg-gold/5 transition-all"
                             >
                               <Plus className="w-4 h-4" />
                             </button>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showAllocModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowAllocModal(null)}
               className="absolute inset-0 bg-navy/80 backdrop-blur-md"
             />
             <motion.div 
               initial={{ scale: 0.95, y: 20 }}
               animate={{ scale: 1, y: 0 }}
               className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="bg-navy p-8 text-white flex justify-between items-center">
                   <div>
                      <h3 className="text-xl font-bold font-display uppercase tracking-tight">Allocate Shift</h3>
                      <p className="text-blue-200/40 text-[10px] font-black uppercase tracking-widest mt-1">Resource Assignment</p>
                   </div>
                   <button onClick={() => setShowAllocModal(null)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                      <X className="w-6 h-6" />
                   </button>
                </div>
                <div className="p-8 space-y-6">
                   <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-navy/40 ml-4">Support Worker</label>
                        <select 
                          value={allocForm.workerName}
                          onChange={(e) => setAllocForm(prev => ({ ...prev, workerName: e.target.value }))}
                          className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-bold outline-none"
                        >
                          <option value="">Select Staff...</option>
                          {staff.map(s => (
                            <option key={s.id} value={s.fullName}>{s.fullName}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-navy/40 ml-4">Shift Pattern</label>
                        <select 
                          value={allocForm.shiftType}
                          onChange={(e) => setAllocForm(prev => ({ ...prev, shiftType: e.target.value }))}
                          className="w-full bg-app-bg border border-navy/5 rounded-2xl p-4 text-sm font-bold outline-none"
                        >
                          <option>Morning</option>
                          <option>Afternoon</option>
                          <option>Night</option>
                          <option>Sleepover</option>
                        </select>
                      </div>
                   </div>

                   <button 
                     onClick={handleAllocate}
                     className="w-full bg-navy text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gold hover:text-navy transition-all shadow-xl shadow-navy/20"
                   >
                      Confirm Allocation
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
