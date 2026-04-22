import React, { useState } from 'react';
import { Calculator, DollarSign, Clock, Calendar, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { NDIS_PRICE_LIST } from '../constants';

export function SCHADSCalculator() {
  const [level, setLevel] = useState('2.1');
  const [hours, setHours] = useState('8');
  const [dayType, setDayType] = useState('Weekday');
  const [timeType, setTimeType] = useState('Daytime');
  const [calculatedPay, setCalculatedPay] = useState<number | null>(null);

  // Simplified MOCK SCHADS rates base (Level 2.1 base is approx $31.75 as of recent, adjusted to make sense in demo)
  const baseRates: Record<string, number> = {
    '1.1': 25.40,
    '2.1': 31.75,
    '2.2': 33.10,
    '3.1': 35.50,
    '4.1': 39.20
  };

  const multipliers: Record<string, Record<string, number>> = {
    'Weekday': { 'Daytime': 1, 'Evening': 1.125, 'Night': 1.15 },
    'Saturday': { 'Daytime': 1.5, 'Evening': 1.5, 'Night': 1.5 },
    'Sunday': { 'Daytime': 2.0, 'Evening': 2.0, 'Night': 2.0 },
    'Public Holiday': { 'Daytime': 2.5, 'Evening': 2.5, 'Night': 2.5 }
  };

  const handleCalculate = () => {
    const base = baseRates[level] || 31.75;
    const mult = multipliers[dayType]?.[timeType] || 1;
    const hrs = parseFloat(hours) || 0;
    setCalculatedPay(base * mult * hrs);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-[3rem] p-8 shadow-2xl border border-white max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-gold rounded-2xl flex items-center justify-center shadow-lg shadow-gold/20">
          <Calculator className="w-6 h-6 text-navy" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-navy uppercase tracking-tight">SCHADS Calculator</h2>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-navy/40 mt-1">Award Rate & Compliance Engine</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-4 text-sm font-black uppercase text-navy/60">
          <label className="block">
            Classification Level
            <select 
              value={level} 
              onChange={(e) => setLevel(e.target.value)}
              className="mt-2 w-full p-4 rounded-2xl bg-navy/5 border-none focus:ring-2 focus:ring-gold outline-none text-navy"
            >
              <option value="1.1">Level 1.1</option>
              <option value="2.1">Level 2.1 (Standard SW)</option>
              <option value="2.2">Level 2.2</option>
              <option value="3.1">Level 3.1 (Team Leader)</option>
              <option value="4.1">Level 4.1</option>
            </select>
          </label>

          <label className="block">
            Hours Worked
            <input 
              type="number" 
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-2 w-full p-4 rounded-2xl bg-navy/5 border-none focus:ring-2 focus:ring-gold outline-none text-navy"
            />
          </label>
        </div>

        <div className="space-y-4 text-sm font-black uppercase text-navy/60">
          <label className="block">
            Day Type
            <select 
              value={dayType}
              onChange={(e) => setDayType(e.target.value)}
              className="mt-2 w-full p-4 rounded-2xl bg-navy/5 border-none focus:ring-2 focus:ring-gold outline-none text-navy"
            >
              {Object.keys(multipliers).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>

          <label className="block">
            Time/Shift Type
            <select 
              value={timeType}
              onChange={(e) => setTimeType(e.target.value)}
              className="mt-2 w-full p-4 rounded-2xl bg-navy/5 border-none focus:ring-2 focus:ring-gold outline-none text-navy"
            >
              {Object.keys(multipliers[dayType] || multipliers['Weekday']).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
      </div>

      <button 
        onClick={handleCalculate}
        className="w-full py-5 bg-navy text-white rounded-2xl font-black uppercase tracking-widest hover:bg-gold hover:text-navy transition-all flex items-center justify-center gap-3 shadow-xl"
      >
        <Zap className="w-5 h-5" /> Calculate Compliant Wage
      </button>

      {calculatedPay !== null && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Estimated Gross Pay</p>
              <p className="text-3xl font-black text-green-700">${calculatedPay.toFixed(2)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-green-700/60 uppercase tracking-widest">Base line: ${baseRates[level]?.toFixed(2)}/hr</p>
            <p className="text-[10px] font-bold text-green-700/60 uppercase tracking-widest">Multiplier: x{(multipliers[dayType]?.[timeType] || 1).toFixed(2)}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
