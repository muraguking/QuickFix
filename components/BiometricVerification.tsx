
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Fingerprint, CheckCircle, X, ScanFace, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

interface BiometricVerificationProps {
  onVerified: () => void;
  onCancel: () => void;
}

const BiometricVerification: React.FC<BiometricVerificationProps> = ({ onVerified, onCancel }) => {
  const [step, setStep] = useState<'face' | 'fingerprint' | 'success'>('face');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (step === 'face') {
      const startCam = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (e) {
          console.error("Camera error", e);
        }
      };
      startCam();
    }
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [step]);

  const handleFaceScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setStep('fingerprint');
    }, 3000);
  };

  const handleFingerprintScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setStep('success');
      setTimeout(onVerified, 1500);
    }, 2500);
  };

  const handleSkipFingerprint = () => {
    setStep('success');
    setTimeout(onVerified, 1500);
  };

  const handleBack = () => {
    if (step === 'fingerprint') {
      setStep('face');
    } else {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-surface flex flex-col font-sans">
      <div className="p-6 flex items-center justify-between border-b border-outline/10 pt-10">
        <div className="flex items-center gap-4">
           <button 
             onClick={handleBack} 
             className="p-2 -ml-2 text-surface-onVariant hover:text-surface-on transition-colors bg-surface-variant rounded-m3-full"
           >
              <ArrowLeft size={24} />
           </button>
           <h2 className="font-black text-xl text-surface-on tracking-tight">
             Identity Check
           </h2>
        </div>
        <div className="text-[10px] font-black bg-primary-container text-primary-onContainer px-2 py-1 rounded-m3-sm">
           SECURE
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        
        {step === 'face' && (
          <div className="w-full max-w-xs flex flex-col items-center animate-fade-in">
             <div className="relative w-64 h-64 bg-surface-variant rounded-m3-xl overflow-hidden mb-8 border-4 border-outline/5 shadow-sm">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                   <div className={`w-56 h-56 border-4 border-dashed rounded-m3-lg transition-all duration-1000 ${scanning ? 'border-primary animate-spin-slow' : 'border-white/50'}`}></div>
                </div>
                {scanning && (
                   <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                      <ScanFace size={48} className="text-primary animate-pulse" />
                   </div>
                )}
             </div>
             <div className="flex items-center gap-2 mb-3 text-primary bg-primary-container px-3 py-1.5 rounded-m3-full text-[10px] font-black uppercase tracking-widest">
                <Lock size={12} /> Encryption Active
             </div>
             <h3 className="text-2xl font-black text-surface-on tracking-tight mb-2">Face Recognition</h3>
             <p className="text-surface-onVariant text-sm mb-10 leading-relaxed font-medium">Position your face within the frame to verify ownership.</p>
             <button 
               onClick={handleFaceScan}
               disabled={scanning}
               className="w-full bg-primary text-primary-on py-5 rounded-m3-lg font-bold shadow-md shadow-primary/20 disabled:opacity-50 active:scale-95 transition-all"
             >
               {scanning ? 'Processing Scan...' : 'Start Face Analysis'}
             </button>
          </div>
        )}

        {step === 'fingerprint' && (
          <div className="w-full max-w-xs flex flex-col items-center animate-slide-in-right">
             <div className="w-48 h-48 rounded-m3-xl bg-surface-variant border-2 border-outline/10 flex items-center justify-center mb-8 relative overflow-hidden shadow-sm">
                <Fingerprint size={80} className={`text-surface-onVariant transition-all opacity-30 ${scanning ? 'text-primary opacity-100 animate-pulse' : ''}`} />
                {scanning && (
                   <div className="absolute inset-0 bg-primary/5"></div>
                )}
             </div>
             <div className="flex items-center gap-2 mb-3 text-surface-onVariant bg-surface-variant px-3 py-1.5 rounded-m3-full text-[10px] font-black uppercase tracking-widest">
                Verification Hub
             </div>
             <h3 className="text-2xl font-black text-surface-on tracking-tight mb-2">Biometric Signature</h3>
             <p className="text-surface-onVariant text-sm mb-10 leading-relaxed font-medium">Place your fingerprint on the digital sensor below.</p>
             <button 
               onMouseDown={handleFingerprintScan}
               onTouchStart={handleFingerprintScan}
               disabled={scanning}
               className={`w-24 h-24 rounded-m3-lg border-4 flex items-center justify-center shadow-md transition-all ${scanning ? 'border-primary bg-primary-container scale-90' : 'border-outline/20 bg-surface hover:border-primary'}`}
             >
                <Fingerprint size={40} className={scanning ? 'text-primary' : 'text-surface-onVariant opacity-30'} />
             </button>
             <p className="text-[10px] text-surface-onVariant font-black uppercase tracking-widest mt-6 mb-8">Hold for 2 seconds</p>

             {!scanning && (
               <button 
                 onClick={handleSkipFingerprint}
                 className="text-surface-onVariant font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:text-surface-on px-4 py-2 rounded-m3-md transition-all"
               >
                 Skip Step <ArrowRight size={14} />
               </button>
             )}
          </div>
        )}

        {step === 'success' && (
          <div className="flex flex-col items-center animate-scale-up">
             <div className="w-28 h-28 bg-tertiary-container rounded-m3-xl flex items-center justify-center mb-6 shadow-md shadow-tertiary/20">
                <CheckCircle size={56} className="text-tertiary-onContainer" />
             </div>
             <h3 className="text-3xl font-black text-surface-on tracking-tight mb-2">Verified</h3>
             <p className="text-surface-onVariant font-medium">Authentication successful. Proceeding...</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default BiometricVerification;
