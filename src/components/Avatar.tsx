import React, { useEffect, useState } from "react";
import { motion, useAnimation } from "motion/react";
import { Mic, Volume2, VolumeX, Sparkles, Activity, Shield, Zap, GraduationCap } from "lucide-react";

interface AvatarProps {
  isSpeaking: boolean;
  isThinking: boolean;
  speechText?: string;
  isMuted: boolean;
  onToggleMute: () => void;
  persona: "Guardian" | "Accelerator" | "Coach";
  onPersonaChange: (newPersona: "Guardian" | "Accelerator" | "Coach") => void;
}

const personaConfig = {
  Guardian: {
    title: "The Guardian",
    desc: "Conservative • Wealth Preservation",
    color: "#10b981", // emerald
    glowClass: "from-emerald-500/5",
    accentText: "text-emerald-400",
    borderClass: "border-emerald-500/20",
    glowColor: "rgba(16, 185, 129, 0.4)",
    pulseColor: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]",
    speechRate: 0.88,
    speechPitch: 0.92,
    icon: Shield,
  },
  Accelerator: {
    title: "The Accelerator",
    desc: "Aggressive • Trend Growth",
    color: "#f59e0b", // amber
    glowClass: "from-amber-500/5",
    accentText: "text-amber-400",
    borderClass: "border-amber-500/20",
    glowColor: "rgba(245, 158, 11, 0.4)",
    pulseColor: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]",
    speechRate: 1.15,
    speechPitch: 1.05,
    icon: Zap,
  },
  Coach: {
    title: "The Coach",
    desc: "Educational • Habituated Savings",
    color: "#0ea5e9", // sky
    glowClass: "from-sky-500/5",
    accentText: "text-sky-400",
    borderClass: "border-sky-500/20",
    glowColor: "rgba(14, 165, 233, 0.4)",
    pulseColor: "bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.8)]",
    speechRate: 1.0,
    speechPitch: 1.0,
    icon: GraduationCap,
  }
};

