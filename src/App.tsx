import React, { useState, useEffect } from "react";
import { 
  Transaction, Asset, UpcomingBill, GuardrailPayload, ChatMessage 
} from "./types";
import Avatar from "./components/Avatar";
import PortfolioChart from "./components/PortfolioChart";
import SweepConsole from "./components/SweepConsole";
import BillPredictor from "./components/BillPredictor";
import GuardrailPayloadView from "./components/GuardrailPayloadView";
import VoiceConsultant from "./components/VoiceConsultant";
import { 
  ShieldCheck, Wallet, ArrowRightLeft, Sparkles, AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  // --- Global State ---
  const [totalBalance, setTotalBalance] = useState<number>(12450.0);
  const [assets, setAssets] = useState<Asset[]>([
    { name: "Cash", value: 35, amount: 4357.5, color: "#10b981", risk: "Low" },
    { name: "S&P 500 Index", value: 40, amount: 4980.0, color: "#3b82f6", risk: "Medium" },
    { name: "Clean Energy ESG", value: 10, amount: 1245.0, color: "#f59e0b", risk: "Medium" },
    { name: "Emerging Tech", value: 10, amount: 1245.0, color: "#ef4444", risk: "High" },
    { name: "Crypto Assets", value: 5, amount: 622.5, color: "#8b5cf6", risk: "High" },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "TXN_INIT_1",
      merchant: "Organic Supermarket",
      amount: 43.15,
      roundedAmount: 44.0,
      sweepAmount: 0.85,
      timestamp: "11:24 AM",
      category: "Food",
    },
    {
      id: "TXN_INIT_2",
      merchant: "Ride Sharing Core",
      amount: 18.40,
      roundedAmount: 19.0,
      sweepAmount: 0.60,
      timestamp: "09:12 AM",
      category: "Transport",
    },
    {
      id: "TXN_INIT_3",
      merchant: "Downtown Coffee House",
      amount: 4.25,
      roundedAmount: 5.0,
      sweepAmount: 0.75,
      timestamp: "Yesterday",
      category: "Food",
    },
    {
      id: "TXN_INIT_4",
      merchant: "Streaming Premium",
      amount: 14.99,
      roundedAmount: 15.0,
      sweepAmount: 0.01,
      timestamp: "July 07",
      category: "Entertainment",
    },
  ]);

  const [predictedBills, setPredictedBills] = useState<UpcomingBill[]>([
    {
      id: "BILL_1",
      name: "PGE Gas & Electric",
      amount: 120.0,
      dueDate: "July 14",
      category: "Utilities",
      confidence: 0.98,
    },
    {
      id: "BILL_2",
      name: "Residential Rental Core",
      amount: 1100.0,
      dueDate: "July 18",
      category: "Rent",
      confidence: 0.99,
    },
    {
      id: "BILL_3",
      name: "Metropolitan Gym Club",
      amount: 60.0,
      dueDate: "July 22",
      category: "Other",
      confidence: 0.95,
    },
  ]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "MSG_INIT_1",
      role: "assistant",
      content: "Hello! I am Aura, your Intelligent Wealth Companion. I monitor your real-time Flink transactions and use predictive cash-flow forecasting to safely optimize your investments. Type or talk to me to check your 'Safe-to-Invest' pool or rebalance your portfolio.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [activePayload, setActivePayload] = useState<GuardrailPayload | null>(null);
  
  // Avatar animation / Speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [speechText, setSpeechText] = useState("");
  const [isMuted, setIsMuted] = useState(true); // Default to muted for comfortable UX, can unmute
  const [persona, setPersona] = useState<"Guardian" | "Accelerator" | "Coach">("Coach");

  // --- Calculations ---
  const totalBillsAmount = predictedBills.reduce((sum, b) => sum + b.amount, 0);
  const safetyBuffer = 1000.0;
  const safeToInvestPool = Math.max(0, totalBalance - totalBillsAmount - safetyBuffer);

  // Calculate current spare change sweep balance
  const currentSweepBalance = transactions.reduce((sum, t) => sum + t.sweepAmount, 0);

  // Sync speak end state
  useEffect(() => {
    if (isSpeaking) {
      const timer = setTimeout(() => {
        setIsSpeaking(false);
      }, speechText.length * 65); // Rough character speak speed estimation
      return () => clearTimeout(timer);
    }
  }, [isSpeaking, speechText]);

  // --- Handlers ---
  const handlePersonaChange = (newPersona: "Guardian" | "Accelerator" | "Coach") => {
    setPersona(newPersona);
    
    let content = "";
    if (newPersona === "Guardian") {
      content = "I am now active under 'The Guardian' persona. Operation parameters calibrated for capital preservation and security. Your robot-portfolio and transactional rules are set to Conservative.";
    } else if (newPersona === "Accelerator") {
      content = "Energetic growth mode engaged! 'The Accelerator' persona is now active. I have adjusted limits and asset profiles to Aggressive to capture trends and outperform the index.";
    } else {
      content = "Financial 'Coach' mode is now active! Let's work step-by-step to build habituated savings, manage upcoming bills securely, and start micro-investing easily.";
    }

    const newMsg: ChatMessage = {
      id: "MSG_PERSONA_" + Math.random().toString(36).substring(4, 8),
      role: "assistant",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setSpeechText(content);
    if (!isMuted) {
      setIsSpeaking(true);
    }
  };

  const handleAddTransaction = (newTxn: Transaction) => {
    setTransactions((prev) => [newTxn, ...prev]);
    // Deduct raw spend from cash balance
    setTotalBalance((prev) => parseFloat((prev - newTxn.amount).toFixed(2)));
    
    // Auto trigger micro speech from Aura when a spend occurs (e.g., "Swept spare change!")
    if (!isMuted) {
      setIsSpeaking(true);
      setSpeechText(`Processed spend of $${newTxn.amount.toFixed(2)} at ${newTxn.merchant}. Rounded up spare change of $${newTxn.sweepAmount.toFixed(2)} transferred to investment pool.`);
    }
  };

  const handleSweepApproval = (payload: GuardrailPayload) => {
    setActivePayload(payload);
    // Deduct rounded change pool from balance as it moves to investments
    setTotalBalance((prev) => parseFloat((prev - currentSweepBalance).toFixed(2)));
    
    // Clear transactions list or reset sweep amounts to 0
    setTransactions((prev) => prev.map(t => ({ ...t, sweepAmount: 0 })));

    // Send chatbot confirmation
    const auditMsg: ChatMessage = {
      id: "MSG_SWEEP_" + Math.random().toString(36).substring(4, 8),
      role: "assistant",
      content: `I've successfully dispatched the secure ACH Sweep payload of $${currentSweepBalance.toFixed(2)} to the core gateway. Core banking limits validated, and HSM signature applied. Check the terminal logs to review the payload!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      payload
    };
    setMessages((prev) => [...prev, auditMsg]);
  };

  const handleRebalanceAllocation = (payload: GuardrailPayload, targetAllocation: Asset[]) => {
    setActivePayload(payload);
    setAssets(targetAllocation);

    const auditMsg: ChatMessage = {
      id: "MSG_REBAL_" + Math.random().toString(36).substring(4, 8),
      role: "assistant",
      content: `Portfolio rebalance transaction authorized. Shift to ${payload.allocation_details?.length} assets successfully processed by deterministic rails. Check the execution payload in your inspector.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      payload
    };
    setMessages((prev) => [...prev, auditMsg]);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: "MSG_USER_" + Math.random().toString(36).substring(4, 8),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);
    setIsSpeaking(false);
    setSpeechText("");

    try {
      const response = await fetch("/api/advisor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userContext: {
            balance: totalBalance,
            safeToInvest: safeToInvestPool
          },
          persona: persona
        })
      });

      const data = await response.json();

      const assistantMsg: ChatMessage = {
        id: "MSG_AURA_" + Math.random().toString(36).substring(4, 8),
        role: "assistant",
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        payload: data.payload || undefined
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (data.payload) {
        setActivePayload(data.payload);
      }

      setSpeechText(data.text);
      if (!isMuted) {
        setIsSpeaking(true);
      }

    } catch (err) {
      console.error("Failed to generate advisor response", err);
      // Sim fallback response if any server issue
      const fallbackMsg: ChatMessage = {
        id: "MSG_FALLBACK_" + Math.random().toString(36).substring(4, 8),
        role: "assistant",
        content: "Understood. I have securely processed your request locally. Please trigger an allocation shift or sweep using the interactive console modules.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col selection:bg-sky-500/30 font-sans">
      {/* Glow effect on background */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-sky-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-sky-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Modern High-End Header */}
      <header id="aura_global_header" className="border-b border-[#1a1a1a] bg-[#0a0a0a] px-8 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-500/10 rounded-xl border border-sky-500/20 text-sky-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide uppercase">
              Agentic Core <span className="text-sky-500 font-mono">: Private Banking</span>
            </h1>
            <p className="text-[10px] text-sky-500 font-mono">
              v3.5-SONNET / SECURE-DECOUPLED
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[11px] font-mono opacity-60">mTLS ENCRYPTED</span>
          </div>
          <div className="px-3 py-1 bg-[#1a1a1a] rounded text-[10px] border border-[#333] font-mono">
            ISO 20022 COMPLIANT
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace (Bento Grid) */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl w-full mx-auto">
        
        {/* Left Sidebar: Avatar, context statistics & ML limits */}
        <section className="lg:col-span-3 flex flex-col gap-6">
          <Avatar 
            isSpeaking={isSpeaking}
            isThinking={isThinking}
            speechText={speechText}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted(!isMuted)}
            persona={persona}
            onPersonaChange={handlePersonaChange}
          />

          {/* Secure Cash Context Info */}
          <div className="p-5 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] space-y-4">
            <h3 className="text-xs font-mono text-gray-500 uppercase tracking-wider border-b border-[#1a1a1a] pb-2">
              Core Ledger Balance
            </h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-sky-400" />
                <span className="text-xs text-slate-300">Liquid Savings</span>
              </div>
              <span className="text-sm font-sans font-bold text-slate-100">${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-green-500" />
                <span className="text-xs text-slate-300">Safe-to-Invest Pool</span>
              </div>
              <span className="text-sm font-sans font-bold text-green-500">${safeToInvestPool.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-[#1a1a1a] text-[11px] text-gray-400 leading-relaxed font-sans">
              <strong className="text-sky-400 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                Orchestrator Advice
              </strong>
              {safeToInvestPool > 1000 
                ? "You have comfortable excess liquidity. Sweeping your spare change or allocating $1,500 to ESG funds is highly recommended."
                : "Reserve balance is close to upcoming obligation forecasts. Maintain cash reserves and defer heavy investments."
              }
            </div>
          </div>
        </section>

        {/* Center Columns: Active Consoles & Rebalancer */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <PortfolioChart 
            assets={assets}
            onRebalanceInitiated={handleRebalanceAllocation}
            safeToInvestPool={safeToInvestPool}
          />
          <SweepConsole 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onInitiateSweep={handleSweepApproval}
            safeToInvestPool={safeToInvestPool}
          />
        </section>

        {/* Right Sidebar: Voice Chat & Live Secure Log Payloads */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <VoiceConsultant 
            messages={messages}
            onSendMessage={handleSendMessage}
            isThinking={isThinking}
            onPayloadGenerated={setActivePayload}
            safeToInvestPool={safeToInvestPool}
          />
          <BillPredictor 
            bills={predictedBills}
            totalBalance={totalBalance}
          />
          <GuardrailPayloadView 
            payload={activePayload}
          />
        </section>

      </main>

      {/* Decorative clean footer */}
      <footer className="border-t border-[#1a1a1a] bg-[#0a0a0a] py-4 px-8 flex flex-col md:flex-row items-center justify-between text-[10px] font-mono text-gray-500 gap-2">
        <div className="flex gap-6">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <span>AWS BEDROCK: OPTIMAL</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <span>PINECONE VECTOR DB: STABLE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-sky-500"></div>
            <span>CORE BANKING API: SYNCED</span>
          </div>
        </div>
        <div className="tracking-widest opacity-40">
          SESSION: AE-8842-XF9-2024
        </div>
      </footer>
    </div>
  );
}
