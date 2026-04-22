
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, X, Activity } from 'lucide-react';

interface AudioRecorderProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onCapture, onClose }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Constants for visual timer
  const MAX_DURATION = 60;
  const circumference = 2 * Math.PI * 70; // r=70

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const base64 = reader.result.split(',')[1];
                onCapture(base64);
            }
        };
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);
      
      timerRef.current = window.setInterval(() => {
        setDuration(prev => {
          if (prev >= MAX_DURATION) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Mic Error:", err);
      alert("Could not access microphone.");
      onClose();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Progress calculations
  const progressPercent = (duration / MAX_DURATION) * 100;
  const offset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="fixed inset-0 bg-surface/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-surface-container rounded-m3-xl shadow-2xl overflow-hidden flex flex-col items-center p-8 relative border border-outline/10">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 p-2 bg-surface-variant rounded-m3-full text-surface-onVariant hover:text-surface-on transition-all active:scale-90"
        >
          <X size={20} />
        </button>

        {/* Header Section */}
        <div className="text-center mb-10 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-m3-full bg-secondary-container border border-secondary/10 mb-4">
             <div className={`w-1.5 h-1.5 rounded-m3-full ${isRecording ? 'bg-error animate-pulse shadow-[0_0_8px_rgba(179,38,30,0.8)]' : 'bg-surface-onVariant/20'}`}></div>
             <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary-onContainer">
               {isRecording ? 'Signal Active' : 'System Ready'}
             </span>
          </div>
          <h2 className="text-2xl font-black text-surface-on tracking-tight mb-1">Acoustic Probe</h2>
          <p className="text-surface-onVariant text-[11px] font-medium max-w-[200px] mx-auto leading-relaxed">
            Analyzing mechanical vibrations for structural anomalies.
          </p>
        </div>

        {/* Circular Progress Section */}
        <div className="relative w-56 h-56 flex items-center justify-center mb-10">
          {/* Outer Glow Ring */}
          <div className={`absolute inset-0 rounded-m3-full transition-all duration-1000 ${isRecording ? 'opacity-20 scale-110 blur-xl bg-error' : 'opacity-0 scale-100'}`}></div>
          
          {/* Dashed Track Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 224 224">
            <circle
              cx="112"
              cy="112"
              r="80"
              stroke="currentColor"
              strokeWidth="1"
              fill="transparent"
              strokeDasharray="4 4"
              className="text-outline/20"
            />
            
            {/* Main Track */}
            <circle
              cx="112"
              cy="112"
              r="70"
              stroke="currentColor"
              strokeWidth="6"
              fill="transparent"
              className="text-surface-variant"
            />

            {/* Progress Circle */}
            <circle
              cx="112"
              cy="112"
              r="70"
              stroke="currentColor"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className={`transition-all duration-1000 ease-linear ${isRecording ? 'text-error' : 'text-primary/20'}`}
              style={{
                filter: isRecording ? 'drop-shadow(0 0 4px rgba(179, 38, 30, 0.5))' : 'none'
              }}
            />
          </svg>

          {/* Time Display */}
          <div className="flex flex-col items-center z-10">
             <div className={`text-5xl font-bold tracking-tighter transition-colors duration-300 ${isRecording ? 'text-surface-on' : 'text-surface-onVariant/40'}`}>
               {formatTime(duration)}
             </div>
             <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-surface-onVariant/40 mt-2">
               Seconds Elapsed
             </div>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full flex flex-col items-center gap-6">
          {!isRecording ? (
            <button 
              onClick={startRecording}
              className="group relative w-full"
            >
              <div className="absolute -inset-1 bg-primary/20 rounded-m3-xl blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
              <div className="relative w-full bg-primary hover:bg-primary/90 text-primary-on py-5 rounded-m3-xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg shadow-primary/20">
                <Mic size={20} />
                <span>Initialize Scan</span>
              </div>
            </button>
          ) : (
            <button 
              onClick={stopRecording}
              className="w-full bg-error-container hover:bg-error-container/90 text-error-onContainer border border-error/30 py-5 rounded-m3-xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg shadow-error/10"
            >
              <Square size={20} fill="currentColor" />
              <span>Terminate & Process</span>
            </button>
          )}
          
          <div className="flex items-center gap-4 w-full px-2">
            <div className="h-[1px] flex-1 bg-outline/10"></div>
            <span className="text-[9px] font-bold text-surface-onVariant/40 uppercase tracking-widest">Buffer: 60s Max</span>
            <div className="h-[1px] flex-1 bg-outline/10"></div>
          </div>
        </div>

        {/* Decorative Waveform */}
        <div className="mt-8 flex items-center gap-1.5 h-6">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i}
              className={`w-1 rounded-m3-full transition-all duration-300 ${isRecording ? 'bg-error/40' : 'bg-outline/10'}`}
              style={{ 
                height: isRecording ? `${20 + Math.random() * 80}%` : '20%',
                transitionDelay: `${i * 50}ms`
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AudioRecorder;
