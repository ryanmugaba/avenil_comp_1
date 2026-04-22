import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  Clock,
  Info,
  DollarSign
} from 'lucide-react';
import { NDIS_PRICE_LIST } from '../constants';

export function BillingView() {
  const [formData, setFormData] = useState({
    itemCode: '01_011_0107_1_1',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '11:00',
    dayOfWeek: new Date().toLocaleDateString('en-AU', { weekday: 'long' })
  });
  const [validationResult, setValidationResult] = useState<any>(null);

  const calculateHours = (start: string, end: string) => {
    const s = new Date(`2000-01-01T${start}`);
    const e = new Date(`2000-01-01T${end}`);
    let diff = (e.getTime() - s.getTime()) / (1000 * 60 * 60);
    if (diff < 0) diff += 24; // Handle overnight shifts
    return diff;
  };

  const handleValidate = () => {
    const selectedItem = NDIS_PRICE_LIST.find(i => i.code === formData.itemCode);
    const day = formData.dayOfWeek;
    const hours = calculateHours(formData.startTime, formData.endTime);
    
    // Simple logic for Evening
    const isEvening = formData.startTime >= '20:00' || formData.endTime > '20:00';
    
    let expectedDayType: any = 'Weekday';
    if (day === 'Saturday') expectedDayType = 'Saturday';
    else if (day === 'Sunday') expectedDayType = 'Sunday';
    
    let expectedTimeType: any = 'Daytime';
    if (isEvening) expectedTimeType = 'Evening';

    const errors: string[] = [];
    let suggestedItem = null;

    if (selectedItem) {
      if (selectedItem.dayType !== expectedDayType) {
        errors.push(`Incorrect Day: You are using a ${selectedItem.dayType} item for a ${day} shift.`);
        suggestedItem = NDIS_PRICE_LIST.find(i => i.dayType === expectedDayType && i.category === selectedItem.category);
      } else if (selectedItem.timeType !== expectedTimeType && expectedTimeType === 'Evening') {
        errors.push(`Incorrect Time: This shift should use an Evening rate (starts/ends after 8:00 PM).`);
        suggestedItem = NDIS_PRICE_LIST.find(i => i.dayType === expectedDayType && i.timeType === 'Evening' && i.category === selectedItem.category);
      }
    }

    if (errors.length > 0) {
      setValidationResult({
        isValid: false,
        errors,
        suggestion: suggestedItem,
        total: suggestedItem ? (suggestedItem.rate * hours).toFixed(2) : '0.00'
      });
    } else {
      setValidationResult({
        isValid: true,
        item: selectedItem,
        hours,
        total: selectedItem ? (selectedItem.rate * hours).toFixed(2) : '0.00'
      });
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-black text-navy uppercase tracking-tight">Billing & Claims</h2>
          <p className="text-navy/40 text-xs font-bold uppercase tracking-widest mt-1">Price Guide Alignment Tools</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Validator Form */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-navy/5 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-4">
             <div className="w-10 h-10 bg-app-bg rounded-xl flex items-center justify-center text-navy">
                <Calculator className="w-5 h-5" />
             </div>
             <h3 className="text-lg font-bold text-navy">Price Guide Validator</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Support Item Number</label>
              <select 
                value={formData.itemCode}
                onChange={(e) => setFormData({...formData, itemCode: e.target.value})}
                className="w-full bg-app-bg border-none rounded-xl px-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
              >
                {NDIS_PRICE_LIST.map(item => (
                  <option key={item.code} value={item.code}>{item.code} - {item.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date of Service</label>
                 <input 
                   type="date" 
                   value={formData.date}
                   onChange={(e) => {
                     const d = new Date(e.target.value);
                     setFormData({
                       ...formData, 
                       date: e.target.value,
                       dayOfWeek: d.toLocaleDateString('en-AU', { weekday: 'long' })
                     });
                   }}
                   className="w-full bg-app-bg border-none rounded-xl px-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                 />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Day of Week</label>
                 <input 
                   disabled
                   type="text" 
                   value={formData.dayOfWeek}
                   className="w-full bg-app-bg border-none rounded-xl px-4 py-4 text-sm font-bold text-navy/40 outline-none"
                 />
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start Time</label>
                 <input 
                   type="time" 
                   value={formData.startTime}
                   onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                   className="w-full bg-app-bg border-none rounded-xl px-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                 />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">End Time</label>
                 <input 
                   type="time" 
                   value={formData.endTime}
                   onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                   className="w-full bg-app-bg border-none rounded-xl px-4 py-4 text-sm font-bold text-navy focus:ring-2 focus:ring-gold outline-none"
                 />
               </div>
            </div>
          </div>

          <button 
            onClick={handleValidate}
            className="w-full bg-navy text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-navy/90 transition-all shadow-xl shadow-navy/20"
          >
            <Search className="w-5 h-5" />
            VALIDATE ENTRY
          </button>
        </div>

        {/* Validation Output */}
        <div className="flex flex-col gap-4">
           {!validationResult ? (
             <div className="flex flex-col items-center justify-center h-full border-2 border-dashed border-navy/10 rounded-[2.5rem] p-12 text-center">
                <div className="w-16 h-16 bg-navy/5 rounded-full flex items-center justify-center text-navy/20 mb-4">
                   <ShieldCheck className="w-8 h-8" />
                </div>
                <p className="text-navy/40 font-bold uppercase tracking-widest text-sm">Enter shift details to begin audit</p>
             </div>
           ) : (
             <motion.div 
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className={`p-8 rounded-[2.5rem] h-full flex flex-col justify-between border ${
                 validationResult.isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
               }`}
             >
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    {validationResult.isValid ? (
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-red-600" />
                    )}
                    <h3 className={`text-xl font-bold ${validationResult.isValid ? 'text-green-800' : 'text-red-800'}`}>
                      {validationResult.isValid ? 'Perfect Match' : 'Validation Error'}
                    </h3>
                  </div>

                  {validationResult.isValid ? (
                    <div className="space-y-4">
                       <p className="text-green-700 font-medium">This support item is correct for the specified date and time.</p>
                       <div className="bg-white p-6 rounded-2xl border border-green-200 space-y-4">
                          <div className="flex justify-between border-b border-green-50 pb-3">
                             <span className="text-[10px] font-black text-green-900/40 uppercase tracking-widest">Rate</span>
                             <span className="text-sm font-bold text-green-900">${validationResult.item.rate} / hr</span>
                          </div>
                          <div className="flex justify-between border-b border-green-50 pb-3">
                             <span className="text-[10px] font-black text-green-900/40 uppercase tracking-widest">Duration</span>
                             <span className="text-sm font-bold text-green-900">{validationResult.hours} hours</span>
                          </div>
                          <div className="flex justify-between items-center pt-2">
                             <span className="text-[10px] font-black text-green-900/60 uppercase tracking-widest">Total Amount</span>
                             <span className="text-3xl font-display font-black text-green-900">${validationResult.total}</span>
                          </div>
                       </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                       <div className="space-y-2">
                          {validationResult.errors.map((err: string, i: number) => (
                            <p key={i} className="text-red-700 font-bold flex gap-2">
                               <span className="block w-1 h-auto bg-red-300 rounded-full" />
                               {err}
                            </p>
                          ))}
                       </div>

                       {validationResult.suggestion && (
                         <div className="bg-white p-6 rounded-2xl border border-red-200">
                            <h4 className="text-[10px] font-black text-red-900/40 uppercase tracking-widest mb-3">Recommended Item</h4>
                            <div className="flex items-center justify-between mb-4">
                               <div>
                                  <p className="font-black text-red-900 text-lg leading-tight">{validationResult.suggestion.code}</p>
                                  <p className="text-[10px] text-red-700/60 font-bold uppercase">{validationResult.suggestion.name}</p>
                               </div>
                               <div className="text-right">
                                  <p className="text-xs text-red-400 font-bold uppercase">Rate</p>
                                  <p className="font-black text-red-900">${validationResult.suggestion.rate}/hr</p>
                               </div>
                            </div>
                            <button 
                              onClick={() => {
                                setFormData({...formData, itemCode: validationResult.suggestion.code});
                                setValidationResult(null);
                              }}
                              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 transition-all"
                            >
                               CORRECT LINE ITEM
                               <ArrowRight className="w-4 h-4" />
                            </button>
                         </div>
                       )}
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center gap-3 text-[10px] font-bold text-navy/30 uppercase tracking-widest border-t border-navy/5 pt-6">
                   <Info className="w-3 h-3" />
                   Validation against SCHADS v2.1 (current)
                </div>
             </motion.div>
           )}
        </div>
      </div>
      
      {/* Price List Reference */}
      <div className="bg-white rounded-[2.5rem] border border-navy/5 p-8 overflow-hidden shadow-sm">
         <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-app-bg rounded-xl flex items-center justify-center text-navy">
                  <DollarSign className="w-5 h-5" />
               </div>
               <h3 className="text-lg font-bold text-navy">Quick Reference Guide</h3>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-app-bg rounded-xl border border-navy/5">
                <Calendar className="w-4 h-4 text-navy/40" />
                <span className="text-[10px] font-black text-navy uppercase tracking-widest">Effective 1 July 2024</span>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-navy/5">
                     <th className="pb-4 text-[10px] font-black text-navy/40 uppercase tracking-widest">Line Item</th>
                     <th className="pb-4 text-[10px] font-black text-navy/40 uppercase tracking-widest">Description</th>
                     <th className="pb-4 text-[10px] font-black text-navy/40 uppercase tracking-widest">Category</th>
                     <th className="pb-4 text-[10px] font-black text-navy/40 uppercase tracking-widest">Day / Time</th>
                     <th className="pb-4 text-[10px] font-black text-navy/40 uppercase tracking-widest text-right">Price Cap</th>
                  </tr>
               </thead>
               <tbody>
                  {NDIS_PRICE_LIST.map(item => (
                    <tr key={item.code} className="border-b border-navy/5 last:border-0 group">
                       <td className="py-4 font-black text-xs text-navy group-hover:text-gold transition-colors">{item.code}</td>
                       <td className="py-4 text-xs font-bold text-navy/60">{item.name}</td>
                       <td className="py-4">
                          <span className="px-2 py-1 bg-app-bg text-navy/40 text-[9px] font-black uppercase rounded border border-navy/5">
                             {item.category}
                          </span>
                       </td>
                       <td className="py-4">
                          <div className="flex items-center gap-1.5">
                             <span className="text-[10px] font-bold text-navy/60">{item.dayType}</span>
                             <span className="text-[10px] text-navy/20">|</span>
                             <span className="text-[10px] font-bold text-navy/40">{item.timeType}</span>
                          </div>
                       </td>
                       <td className="py-4 text-right">
                          <span className="text-sm font-black text-navy">${item.rate}</span>
                          <span className="text-[10px] text-navy/40 font-bold">/hr</span>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}
