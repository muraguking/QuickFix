
import React, { useState, useEffect, useRef } from 'react';
import { ChatSession, ChatMessage } from '../types';
import { ArrowLeft, Send, Video, MapPin, ShieldCheck, CheckCircle, DollarSign, Lock, AlertCircle, X, ShoppingBag, Phone, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';
import PaymentGateway from './PaymentGateway';

interface ChatInterfaceProps {
  session: ChatSession;
  onBack: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ session: initialSession, onBack }) => {
  const [session, setSession] = useState(initialSession);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [showLocationConsent, setShowLocationConsent] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [activeCall, setActiveCall] = useState<'audio' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'calling' | 'connected' | 'ended'>('calling');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session.messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newMessage.trim()) return;

    const msg: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'user',
      text: newMessage,
      timestamp: new Date(),
      type: 'text'
    };

    setSession(prev => ({
      ...prev,
      messages: [...prev.messages, msg]
    }));
    setNewMessage('');
    
    setTimeout(() => {
        const reply: ChatMessage = {
            id: (Date.now() + 1).toString(),
            senderId: session.expertId,
            text: "That sounds like something I can help with. Should we coordinate a meetup or a video diagnostic?",
            timestamp: new Date(),
            type: 'text'
        };
        setSession(prev => ({ ...prev, messages: [...prev.messages, reply] }));
    }, 1500);
  };

  const handleSystemAction = (type: 'video-request' | 'call-request' | 'location-request' | 'location-share') => {
     if (type === 'location-share') {
        setShowLocationConsent(true);
        return;
     }

     if (type === 'video-request' || type === 'call-request') {
        setActiveCall(type === 'video-request' ? 'video' : 'audio');
        setCallStatus('calling');
        setTimeout(() => setCallStatus('connected'), 2000);
     }

     const msg: ChatMessage = {
         id: Date.now().toString(),
         senderId: 'user',
         text: type === 'video-request' ? 'Requested a video call' : type === 'call-request' ? 'Started a voice call' : 'Requested location',
         timestamp: new Date(),
         type: type
     };
     setSession(prev => ({
        ...prev,
        messages: [...prev.messages, msg]
      }));
  };

  const confirmLocationShare = () => {
     setShowLocationConsent(false);
     const msg: ChatMessage = {
         id: Date.now().toString(),
         senderId: 'user',
         text: 'Shared location',
         timestamp: new Date(),
         type: 'location-share'
     };
     setSession(prev => ({
        ...prev,
        messages: [...prev.messages, msg],
        isLocationShared: true
      }));

      // System notification
      setTimeout(() => {
        const sysMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            senderId: 'system',
            text: "Expert can now see your location for coordination.",
            timestamp: new Date(),
            type: 'system'
        };
        setSession(prev => ({ ...prev, messages: [...prev.messages, sysMsg] }));
      }, 500);
  };

  const handlePurchaseComplete = () => {
     setIsPaid(true);
     setShowPaymentGateway(false);
     
     const msg: ChatMessage = {
         id: Date.now().toString(),
         senderId: 'system',
         text: `Secure Payment: $${session.productPrice} held in Escrow.`,
         timestamp: new Date(),
         type: 'system'
     };
     setSession(prev => ({ ...prev, messages: [...prev.messages, msg] }));
     
     if (!session.isLocationShared) {
         setTimeout(() => {
            const prompt: ChatMessage = {
                id: (Date.now() + 1).toString(),
                senderId: 'system',
                text: "To coordinate pickup, please share your location below.",
                timestamp: new Date(),
                type: 'text'
            };
            setSession(prev => ({ ...prev, messages: [...prev.messages, prompt] }));
         }, 1000);
     }
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col font-sans">
      {/* Calling Overlay */}
      {activeCall && (
        <div className="fixed inset-0 z-[200] bg-surface-on flex flex-col items-center justify-between py-20 px-6 animate-fade-in">
          <div className="text-center">
            <div className="w-32 h-32 bg-surface-variant rounded-m3-full mx-auto mb-8 overflow-hidden ring-4 ring-primary/20 relative">
              <img src={`https://picsum.photos/seed/${session.expertId}/200`} alt="expert" className="w-full h-full object-cover" />
              {callStatus === 'calling' && (
                <div className="absolute inset-0 border-4 border-primary rounded-full animate-ping opacity-75"></div>
              )}
            </div>
            <h2 className="text-3xl font-black text-surface tracking-tight mb-2">{session.expertName}</h2>
            <p className="text-surface/60 font-bold uppercase tracking-widest text-xs">
              {callStatus === 'calling' ? 'Calling...' : '00:42'}
            </p>
          </div>

          {activeCall === 'video' && callStatus === 'connected' && (
            <div className="w-full aspect-video bg-surface-variant rounded-m3-xl overflow-hidden shadow-2xl relative border border-surface/10">
               <img src="https://picsum.photos/seed/repair/600/400" className="w-full h-full object-cover" alt="Video feed" />
               <div className="absolute bottom-4 right-4 w-24 aspect-[3/4] bg-surface rounded-m3-lg overflow-hidden shadow-lg border-2 border-primary/20">
                  <img src="https://picsum.photos/seed/user/100/150" className="w-full h-full object-cover" alt="Selfie" />
               </div>
            </div>
          )}

          <div className="flex gap-6 items-center">
            <button className="w-16 h-16 bg-surface/10 text-surface rounded-m3-full flex items-center justify-center hover:bg-surface/20 transition-colors">
              {activeCall === 'video' ? <VideoOff size={24} /> : <MicOff size={24} />}
            </button>
            <button 
              onClick={() => setActiveCall(null)}
              className="w-20 h-20 bg-error text-error-on rounded-m3-full flex items-center justify-center shadow-xl shadow-error/30 active:scale-95 transition-all"
            >
              <PhoneOff size={32} />
            </button>
            <button className="w-16 h-16 bg-surface/10 text-surface rounded-m3-full flex items-center justify-center hover:bg-surface/20 transition-colors">
              <Phone size={24} className="rotate-[135deg]" />
            </button>
          </div>
        </div>
      )}

      {/* Location Consent Modal */}
      {showLocationConsent && (
         <div className="fixed inset-0 z-[100] bg-surface-on/40 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-surface w-full max-w-sm rounded-m3-xl p-8 shadow-2xl animate-scale-up border border-outline/10">
               <div className="w-16 h-16 bg-primary-container text-primary-onContainer rounded-m3-lg flex items-center justify-center mb-6 mx-auto">
                  <MapPin size={32} />
               </div>
               <h3 className="text-2xl font-black text-surface-on text-center mb-2 tracking-tight">Share Location?</h3>
               <p className="text-surface-onVariant text-sm text-center mb-8 leading-relaxed font-medium">
                 This will share your current coordinates with <strong>{session.expertName}</strong> for meeting up or delivery coordination.
               </p>
               <div className="space-y-3">
                  <button onClick={confirmLocationShare} className="w-full bg-primary text-primary-on py-4 rounded-m3-full font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all">
                    Allow Sharing
                  </button>
                  <button onClick={() => setShowLocationConsent(false)} className="w-full py-4 text-surface-onVariant font-bold text-sm">
                    Don't Share
                  </button>
               </div>
            </div>
         </div>
      )}

      {/* Payment Gateway */}
      {showPaymentGateway && session.productPrice && (
         <PaymentGateway 
           amount={session.productPrice}
           onComplete={handlePurchaseComplete}
           onCancel={() => setShowPaymentGateway(false)}
           context={`Buying ${session.productName}`}
         />
      )}

      {/* Header */}
      <div className="bg-surface border-b border-outline/10 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
           <button onClick={onBack} className="p-2 -ml-3 text-surface-onVariant hover:text-surface-on transition-colors">
              <ArrowLeft size={24} />
           </button>
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-surface-variant rounded-m3-md overflow-hidden ring-2 ring-outline/5">
                <img src={`https://picsum.photos/seed/${session.expertId}/100`} alt="expert" className="w-full h-full object-cover" />
             </div>
             <div>
                <h3 className="font-bold text-surface-on text-sm">{session.expertName}</h3>
                <div className="flex items-center text-[10px] text-primary font-black uppercase tracking-widest">
                   <div className="w-1.5 h-1.5 bg-primary rounded-m3-full mr-1.5 shadow-sm shadow-primary/20"></div> Online
                </div>
             </div>
           </div>
        </div>
        <div className="flex gap-2">
          <button 
              onClick={() => handleSystemAction('call-request')}
              className="p-3 text-primary-onContainer bg-primary-container rounded-m3-lg hover:bg-primary/20 transition-colors"
          >
              <Phone size={20} />
          </button>
          <button 
              onClick={() => handleSystemAction('video-request')}
              className="p-3 text-tertiary-onContainer bg-tertiary-container rounded-m3-lg hover:bg-tertiary/20 transition-colors"
          >
              <Video size={20} />
          </button>
        </div>
      </div>

      {/* Product Context Banner */}
      {session.productId && (
          <div className="bg-primary p-4 flex justify-between items-center px-6 animate-slide-in-top">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-on/20 rounded-m3-md flex items-center justify-center text-primary-on">
                   <ShoppingBag size={20} />
                </div>
                <div>
                   <p className="text-[10px] text-primary-on/80 font-black uppercase tracking-widest">Product Inquiry</p>
                   <p className="text-sm font-bold text-primary-on leading-tight">{session.productName}</p>
                </div>
             </div>
             {!isPaid ? (
                 <button 
                    onClick={() => setShowPaymentGateway(true)}
                    className="bg-surface text-primary px-5 py-2 rounded-m3-lg text-xs font-black shadow-sm flex items-center gap-2 active:scale-95 transition-all"
                 >
                    <DollarSign size={14}/> BUY NOW
                 </button>
             ) : (
                 <div className="bg-primary-on/20 px-3 py-1.5 rounded-m3-lg text-primary-on text-xs font-black flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-primary-on/80" /> SECURELY PAID
                 </div>
             )}
          </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-surface space-y-6">
         <div className="text-center text-[10px] text-surface-onVariant font-black uppercase tracking-[0.2em] my-8 flex items-center justify-center gap-2">
            <Lock size={12}/> Secure End-to-End Encryption
         </div>

         {session.messages.map((msg) => {
             const isUser = msg.senderId === 'user';
             const isSystem = msg.type === 'system' || msg.senderId === 'system';

             if (isSystem) {
                 return (
                     <div key={msg.id} className="flex justify-center">
                         <span className="bg-surface-variant text-surface-onVariant text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-m3-full border border-outline/10">
                             {msg.text}
                         </span>
                     </div>
                 );
             }

             if (msg.type === 'video-request' || msg.type === 'call-request') {
                 const isVideo = msg.type === 'video-request';
                 return (
                     <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                         <div className="bg-surface-variant border border-outline/10 p-5 rounded-m3-xl rounded-tr-none flex flex-col gap-4 max-w-[85%] shadow-sm">
                             <div className="flex items-center gap-3">
                                 <div className={`p-3 ${isVideo ? 'bg-tertiary-container text-tertiary-onContainer' : 'bg-primary-container text-primary-onContainer'} rounded-m3-lg`}>
                                    {isVideo ? <Video size={24} /> : <Phone size={24} />}
                                 </div>
                                 <div>
                                     <p className="font-black text-surface-on text-sm uppercase tracking-tight">{isVideo ? 'Join Video Call' : 'Voice Call Result'}</p>
                                     <p className="text-xs text-surface-onVariant font-medium">{isVideo ? 'Real-time troubleshooting' : 'Diagnostics call ended'}</p>
                                 </div>
                             </div>
                             <button 
                               onClick={() => handleSystemAction(isVideo ? 'video-request' : 'call-request')}
                               className="bg-surface-on text-surface w-full py-3 rounded-m3-lg text-xs font-bold shadow-md active:scale-95 transition-all"
                             >
                               {isVideo ? 'Connect Now' : 'Call Again'}
                             </button>
                         </div>
                     </div>
                 );
             }

             if (msg.type === 'location-share') {
                 return (
                     <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                         <div className="bg-surface-variant border border-outline/10 p-2.5 rounded-m3-xl max-w-[85%] shadow-sm">
                             <div className="aspect-video w-full bg-primary-container rounded-m3-lg mb-3 flex items-center justify-center relative overflow-hidden ring-1 ring-primary/10">
                                 <div className="absolute inset-0 bg-primary/5"></div>
                                 <div className="relative z-10 w-12 h-12 bg-surface rounded-m3-full flex items-center justify-center shadow-lg">
                                    <MapPin className="text-error" size={24} />
                                 </div>
                             </div>
                             <p className="text-[10px] text-center font-black text-surface-onVariant uppercase tracking-widest">Location shared securely</p>
                         </div>
                     </div>
                 );
             }

             return (
                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                    <div 
                        className={`max-w-[80%] p-4 rounded-m3-lg text-sm font-medium leading-relaxed ${
                            isUser ? 'bg-primary text-primary-on rounded-br-none shadow-md' : 'bg-surface-variant border border-outline/10 text-surface-on rounded-bl-none shadow-sm'
                        }`}
                    >
                        {msg.text}
                        <div className={`text-[9px] mt-2 font-black uppercase tracking-widest opacity-60 ${isUser ? 'text-primary-on' : 'text-surface-onVariant'}`}>
                            {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                </div>
             );
         })}
         <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-surface p-6 border-t border-outline/10 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
          {!session.isLocationShared && (
              <div className="flex justify-center mb-5">
                  <button 
                     onClick={() => handleSystemAction('location-share')}
                     className="text-[10px] bg-primary-container text-primary-onContainer px-4 py-2 rounded-m3-full font-black uppercase tracking-widest flex items-center border border-primary/20 shadow-sm active:scale-95 transition-all"
                  >
                      <MapPin size={12} className="mr-1.5"/> Share Meetup Point
                  </button>
              </div>
          )}
          <form onSubmit={handleSendMessage} className="flex gap-3 items-center">
              <button 
                type="button" 
                className="p-3 text-surface-onVariant hover:text-primary transition-colors bg-surface-variant rounded-m3-lg"
              >
                 <AlertCircle size={20} />
              </button>
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ask your expert..."
                className="flex-1 bg-surface-variant border-0 rounded-m3-lg px-5 py-4 focus:ring-4 focus:ring-primary/10 outline-none text-sm font-medium transition-all text-surface-on"
              />
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                className="bg-primary text-primary-on p-4 rounded-m3-lg disabled:opacity-30 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
              >
                 <Send size={20} />
              </button>
          </form>
      </div>
    </div>
  );
};

export default ChatInterface;
