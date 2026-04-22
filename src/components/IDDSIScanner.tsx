import React, { useRef, useState, useEffect } from 'react';
import { Camera, Check, RefreshCw, X, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IDDSIScannerProps {
  onCapture: (photoDataUrl: string) => void;
  onClose: () => void;
  isAnalyzing?: boolean;
}

export function IDDSIScanner({ onCapture, onClose, isAnalyzing }: IDDSIScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, // Back camera for food
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Could not access camera. Please check permissions.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPhoto(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-navy modal-dark max-w-[500px] mx-auto w-full">
      <div className="p-8 h-full flex flex-col">
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center text-navy mb-4 shadow-xl">
              <Camera className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">
              IDDSI Compliance
            </h2>
            <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mt-2">Texture Verification Scan</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white/40">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 relative rounded-[3rem] overflow-hidden bg-white/5 border-2 border-white/10 shadow-inner mb-8">
          {!photo ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-48 h-48 border-2 border-dashed border-white/20 rounded-3xl" />
              </div>
              <div className="absolute bottom-8 left-0 right-0 px-8 text-center">
                 <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest bg-navy/60 backdrop-blur-md py-2 rounded-full border border-white/10">
                    Position food item within frame
                 </p>
              </div>
              <button
                onClick={capturePhoto}
                className="absolute bottom-12 left-1/2 -translate-x-1/2 w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-95 transition-all outline outline-[12px] outline-white/10"
              >
                <div className="w-14 h-14 bg-navy rounded-full flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </button>
            </>
          ) : (
            <div className="h-full relative">
              <img src={photo} alt="Food scan" className="w-full h-full object-cover" />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-navy/80 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center">
                  <Loader2 className="w-12 h-12 text-gold animate-spin mb-6" />
                  <motion.div 
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="space-y-2"
                  >
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">AI Analysis in Progress</h3>
                    <p className="text-[10px] text-white/40 font-black tracking-widest uppercase">Consulting clinical model v4.2</p>
                  </motion.div>
                </div>
              )}
            </div>
          )}
        </div>

        {!isAnalyzing && photo && (
          <div className="space-y-4">
            <button
              onClick={() => onCapture(photo)}
              className="w-full h-20 bg-gold text-navy rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-2xl shadow-gold/20 text-xs active:scale-95 transition-all"
            >
              <Sparkles className="w-5 h-5" /> COMMENCE AI ANALYSIS
            </button>
            <button
              onClick={() => setPhoto(null)}
              className="w-full py-4 text-[10px] font-black text-white/30 uppercase tracking-widest hover:text-white transition-all underline decoration-white/10 underline-offset-8"
            >
              <RefreshCw className="w-4 h-4 mr-2 inline" /> RECAPTURE ASSET
            </button>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 p-6 rounded-[2rem] border border-red-500/20 text-red-500 text-[10px] font-bold text-center uppercase tracking-widest">
            {error}
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
