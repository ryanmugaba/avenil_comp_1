import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Target, Calculator } from 'lucide-react';
import { BGL_SLIDING_SCALE } from '../constants';

export function BGLCalculatorInline({ onComplete }: { onComplete: (val: number, dose: string) => void }) {
  const [bgl, setBgl] = useState('');
  const [calculatedDose, setCalculatedDose] = useState<string | null>(null);

  const calculate = () => {
    const val = parseFloat(bgl);
    if (isNaN(val)) return;
    
    let dose = 'No insulin required';
    for (const range of BGL_SLIDING_SCALE) {
      if (val >= range.min && val <= range.max) {
        dose = range.dose;
        break;
      }
    }
    setCalculatedDose(dose);
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <input 
          type="number" 
          value={bgl}
          onChange={(e) => setBgl(e.target.value)}
          placeholder="ENTER BGL VALUE (mmol/L)"
          className="w-full bg-navy/5 border border-navy/10 p-5 rounded-2xl text-center text-2xl font-black text-navy outline-none focus:border-gold transition-all"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/20 font-black text-xs uppercase tracking-widest">mmol/L</div>
      </div>
      
      <button 
        onClick={calculate}
        className="w-full bg-navy text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-gold hover:text-navy transition-all shadow-xl shadow-navy/20"
      >
        <Calculator className="w-4 h-4" /> Run Sliding Scale Analysis
      </button>

      {calculatedDose && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-6 bg-gold/10 border border-gold/30 rounded-3xl text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-2 opacity-5">
            <Target className="w-12 h-12 text-gold" />
          </div>
          <p className="text-[10px] text-gold font-black uppercase tracking-[0.2em] mb-2">Protocol Requirement</p>
          <p className="text-xl font-black text-navy tracking-tight uppercase">{calculatedDose}</p>
          <button 
            onClick={() => onComplete(parseFloat(bgl), calculatedDose)}
            className="mt-6 w-full py-4 bg-navy text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-navy/80 transition-all shadow-lg"
          >
            EXECUTE DOSAGE & LOG
          </button>
        </motion.div>
      )}
    </div>
  );
}
