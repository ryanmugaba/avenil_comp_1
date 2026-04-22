import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Loader2, Sparkles, X, Check } from 'lucide-react';

interface VoiceLoggerProps {
  onLogEntry: (category: string, text: string) => void;
}

export function VoiceLogger({ onLogEntry }: VoiceLoggerProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedCategory, setParsedCategory] = useState<string | null>(null);
  const [parsedText, setParsedText] = useState<string | null>(null);

  // Simulated recording and processing since browser Web Speech API may not be consistently available in iframe
  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      processAudio();
    } else {
      setIsRecording(true);
      setTranscript('');
      setParsedCategory(null);
      setParsedText(null);
      
      // Simulate real-time speech transcription
      setTimeout(() => setTranscript('Participant was '), 1000);
      setTimeout(() => setTranscript('Participant was slightly agitated '), 2000);
      setTimeout(() => setTranscript('Participant was slightly agitated but settled after being offered a cup of tea.'), 3500);
    }
  };

  const processAudio = async () => {
    setIsProcessing(true);
    
    // Simulate AI categorizing the transcript
    await new Promise(r => setTimeout(r, 1500));
    
    setParsedCategory('Behaviour');
    setParsedText('Participant exhibited mild agitation. De-escalated successfully using redirection (offered a cup of tea).');
    setIsProcessing(false);
  };

  const handleSave = () => {
    if (parsedCategory && parsedText) {
      onLogEntry(parsedCategory, parsedText);
      setParsedCategory(null);
      setParsedText(null);
      setTranscript('');
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {(isRecording || isProcessing || parsedText) && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="bg-navy p-6 rounded-3xl shadow-2xl border border-white/10 w-80 mb-2 relative overflow-hidden"
          >
            {isRecording && <div className="absolute inset-0 bg-red-500/5 animate-pulse" />}
            
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-2">
                  <Sparkles className="w-3 h-3" /> Voice AI Engine
                </h4>
                {isRecording && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
              </div>

              {isRecording && (
                <p className="text-sm font-bold text-white/80 min-h-[3rem] italic">
                  "{transcript}"
                </p>
              )}

              {isProcessing && (
                <div className="flex items-center gap-3 text-white/60 text-xs font-bold uppercase tracking-widest">
                  <Loader2 className="w-4 h-4 animate-spin text-gold" />
                  Synthesizing clinical entity...
                </div>
              )}

              {parsedText && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                    <span className="text-[9px] font-black uppercase tracking-widest text-gold mb-1 block">Category: {parsedCategory}</span>
                    <p className="text-xs text-white/80 leading-relaxed font-medium">{parsedText}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setParsedText(null)}
                      className="flex-1 py-3 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      onClick={handleSave}
                      className="flex-1 py-3 rounded-xl bg-gold text-navy hover:bg-white hover:text-navy text-[10px] font-black uppercase tracking-widest transition-all flex justify-center items-center gap-2 shadow-lg shadow-gold/20"
                    >
                      Commit <Check className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={handleToggleRecording}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95 ${
          isRecording 
            ? 'bg-red-500 text-white animate-pulse' 
            : 'bg-gold text-navy shadow-gold/30 hover:shadow-gold/50'
        }`}
      >
        {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-6 h-6" />}
      </button>
    </div>
  );
}
