
import React, { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, Lightbulb, MessageSquareText, Mic, Square, Trash2, CheckCircle2 } from 'lucide-react';

interface CaptureContextOverlayProps {
  previewImage: string | null;
  initialAudio?: string | null;
  onConfirm: (data: { note: string, audio?: string | null }) => void;
  onCancel: () => void;
}

const QUICK_TAGS = [
  "Noisy", "Leaking", "Won't turn on", "Smells burning", "Broken part", "Performance issue"
];

const CaptureContextOverlay: React.FC<CaptureContextOverlayProps> = ({ previewImage, onConfirm, onCancel }) => {
  const [note, setNote] = useState('');
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setAudioBase64(reader.result.split(',')[1]);
          }
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordDuration(0);
      timerRef.current = window.setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Mic Error:", err);
      alert("Microphone access denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleQuickTag = (tag: string) => {
    setNote(prev => prev ? `${prev}, ${tag.toLowerCase()}` : tag);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-surface/60 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in font-sans">
      <div className="bg-surface w-full max-w-lg rounded-t-m3-2xl sm:rounded-m3-2xl p-8 shadow-2xl animate-slide-in-bottom relative flex flex-col max-h-[92vh] border border-outline/10">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-secondary"></div>
        
        <div className="flex items-center justify-between mb-8">
           <button onClick={onCancel} className="p-3 bg-surface-variant rounded-m3-full text-surface-onVariant hover:text-surface-on transition-all shadow-sm">
              <ArrowLeft size={22} />
           </button>
           <div className="bg-primary-container text-primary-onContainer px-4 py-2 rounded-m3-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
              <MessageSquareText size={14} /> Add Smart Context
           </div>
        </div>

        <div className="mb-6 flex gap-6 items-center">
           {previewImage && (
             <div className="w-24 h-24 rounded-m3-xl overflow-hidden border-2 border-outline/10 flex-shrink-0 shadow-lg ring-4 ring-primary/5">
                <img src={previewImage} alt="Capture Preview" className="w-full h-full object-cover" />
             </div>
           )}
           <div className="flex flex-col">
              <h3 className="text-2xl font-black text-surface-on tracking-tight leading-tight">Enrich your scan</h3>
              <p className="text-surface-onVariant text-sm font-medium mt-1">Multi-modal context improves AI accuracy by up to 40%.</p>
           </div>
        </div>

        <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar pb-6 px-1">
          {/* Audio Section */}
          <div className="bg-surface-variant/50 p-6 rounded-m3-2xl border border-outline/5 shadow-inner">
            <h4 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-4 flex items-center gap-2">
               <Mic size={14} className="text-primary" /> Optional Audio Probe
            </h4>
            
            {!audioBase64 && !isRecording ? (
               <button 
                onClick={startRecording}
                className="w-full py-4 border-2 border-dashed border-outline/20 rounded-m3-xl flex items-center justify-center gap-3 text-surface-onVariant hover:border-primary hover:text-primary transition-all group"
               >
                  <div className="p-2 bg-surface rounded-m3-full group-hover:bg-primary group-hover:text-primary-on transition-all">
                    <Mic size={20} />
                  </div>
                  <span className="font-bold text-sm">Record acoustic context</span>
               </button>
            ) : isRecording ? (
               <div className="flex items-center justify-between bg-error/5 p-4 rounded-m3-xl border border-error/20">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-error rounded-full animate-pulse shadow-[0_0_8px_rgba(179,38,30,0.8)]"></div>
                    <span className="font-mono text-error font-bold">{formatTime(recordDuration)}</span>
                  </div>
                  <button onClick={stopRecording} className="bg-error text-error-on p-3 rounded-m3-full shadow-lg active:scale-90 transition-all">
                    <Square size={18} fill="currentColor" />
                  </button>
               </div>
            ) : (
               <div className="flex items-center justify-between bg-primary-container/20 p-4 rounded-m3-xl border border-primary/20">
                  <div className="flex items-center gap-3 text-primary">
                    <CheckCircle2 size={24} />
                    <span className="text-sm font-bold">Audio Segment Captured</span>
                  </div>
                  <button onClick={() => setAudioBase64(null)} className="text-surface-onVariant hover:text-error transition-colors p-2">
                    <Trash2 size={20} />
                  </button>
               </div>
            )}
          </div>

          <div className="relative">
            <h4 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-4 flex items-center gap-2 ml-1">
               <MessageSquareText size={14} className="text-primary" /> Visual Symptoms
            </h4>
            <textarea 
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-32 p-6 bg-surface-variant border border-outline/10 rounded-m3-2xl focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on shadow-inner placeholder:text-surface-onVariant/30 resize-none"
              placeholder="E.g. The motor is vibrating more than usual..."
            />
          </div>

          <div>
            <p className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-3 ml-1 flex items-center gap-1.5 opacity-60">
               <Lightbulb size={12} className="text-tertiary" /> Common Symptoms
            </p>
            <div className="flex flex-wrap gap-2">
               {QUICK_TAGS.map(tag => (
                 <button 
                   key={tag}
                   onClick={() => handleQuickTag(tag)}
                   className="px-4 py-2.5 bg-surface border border-outline/10 rounded-m3-xl text-[11px] font-bold text-surface-onVariant hover:bg-primary hover:text-primary-on hover:border-primary transition-all active:scale-95 shadow-sm"
                 >
                   {tag}
                 </button>
               ))}
            </div>
          </div>
        </div>

        <button 
          onClick={() => onConfirm({ note, audio: audioBase64 })}
          className="w-full bg-primary text-primary-on py-6 rounded-m3-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 hover:bg-primary/90 transition-all mt-6 ring-4 ring-primary/5"
        >
          Execute Multi-Modal Analysis <Send size={20} />
        </button>
        <p className="text-center mt-4 text-[9px] font-black text-surface-onVariant uppercase tracking-widest opacity-40">
          Powered by Gemini Vision & Acoustic AI
        </p>
      </div>
    </div>
  );
};

export default CaptureContextOverlay;
