
import React, { useRef, useEffect, useState } from 'react';
import { X, ChevronRight, ChevronLeft, Info, CheckCircle2, Scan, Target, Cpu } from 'lucide-react';
import { AnalysisResult } from '../types';

interface ARGuidanceOverlayProps {
  result: AnalysisResult;
  onClose: () => void;
}

const ARGuidanceOverlay: React.FC<ARGuidanceOverlayProps> = ({ result, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(true);
  const [calibrationProgress, setCalibrationProgress] = useState(0);

  // Simulation state for "tracking points"
  const pointsRef = useRef<{ x: number; y: number; opacity: number; speed: number }[]>([]);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            setIsCameraReady(true);
          };
        }
      } catch (err) {
        console.error("AR Camera error:", err);
        try {
          const frontStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
          });
          setStream(frontStream);
          if (videoRef.current) {
            videoRef.current.srcObject = frontStream;
            videoRef.current.onloadedmetadata = () => {
                setIsCameraReady(true);
            };
          }
        } catch (err2) {
          onClose();
        }
      }
    };

    startCamera();

    // Initialize random tracking points
    pointsRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      opacity: Math.random(),
      speed: 0.1 + Math.random() * 0.2
    }));

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Calibration simulation
  useEffect(() => {
    if (isCameraReady && isCalibrating) {
      const interval = setInterval(() => {
        setCalibrationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setIsCalibrating(false), 500);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isCameraReady, isCalibrating]);

  // AR Tracking Animation Loop
  useEffect(() => {
    if (!isCameraReady || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const render = () => {
      if (!canvas || !ctx) return;
      
      // Match canvas size to display size
      if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw tracking points
      pointsRef.current.forEach(p => {
        p.opacity -= 0.01;
        if (p.opacity <= 0) {
          p.x = Math.random() * 100;
          p.y = Math.random() * 100;
          p.opacity = 1;
        }

        const x = (p.x / 100) * canvas.width;
        const y = (p.y / 100) * canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(103, 80, 164, ${p.opacity * 0.5})`; // Using primary color
        ctx.fill();

        // Draw tiny crosshairs for some points
        if (p.speed > 0.25) {
          ctx.strokeStyle = `rgba(103, 80, 164, ${p.opacity * 0.3})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
          ctx.stroke();
        }
      });

      // Draw "Active Target" crosshair in center
      if (!isCalibrating) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const size = 120 + Math.sin(Date.now() / 200) * 5;

        ctx.strokeStyle = '#6750A4';
        ctx.lineWidth = 2;
        ctx.setLineDash([20, 10]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Corner brackets
        const bSize = 20;
        const offset = size / 2 + 10;
        
        ctx.beginPath();
        // Top Left
        ctx.moveTo(centerX - offset, centerY - offset + bSize);
        ctx.lineTo(centerX - offset, centerY - offset);
        ctx.lineTo(centerX - offset + bSize, centerY - offset);
        // Top Right
        ctx.moveTo(centerX + offset - bSize, centerY - offset);
        ctx.lineTo(centerX + offset, centerY - offset);
        ctx.lineTo(centerX + offset, centerY - offset + bSize);
        // Bottom Left
        ctx.moveTo(centerX - offset, centerY + offset - bSize);
        ctx.lineTo(centerX - offset, centerY + offset);
        ctx.lineTo(centerX - offset + bSize, centerY + offset);
        // Bottom Right
        ctx.moveTo(centerX + offset - bSize, centerY + offset);
        ctx.lineTo(centerX + offset, centerY + offset);
        ctx.lineTo(centerX + offset, centerY + offset - bSize);
        ctx.stroke();
      }

      animationFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrame);
  }, [isCameraReady, isCalibrating]);

  const nextStep = () => {
    if (currentStepIdx < result.primaryListItems.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-surface-on z-[60] flex flex-col overflow-hidden font-sans">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted
        className="absolute inset-0 w-full h-full object-cover opacity-60"
      />
      
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Header */}
      <div className="relative z-10 p-6 flex justify-between items-center bg-gradient-to-b from-surface-on/80 to-transparent">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-m3-md shadow-lg shadow-primary/30">
            <Scan size={20} className="text-primary-on" />
          </div>
          <div>
            <h2 className="text-surface font-black text-sm uppercase tracking-widest">AR Visual Guide</h2>
            <p className="text-primary-container text-[10px] font-bold uppercase tracking-wider">{result.title}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-surface bg-surface/10 hover:bg-surface/20 p-2 rounded-m3-full backdrop-blur-md border border-surface/10 transition-all active:scale-90">
          <X size={24} />
        </button>
      </div>

      {/* Calibration Overlay */}
      {isCalibrating && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface-on/40 backdrop-blur-sm animate-fade-in">
          <div className="w-64 flex flex-col items-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 border-4 border-primary/20 rounded-m3-full flex items-center justify-center">
                <Cpu size={32} className="text-primary animate-pulse" />
              </div>
              <svg className="absolute inset-0 w-20 h-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-primary"
                  strokeDasharray={226}
                  strokeDashoffset={226 - (226 * calibrationProgress) / 100}
                  style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                />
              </svg>
            </div>
            <h3 className="text-surface font-black text-lg uppercase tracking-widest mb-2">Analyzing Space</h3>
            <p className="text-surface/60 text-[10px] font-bold uppercase tracking-widest text-center">
              Scanning for surface anchors and depth markers... {calibrationProgress}%
            </p>
          </div>
        </div>
      )}

      {/* Main AR Content Area */}
      {!isCalibrating && (
        <div className="flex-1 relative flex items-center justify-center p-8">
          {/* Floating Step Info */}
          <div className="absolute top-1/4 right-6 max-w-[180px] bg-surface/10 backdrop-blur-xl border border-surface/20 p-4 rounded-m3-lg shadow-2xl animate-scale-up">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-primary rounded-m3-full animate-pulse"></div>
                <span className="text-[10px] text-surface font-black uppercase tracking-widest">Tracking Active</span>
             </div>
             <p className="text-surface text-[11px] font-bold leading-relaxed">
                {result.severity === 'Critical' ? 'Anomalous heat signature detected.' : 'Visual match confirmed at 98.4%.'}
             </p>
          </div>

          <div className="absolute bottom-1/4 left-6 max-w-[150px] bg-surface/10 backdrop-blur-xl border border-surface/20 p-3 rounded-m3-lg shadow-2xl animate-scale-up delay-150">
             <div className="flex items-center gap-2 mb-1">
                <Target size={12} className="text-primary" />
                <span className="text-[9px] text-surface font-black uppercase tracking-widest">Anchor Point</span>
             </div>
             <p className="text-surface/70 text-[9px] font-bold leading-tight">
                XYZ: 14.2, -5.1, 88.4
             </p>
          </div>
        </div>
      )}

      {/* Bottom Guidance Card */}
      <div className="relative z-10 p-6 pb-12 bg-gradient-to-t from-surface-on/90 via-surface-on/60 to-transparent">
        <div className="bg-surface/10 backdrop-blur-2xl border border-surface/20 rounded-m3-xl p-8 shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
               <span className="bg-primary text-primary-on font-black w-8 h-8 flex items-center justify-center rounded-m3-md text-sm shadow-lg shadow-primary/40">
                 {currentStepIdx + 1}
               </span>
               <span className="text-surface/50 text-[10px] font-black uppercase tracking-widest">Step {currentStepIdx + 1} of {result.primaryListItems.length}</span>
            </div>
            {currentStepIdx === result.primaryListItems.length - 1 && (
              <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-3 py-1 rounded-m3-full border border-primary/20">
                <CheckCircle2 size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">Final Step</span>
              </div>
            )}
          </div>

          <p className="text-surface text-lg font-bold leading-tight mb-8 min-h-[3.5rem] animate-fade-in" key={currentStepIdx}>
            {result.primaryListItems[currentStepIdx]}
          </p>

          <div className="flex gap-4">
            <button 
              onClick={prevStep}
              disabled={currentStepIdx === 0}
              className={`flex-1 py-4 rounded-m3-lg flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all ${currentStepIdx === 0 ? 'bg-surface/5 text-surface/20' : 'bg-surface/10 text-surface hover:bg-surface/20 active:scale-95 border border-surface/10'}`}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button 
              onClick={nextStep}
              disabled={currentStepIdx === result.primaryListItems.length - 1}
              className={`flex-1 py-4 rounded-m3-lg flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all ${currentStepIdx === result.primaryListItems.length - 1 ? 'bg-primary text-primary-on shadow-lg shadow-primary/30' : 'bg-primary/80 text-surface shadow-lg shadow-primary/30 hover:bg-primary active:scale-95'}`}
            >
              {currentStepIdx === result.primaryListItems.length - 1 ? 'Finish' : 'Next Step'} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ARGuidanceOverlay;
