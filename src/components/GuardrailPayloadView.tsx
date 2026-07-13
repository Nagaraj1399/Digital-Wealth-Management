import React, { useState } from "react";
import { GuardrailPayload } from "../types";
import { Terminal, Shield, Copy, Check, ArrowRightLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GuardrailPayloadViewProps {
  payload: GuardrailPayload | null;
}

export default function GuardrailPayloadView({ payload }: GuardrailPayloadViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (payload) {
      navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div id="guardrail_payload_card" className="p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-xl flex flex-col justify-between h-full min-h-[350px]">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-sans font-semibold text-slate-100 tracking-tight flex items-center gap-2">
                Core Execution Guardrail
              </h2>
              <p className="text-[10px] font-mono text-gray-500">
                DECOUPLED SECURE INTERFACE (ISO 20022 PAYLOAD)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-sky-900/30 text-sky-400 border border-sky-850 text-[10px] px-2 py-0.5 rounded-full font-mono font-semibold">
            ● SECURED API LAYER
          </div>
        </div>

        <p className="text-xs text-gray-400 leading-relaxed mb-4">
          The generative AI advisor is <strong className="text-sky-400 font-semibold">read-only</strong>. It cannot execute wire-transfers or modify accounts directly. Instead, it exports structured cryptographic payloads to our core banking gateway for deterministic execution.
        </p>

        {/* JSON Terminal Screen */}
        <div className="relative bg-[#050505] rounded-xl border border-[#1a1a1a] overflow-hidden font-mono text-[11px] h-64 flex flex-col">
          <div className="bg-[#0a0a0a] px-4 py-2 border-b border-[#1a1a1a] flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-gray-400">
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              <span>payload_inspector.json</span>
            </div>
            {payload && (
              <button
                onClick={handleCopy}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors"
                title="Copy Payload"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-sky-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          <div className="flex-1 p-4 overflow-y-auto text-sky-400 bg-[#050505] leading-relaxed scrollbar-thin">
            {payload ? (
              <pre className="whitespace-pre-wrap">{JSON.stringify(payload, null, 2)}</pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 gap-2">
                <ArrowRightLeft className="w-8 h-8 text-gray-800 animate-pulse" />
                <span className="text-[11px]">Awaiting payload emission from Orchestrator...</span>
                <span className="text-[9px] text-gray-600 font-sans">Trigger an action or ask Aura to sweep/rebalance.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* API rails status labels */}
      <div className="grid grid-cols-2 gap-2 mt-4 text-[9px] font-mono text-gray-500 border-t border-[#1a1a1a] pt-4">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span>ISO 20022 Schema Rails</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span>Mutual TLS (mTLS) Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          <span>Token Authority (OAuth 2.0)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          <span>HSM Cryptographic Signature</span>
        </div>
      </div>
    </div>
  );
}
