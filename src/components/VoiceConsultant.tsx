import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, GuardrailPayload } from "../types";
import { Send, Mic, MicOff, MessageSquare, ShieldAlert, Sparkles, Trash2 } from "lucide-react";
import { motion } from "motion/react";

interface VoiceConsultantProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isThinking: boolean;
  onPayloadGenerated: (payload: GuardrailPayload) => void;
  safeToInvestPool: number;
}

export default function VoiceConsultant({
  messages,
  onSendMessage,
  isThinking,
  onPayloadGenerated,
  safeToInvestPool,
}: VoiceConsultantProps) {
  const [inputValue, setInputValue] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Set up Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onresult = (e: any) => {
        const text = e.results[0][0].transcript;
        if (text) {
          setInputValue(text);
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleToggleRecord = () => {
    if (!recognitionRef.current) {
      alert("Web Speech API is not supported in this browser environment. Please type your message.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isThinking) return;

    const text = inputValue;
    setInputValue("");
    await onSendMessage(text);
  };

  return (
    <div id="voice_consultant_card" className="p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-xl flex flex-col justify-between h-[520px]">
      <div className="flex flex-col h-full justify-between">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#1a1a1a]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/20">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-sans font-semibold text-slate-100 tracking-tight flex items-center gap-1.5">
                Aura Voice Consultation
              </h2>
              <p className="text-[10px] font-mono text-gray-500">AWS BEDROCK / PRIVATE FINLLM ORCHESTRATOR</p>
            </div>
          </div>
          <span className="text-[10px] font-mono bg-sky-900/30 text-sky-400 px-2 py-0.5 rounded-full border border-sky-850">
            SECURE ROUTER
          </span>
        </div>

        {/* Message Panel */}
        <div className="flex-1 my-4 overflow-y-auto pr-1 space-y-3 max-h-[340px] scrollbar-thin">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs font-sans leading-relaxed ${
                  msg.role === "user"
                    ? "bg-sky-500 text-black font-semibold rounded-tr-none"
                    : "bg-black/60 border border-[#1a1a1a] text-slate-200 rounded-tl-none"
                }`}
              >
                {msg.content}

                {/* Secure execution payload generation label */}
                {msg.payload && (
                  <div className="mt-2.5 pt-2 border-t border-[#1a1a1a] flex items-center gap-1.5 text-[10px] text-sky-400 font-mono">
                    <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
                    <span>Secure payload TXN_AURA_SWEEP generated successfully</span>
                  </div>
                )}
              </div>
              <span className="text-[9px] text-gray-500 mt-1 font-mono">{msg.timestamp}</span>
            </div>
          ))}

          {isThinking && (
            <div className="flex flex-col items-start">
              <div className="bg-black/60 border border-[#1a1a1a] rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="flex gap-2 items-center">
          <button
            type="button"
            onClick={handleToggleRecord}
            className={`p-3 rounded-xl border transition-all active:scale-95 shrink-0 ${
              isRecording
                ? "bg-red-500/15 border-red-500/30 text-red-400 animate-pulse"
                : "bg-black border border-[#1a1a1a] text-gray-400 hover:text-slate-200 hover:border-[#333]"
            }`}
            title={isRecording ? "Stop Recording" : "Start Voice Dictation"}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isThinking}
            placeholder={isRecording ? "Listening..." : "Ask Aura: 'Should I sweep my change?'"}
            className="flex-1 bg-black border border-[#1a1a1a] text-slate-200 placeholder-gray-600 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-sky-500/50 transition-colors"
          />

          <button
            type="submit"
            disabled={!inputValue.trim() || isThinking}
            className="p-3 bg-sky-500 hover:bg-sky-400 disabled:opacity-45 disabled:hover:bg-sky-500 text-black rounded-xl transition-all active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4 text-black" />
          </button>
        </form>
      </div>
    </div>
  );
}
