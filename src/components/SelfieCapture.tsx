import React, { useRef, useState, useEffect } from 'react';
import { Camera, MapPin, Check, RefreshCw } from 'lucide-react';

interface SelfieCaptureProps {
  onCapture: (photoDataUrl: string, location: { lat: number, lng: number }) => void;
  label?: string;
}

export function SelfieCapture({ onCapture, label = 'Clock In' }: SelfieCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    getCurrentLocation();
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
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

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      (err) => {
        console.error('Location error:', err);
        setError('Could not access location. Please check permissions.');
      },
      { enableHighAccuracy: true }
    );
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

  const confirm = () => {
    if (photo && location) {
      onCapture(photo, location);
    }
  };

  const retake = () => {
    setPhoto(null);
  };

  return (
    <div className="space-y-8 flex flex-col items-center">
      <div className="relative w-full aspect-square rounded-[3rem] overflow-hidden bg-white/5 border-4 border-white/20 shadow-2xl">
        {!photo ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            {/* Selfie Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[85%] h-[85%] border-2 border-dashed border-white/30 rounded-full flex flex-col items-center justify-center">
                 <div className="w-full h-px bg-white/10 absolute top-1/2" />
                 <div className="h-full w-px bg-white/10 absolute left-1/2" />
              </div>
            </div>
            
            <button
              onClick={capturePhoto}
              className="absolute bottom-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.3)] active:scale-90 transition-all border-[8px] border-white/20"
            >
              <div className="w-16 h-16 border-4 border-navy rounded-full flex items-center justify-center bg-navy">
                 <Camera className="w-8 h-8 text-white" />
              </div>
            </button>
          </>
        ) : (
          <div className="relative h-full">
            <img src={photo} alt="Selfie" className="w-full h-full object-cover scale-x-[-1]" />
            <div className="absolute top-8 right-8 bg-green-500 rounded-full flex items-center gap-3 px-4 py-2 shadow-2xl animate-pulse">
               <MapPin className="w-4 h-4 text-white" />
               <span className="text-[10px] font-black text-white uppercase tracking-widest">GPS SECURE</span>
            </div>
          </div>
        )}
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-2xl font-black text-white tracking-tight">{photo ? 'IDENTITY VERIFIED' : 'BIOMETRIC CHECK'}</h3>
        <p className="text-[10px] text-white/40 font-black uppercase tracking-widest leading-relaxed">
          {photo ? 'Please confirm this biometric record for shift provisioning.' : `Active scan required for ${label.toLowerCase()}.`}
        </p>
      </div>

      {error && (
        <div className="bg-red-500/10 p-6 rounded-[2rem] border border-red-500/20 flex gap-4 items-center w-full">
           <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
           <p className="text-xs text-red-400 font-bold leading-relaxed uppercase tracking-wider">{error}</p>
        </div>
      )}

      {photo && (
        <div className="flex flex-col gap-4 w-full mt-auto">
          <button
            onClick={confirm}
            disabled={!location}
            className="w-full h-20 bg-gold text-navy rounded-3xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all shadow-2xl shadow-gold/20 text-xs"
          >
            <Check className="w-6 h-6" /> {label}
          </button>
          <button
            onClick={retake}
            className="w-full py-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all underline decoration-white/20 underline-offset-8"
          >
            <RefreshCw className="w-4 h-4" /> RETAKE BIOMETRIC
          </button>
        </div>
      )}
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

const AlertCircle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
);
