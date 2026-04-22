import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  FileText, 
  Search, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  History,
  Pill,
  Activity,
  History as HistoryIcon
} from 'lucide-react';
import { ShiftSummary } from '../types';
import { LastShiftPanelPremium } from './PremiumShiftView';

interface ShiftHistoryViewProps {
  history: any[];
  onBack: () => void;
}

export function ShiftHistoryView({ history, onBack }: ShiftHistoryViewProps) {
  const [selectedShift, setSelectedShift] = useState<ShiftSummary | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = history.filter(shift => 
    shift.participantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shift.date?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-4 bg-white border border-navy/10 rounded-3xl text-navy/40 hover:text-gold hover:border-gold transition-all shadow-xl shadow-navy/5 group"
          >
            <ArrowRight className="w-6 h-6 rotate-180 transition-transform group-hover:-translate-x-1" />
          </button>
          <div>
            <h2 className="text-4xl font-black text-navy font-display tracking-tight uppercase">Audit Archives</h2>
            <p className="text-navy/30 text-[10px] font-black uppercase tracking-[0.4em] mt-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500/40" /> Verified Shift Transaction Logs
            </p>
          </div>
        </div>

        <div className="relative w-full md:w-96">
          <input 
            type="text" 
            placeholder="SEARCH RECORDS..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-navy/5 p-5 rounded-[2rem] pl-16 text-xs font-black uppercase tracking-widest text-navy outline-none focus:border-gold transition-all shadow-xl shadow-navy/2"
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-navy/10" />
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:gap-12 min-h-[60vh]">
        {/* Left Column: List */}
        <div className="lg:col-span-5 space-y-4 max-h-[70vh] overflow-y-auto pr-4 custom-scrollbar px-1">
          {filteredHistory.length > 0 ? (
            filteredHistory.map((shift, i) => (
              <motion.div 
                key={shift.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedShift(shift as ShiftSummary)}
                className={`p-8 rounded-[2.5rem] border transition-all cursor-pointer group relative overflow-hidden ${
                  selectedShift?.id === shift.id 
                    ? 'bg-navy border-navy shadow-2xl shadow-navy/20' 
                    : 'bg-white border-navy/5 hover:border-gold/30 shadow-xl shadow-navy/2'
                }`}
              >
                {selectedShift?.id === shift.id && (
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                     <FileText className="w-24 h-24 text-white" />
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex flex-col">
                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${selectedShift?.id === shift.id ? 'text-gold' : 'text-navy/20'}`}>
                      {shift.date}
                    </span>
                    <h3 className={`font-black text-xl tracking-tight uppercase ${selectedShift?.id === shift.id ? 'text-white' : 'text-navy'}`}>
                      {shift.participantName || 'Todd Harris'}
                    </h3>
                  </div>
                  <div className={`p-3 rounded-2xl transition-all ${selectedShift?.id === shift.id ? 'bg-white/10' : 'bg-navy/[0.02]'}`}>
                    <Calendar className={`w-5 h-5 ${selectedShift?.id === shift.id ? 'text-gold' : 'text-navy/10'}`} />
                  </div>
                </div>
                
                <div className="flex items-center gap-6 relative z-10">
                  <div className="flex items-center gap-2">
                     <Pill className={`w-3 h-3 ${selectedShift?.id === shift.id ? 'text-gold' : 'text-navy/20'}`} />
                     <span className={`text-[10px] font-black uppercase tracking-widest ${selectedShift?.id === shift.id ? 'text-blue-100' : 'text-navy/40'}`}>
                       {shift.meds?.length || 0} Clinical
                     </span>
                  </div>
                  <div className="flex items-center gap-2">
                     <Activity className={`w-3 h-3 ${selectedShift?.id === shift.id ? 'text-gold' : 'text-navy/20'}`} />
                     <span className={`text-[10px] font-black uppercase tracking-widest ${selectedShift?.id === shift.id ? 'text-blue-100' : 'text-navy/40'}`}>
                       {shift.behaviours?.length || 0} Events
                     </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-navy/[0.01] p-20 rounded-[3rem] border-2 border-dashed border-navy/5 text-center flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-navy/2">
                <HistoryIcon className="w-10 h-10 text-navy/10" />
              </div>
              <p className="text-navy/40 font-black uppercase tracking-widest text-[10px]">No historical records detected.</p>
            </div>
          )}
        </div>

        {/* Right Column: Detailed Summary */}
        <div className="lg:col-span-7 mt-8 lg:mt-0">
          <AnimatePresence mode="wait">
            {selectedShift ? (
              <motion.div 
                key={selectedShift.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="sticky top-0"
              >
                 <LastShiftPanelPremium summary={selectedShift} />
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-white/40 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-navy/5 p-20 text-center">
                 <div className="w-24 h-24 bg-white/80 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-2xl shadow-navy/5 animate-pulse">
                    <FileText className="w-12 h-12 text-navy/5" />
                 </div>
                 <h4 className="text-2xl font-black text-navy/10 uppercase tracking-tighter">Select Audit Record</h4>
                 <p className="text-[10px] text-navy/10 font-bold uppercase tracking-[0.3em] mt-3">Ready for Historical Analytics</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
