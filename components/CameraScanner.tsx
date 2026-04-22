
import React, { useRef, useEffect, useState } from 'react';
import { Camera, X } from 'lucide-react';

interface CameraScannerProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
  title?: string;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, onClose, title = "Scan Problem" }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } // Prefer back camera
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera error:", err);
        // Fallback to front camera for avatars
        try {
          const frontStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
          });
          setStream(frontStream);
          if (videoRef.current) videoRef.current.srcObject = frontStream;
        } catch (err2) {
          alert("Cannot access camera. Please verify permissions.");
          onClose();
        }
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-surface-on z-50 flex flex-col">
      <div className="relative flex-1 overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Overlay UI */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center bg-gradient-to-b from-surface/90 to-transparent">
          <h2 className="text-surface-on font-bold bg-surface/80 px-4 py-1.5 rounded-m3-full shadow-sm">{title}</h2>
          <button onClick={onClose} className="text-surface-on bg-surface/80 p-2 rounded-m3-full backdrop-blur-sm shadow-sm active:scale-90 transition-transform">
            <X size={24} />
          </button>
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 border-2 border-white/70 rounded-m3-xl relative">
             <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white -mt-1 -ml-1 rounded-tl-m3-md"></div>
             <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white -mt-1 -mr-1 rounded-tr-m3-md"></div>
             <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white -mb-1 -ml-1 rounded-bl-m3-md"></div>
             <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white -mb-1 -mr-1 rounded-br-m3-md"></div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-12 bg-gradient-to-t from-surface-on/40 to-transparent flex justify-center">
          <button 
            onClick={capture}
            className="w-20 h-20 bg-surface rounded-m3-full border-4 border-surface/20 flex items-center justify-center shadow-2xl active:scale-90 transition-transform p-1"
          >
            <div className="w-full h-full bg-surface rounded-m3-full border-4 border-surface-variant flex items-center justify-center">
                <div className="w-4 h-4 bg-primary rounded-m3-full animate-pulse"></div>
            </div>
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraScanner;
