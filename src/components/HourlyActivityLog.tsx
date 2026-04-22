import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { HourlyActivity } from '../types';
import { BottomSheetSelector } from './BottomSheetSelector';

interface HourlyActivityLogProps {
  activities: HourlyActivity[];
  onChange: (index: number, activity: string) => void;
  options: string[];
}

export function HourlyActivityLog({ activities, onChange, options }: HourlyActivityLogProps) {
  const [activeSelector, setActiveSelector] = useState<number | null>(null);
  
  const completedCount = activities.filter(a => a.activity).length;
  const progress = activities.length > 0 ? (completedCount / activities.length) * 100 : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <div className="flex-1">
          <h3 className="text-2xl font-black text-navy tracking-tight">Activity Log</h3>
          <p className="text-[10px] text-navy/40 font-black uppercase tracking-widest mt-1">Shift Progress Monitoring</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 justify-end mb-1">
             <span className="text-xs font-black text-navy">{completedCount} / {activities.length}</span>
             <div className="w-16 h-1 bg-navy/5 rounded-full overflow-hidden">
                <div className="h-full bg-gold" style={{ width: `${progress}%` }} />
             </div>
          </div>
          <p className="text-[8px] font-black text-navy/20 uppercase tracking-widest">Logged Hours</p>
        </div>
      </div>

      <div className="space-y-3">
        {activities.map((log, index) => (
          <button 
            key={index}
            onClick={() => setActiveSelector(index)}
            className={`w-full h-24 p-6 rounded-[2rem] border-2 flex items-center justify-between transition-all active:scale-[0.98] ${
              log.activity 
                ? 'bg-white border-gold/30 shadow-xl shadow-gold/5' 
                : 'bg-navy/[0.02] border-navy/5'
            }`}
          >
            <div className="flex items-center gap-6">
              <div className={`w-12 h-12 rounded-[1.2rem] flex items-center justify-center transition-all ${
                log.activity ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'bg-navy text-white opacity-20'
              }`}>
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-black text-navy/30 uppercase tracking-widest block mb-0.5">{log.hour} Interval</span>
                {log.activity ? (
                  <span className="text-lg font-black text-navy">{log.activity}</span>
                ) : (
                  <span className="text-lg font-black text-navy/20 italic">Awaiting Log...</span>
                )}
              </div>
            </div>
            
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${log.activity ? 'bg-green-500 text-white' : 'text-navy/10'}`}>
              {log.activity ? <CheckCircle2 className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </div>
          </button>
        ))}
      </div>

      {activities.length === 0 && (
        <div className="py-20 text-center bg-navy/[0.02] rounded-[3rem] border-2 border-dashed border-navy/5 flex flex-col items-center gap-4">
           <AlertCircle className="w-12 h-12 text-navy/10" />
           <p className="text-xs font-black text-navy/20 uppercase tracking-[0.2em] max-w-[200px] leading-loose">
              Shift protocol offline. Provision session to enable activity engine.
           </p>
        </div>
      )}

      {/* Bottom Sheet for Activity Selection */}
      <BottomSheetSelector 
        isOpen={activeSelector !== null}
        onClose={() => setActiveSelector(null)}
        title={activeSelector !== null ? `Log ${activities[activeSelector].hour}` : 'Select Activity'}
        options={[...options, 'Other...']}
        selectedOption={activeSelector !== null ? (options.includes(activities[activeSelector].activity) ? activities[activeSelector].activity : 'Other...') : ''}
        onSelect={(opt) => {
          if (activeSelector !== null) {
            if (opt === 'Other...') {
              const custom = prompt("Enter activity details:");
              if (custom) onChange(activeSelector, custom);
            } else {
              onChange(activeSelector, opt);
            }
          }
        }}
      />
    </div>
  );
}