export default function Avatar({
  isSpeaking,
  isThinking,
  speechText,
  isMuted,
  onToggleMute,
  persona,
  onPersonaChange,
}: AvatarProps) {
  const [blink, setBlink] = useState(false);
  const [mouthWaves, setMouthWaves] = useState<number[]>([10, 10, 10, 10, 10]);

  const activeConfig = personaConfig[persona] || personaConfig.Coach;

  // Periodic blinking effect
  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync mouth waveform with speech activity
  useEffect(() => {
    let animationFrameId: number;
    const generateWaves = () => {
      if (isSpeaking) {
        setMouthWaves(
          Array.from({ length: 5 }, () => Math.floor(Math.random() * 30) + 5)
        );
      } else {
        setMouthWaves([8, 8, 8, 8, 8]);
      }
      animationFrameId = requestAnimationFrame(generateWaves);
    };
    generateWaves();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isSpeaking]);

  // Handle client-side TTS
  useEffect(() => {
    if (speechText && !isMuted) {
      window.speechSynthesis.cancel();
      // Clean up markup from text if any
      const cleanText = speechText.replace(/[*#_`[\]]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      // Find a premium-sounding voice if available
      const voices = window.speechSynthesis.getVoices();
      const googleVoice = voices.find(
        (v) => v.name.includes("Google US English") || v.name.includes("Natural")
      );
      const enVoice = voices.find((v) => v.lang.startsWith("en-US"));
      utterance.voice = googleVoice || enVoice || voices[0];
      utterance.rate = activeConfig.speechRate;
      utterance.pitch = activeConfig.speechPitch;

      window.speechSynthesis.speak(utterance);
    }
  }, [speechText, isMuted, persona]);

  return (
    <div id="aura_avatar_container" className="relative flex flex-col items-center justify-center p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-xl overflow-hidden group">
      {/* Background grid pattern & glowing core */}
      <div className={`absolute inset-0 bg-radial-gradient ${activeConfig.glowClass} via-transparent to-transparent pointer-events-none`} />
      
      {/* Decorative Aura rings */}
      <div className={`absolute w-56 h-56 rounded-full border border-sky-500/10 animate-[spin_20s_linear_infinite]`} style={{ borderColor: `${activeConfig.color}15` }} />
      <div className={`absolute w-44 h-44 rounded-full border border-dashed border-sky-500/15 animate-[spin_10s_linear_infinite_reverse]`} style={{ borderColor: `${activeConfig.color}25` }} />

      {/* Avatar Visual representation */}
      <div className="relative w-40 h-40 flex items-center justify-center">
        {/* Glowing Aura Outer Ring */}
        <motion.div
          animate={{
            scale: isSpeaking ? [1, 1.08, 1] : isThinking ? [1, 1.03, 1] : [1, 1.01, 1],
            borderColor: isSpeaking ? `${activeConfig.color}90` : isThinking ? "rgba(59, 130, 246, 0.4)" : `${activeConfig.color}30`,
            boxShadow: isSpeaking 
              ? `0 0 25px ${activeConfig.glowColor}` 
              : isThinking 
              ? "0 0 15px rgba(59, 130, 246, 0.2)" 
              : `0 0 10px ${activeConfig.color}15`
          }}
          transition={{ duration: isSpeaking ? 1.5 : 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full border-2 bg-black/90 flex items-center justify-center"
        >
          {/* Futuristic geometric face layout */}
          <div className="relative flex flex-col items-center justify-center w-28 h-28">
            {/* Embedded core circuit pattern */}
            <svg className="absolute inset-0 w-full h-full text-slate-900 opacity-60" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
              <path d="M 50,10 L 50,90 M 10,50 L 90,50" stroke="currentColor" strokeWidth="0.5" />
            </svg>

            {/* Glowing Eye Grid */}
            <div className="flex gap-10 z-10 mb-4">
              {/* Left Eye */}
              <motion.div
                animate={{
                  height: blink ? 2 : isThinking ? 6 : isSpeaking ? 10 : 8,
                  scaleX: isThinking ? [1, 1.2, 1] : 1,
                  backgroundColor: isSpeaking ? activeConfig.color : isThinking ? "#3b82f6" : activeConfig.color
                }}
                transition={{ duration: 0.15 }}
                className="w-3 rounded-full shadow-lg"
                style={{ boxShadow: `0 0 10px ${activeConfig.color}aa` }}
              />
              {/* Right Eye */}
              <motion.div
                animate={{
                  height: blink ? 2 : isThinking ? 6 : isSpeaking ? 10 : 8,
                  scaleX: isThinking ? [1, 1.2, 1] : 1,
                  backgroundColor: isSpeaking ? activeConfig.color : isThinking ? "#3b82f6" : activeConfig.color
                }}
                transition={{ duration: 0.15 }}
                className="w-3 rounded-full shadow-lg"
                style={{ boxShadow: `0 0 10px ${activeConfig.color}aa` }}
              />
            </div>

            {/* Speaking Waveform (Dynamic Waveform Mouth) */}
            <div className="flex items-center justify-center gap-1.5 h-12 z-10">
              {mouthWaves.map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: h,
                    backgroundColor: isSpeaking ? activeConfig.color : isThinking ? "#3b82f6" : "#475569"
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="w-1 rounded-full shadow-sm"
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Outer orbital rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border border-dashed m-[-8px] pointer-events-none"
          style={{ borderColor: `${activeConfig.color}30` }}
        />
      </div>

      {/* Name and State Indicators */}
      <div className="mt-4 text-center z-10 w-full">
        <h3 className={`text-lg font-sans font-medium ${activeConfig.accentText} flex items-center justify-center gap-1.5 tracking-wide`}>
          AURA : {activeConfig.title}
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-2 h-2 rounded-full ${activeConfig.pulseColor}`}
          />
        </h3>
        
        {/* Engine status indicator representing Flink & Bedrock VPC */}
        <p className="text-[10px] font-mono text-gray-500 mt-1 flex items-center justify-center gap-1">
          <Activity className="w-3 h-3 text-sky-500/60" style={{ color: activeConfig.color }} />
          {activeConfig.desc.toUpperCase()}
        </p>

        {/* Dynamic selector for Personas */}
        <div className="mt-4 p-1 bg-black/60 rounded-xl border border-[#1a1a1a] flex gap-1 justify-between w-full">
          {(["Guardian", "Accelerator", "Coach"] as const).map((p) => {
            const Icon = personaConfig[p].icon;
            const isActive = persona === p;
            return (
              <button
                key={p}
                onClick={() => onPersonaChange(p)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-mono font-medium transition-all ${
                  isActive
                    ? `bg-[#151515] border border-[#333] text-white`
                    : `text-gray-500 hover:text-gray-300`
                }`}
                style={isActive ? { borderLeftColor: personaConfig[p].color, borderLeftWidth: "3px" } : {}}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: personaConfig[p].color }} />
                <span>{p}</span>
              </button>
            );
          })}
        </div>

        {/* Current status display */}
        <div className="mt-3 text-xs text-gray-400 font-sans px-3 py-1 bg-black/60 rounded-full border border-[#1a1a1a] inline-flex items-center gap-1.5">
          {isThinking ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-3 h-3 rounded-full border-2 border-slate-800 border-t-sky-500"
              />
              <span>Orchestrator calculating...</span>
            </>
          ) : isSpeaking ? (
            <>
              <Sparkles className="w-3 h-3 animate-pulse" style={{ color: activeConfig.color }} />
              <span>Streaming voice advisory...</span>
            </>
          ) : (
            <>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeConfig.color }} />
              <span>Monitoring transaction rails</span>
            </>
          )}
        </div>
      </div>

      {/* Controls: Mute and Voice activation */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <button
          id="toggle_voice_mute"
          onClick={onToggleMute}
          className={`p-1.5 rounded-lg border transition-colors ${
            isMuted 
              ? "bg-red-950/20 border-red-900/40 text-red-400 hover:bg-red-900/30" 
              : "bg-black/60 border-[#1a1a1a] text-sky-400 hover:bg-slate-900"
          }`}
          style={!isMuted ? { color: activeConfig.color } : {}}
          title={isMuted ? "Unmute Voice" : "Mute Voice"}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
