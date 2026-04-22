import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';

interface BottomSheetSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  options: string[];
  selectedOption: string;
  onSelect: (option: string) => void;
}

export function BottomSheetSelector({
  isOpen,
  onClose,
  title,
  options,
  selectedOption,
  onSelect
}: BottomSheetSelectorProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="bottom-sheet z-[1000]">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="bottom-sheet-overlay"
          />
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bottom-sheet-content"
          >
            <div className="w-12 h-1.5 bg-navy/10 rounded-full mx-auto mb-8" />
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-navy tracking-tight">{title}</h3>
              <button onClick={onClose} className="p-2 bg-navy/5 rounded-full text-navy/40">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pb-8 custom-scrollbar">
              {options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    onSelect(opt);
                    onClose();
                  }}
                  className={`w-full p-6 h-20 rounded-[1.5rem] flex items-center justify-between transition-all border-2 ${
                    selectedOption === opt 
                      ? 'bg-navy text-white border-navy shadow-xl shadow-navy/20' 
                      : 'bg-app-bg border-transparent text-navy hover:border-navy/10'
                  }`}
                >
                  <span className="font-bold text-lg">{opt}</span>
                  {selectedOption === opt && <Check className="w-6 h-6 text-gold" />}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
