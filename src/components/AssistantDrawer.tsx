import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2, AlertCircle, CheckCircle2, Paperclip, Mic, MicOff, Image as ImageIcon, Trash2 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status?: 'loading' | 'success' | 'error';
  parts?: any[];
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: { amount: number, date: string, description: string, category: string }) => void;
  userName: string;
  availableBalance: number;
}

export default function AssistantDrawer({ isOpen, onClose, onRegisterExpense, userName, availableBalance }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `¡Hola ${userName}! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes decirme algo como "Gasté 50k en almuerzo hoy", subir una foto de un recibo o enviarme una nota de voz.`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ base64: string, mimeType: string, name: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setSelectedFile({
        base64,
        mimeType: file.type,
        name: file.name
      });
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorder.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (e) => {
        audioChunks.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          setSelectedFile({
            base64,
            mimeType: 'audio/webm',
            name: 'Nota de voz.webm'
          });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('No se pudo acceder al micrófono.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedFile) || isTyping) return;

    const parts: any[] = [];
    if (input.trim()) parts.push({ text: input });
    if (selectedFile) {
      parts.push({
        inlineData: {
          data: selectedFile.base64,
          mimeType: selectedFile.mimeType
        }
      });
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input || (selectedFile?.mimeType.startsWith('image/') ? '📷 Imagen enviada' : '🎤 Audio enviado'),
      parts
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSelectedFile(null);
    setIsTyping(true);
    setError(null);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({ 
            role: m.role, 
            content: m.content,
            parts: m.parts 
          })),
          userName,
          availableBalance
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 503) {
          throw new Error('El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.');
        } else if (response.status === 429) {
          throw new Error('He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.');
        } else {
          throw new Error(data.error || 'Ocurrió un error inesperado.');
        }
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.text || (data.functionCalls ? 'Procesando registro de gasto...' : 'No pude procesar tu solicitud.')
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.functionCalls && data.functionCalls.length > 0) {
        const call = data.functionCalls[0];
        if (call.name === 'registerExpense') {
          onRegisterExpense(call.args);
          setMessages(prev => prev.map(m => 
            m.id === assistantMessage.id ? { ...m, status: 'success' } : m
          ));
        }
      }

    } catch (err: any) {
      setError(err.message);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: err.message,
        status: 'error'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0b0d17]/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0f121d] border-l border-slate-800 shadow-2xl z-[70] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-[#161b2c]/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">Asistente Inteligente</h3>
                  <p className="text-slate-500 text-xs font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    En línea
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">
              {messages.map((m) => (
                <div 
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] flex flex-col gap-2 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-[#1c2237] text-slate-200 rounded-tl-none border border-slate-800/50'
                    }`}>
                      {m.content}
                      {m.status === 'success' && (
                        <div className="mt-2 flex items-center gap-2 text-emerald-400 text-xs font-bold bg-emerald-400/10 p-2 rounded-lg">
                          <CheckCircle2 size={14} />
                          Gasto registrado con éxito
                        </div>
                      )}
                      {m.status === 'error' && (
                        <div className="mt-2 flex items-center gap-2 text-rose-400 text-xs font-bold bg-rose-400/10 p-2 rounded-lg">
                          <AlertCircle size={14} />
                          Error al procesar
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-1">
                      {m.role === 'user' ? 'Tú' : 'Asistente'}
                    </span>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#1c2237] p-4 rounded-2xl rounded-tl-none border border-slate-800/50 flex items-center gap-2">
                    <Loader2 size={16} className="text-indigo-400 animate-spin" />
                    <span className="text-slate-400 text-xs font-bold italic">Escribiendo...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-slate-800 bg-[#161b2c]/20">
              {selectedFile && (
                <div className="mb-4 p-3 bg-[#1c2237] border border-indigo-500/30 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {selectedFile.mimeType.startsWith('image/') ? (
                      <ImageIcon size={18} className="text-indigo-400 shrink-0" />
                    ) : (
                      <Mic size={18} className="text-indigo-400 shrink-0" />
                    )}
                    <span className="text-xs text-slate-300 truncate font-medium">{selectedFile.name}</span>
                  </div>
                  <button 
                    onClick={() => setSelectedFile(null)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
              
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,audio/*"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 bg-[#1c2237] border border-slate-800 rounded-xl text-slate-400 hover:text-white hover:border-slate-700 transition-all shadow-sm"
                    title="Subir archivo"
                  >
                    <Paperclip size={20} />
                  </button>
                  <button
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                    className={`p-3 border rounded-xl transition-all shadow-sm flex items-center justify-center ${
                      isRecording 
                        ? 'bg-rose-500/10 border-rose-500/50 text-rose-500 animate-pulse' 
                        : 'bg-[#1c2237] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                    title={isRecording ? 'Grabando...' : 'Mantén presionado para hablar'}
                  >
                    {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                  
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder={isRecording ? 'Grabando audio...' : "Escribe un mensaje..."}
                      className="w-full bg-[#1c2237] border border-slate-800 rounded-2xl pl-4 pr-14 py-4 text-white text-sm focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-slate-600 shadow-inner"
                      disabled={isRecording}
                    />
                    <button
                      onClick={handleSend}
                      disabled={(!input.trim() && !selectedFile) || isTyping || isRecording}
                      className="absolute right-2 top-2 bottom-2 px-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-indigo-500/20"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[10px] text-slate-600 text-center font-medium">
                Sube fotos de recibos, envía notas de voz o usa lenguaje natural.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
