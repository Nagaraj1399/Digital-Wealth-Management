import React, { useState, useEffect } from "react";
import { Transaction, GuardrailPayload } from "../types";
import { CreditCard, DollarSign, ArrowRight, ShieldCheck, Plus, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SweepConsoleProps {
  transactions: Transaction[];
  onAddTransaction: (txn: Transaction) => void;
  onInitiateSweep: (payload: GuardrailPayload) => void;
  safeToInvestPool: number;
}

export default function SweepConsole({
  transactions,
  onAddTransaction,
  onInitiateSweep,
  safeToInvestPool,
}: SweepConsoleProps) {
  const [accumulatingSweep, setAccumulatingSweep] = useState(0);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const total = transactions.reduce((sum, t) => sum + t.sweepAmount, 0);
    setAccumulatingSweep(total);
  }, [transactions]);

  // Simulate incoming real-time transaction
  const handleSimulateTransaction = () => {
    const merchants = [
      { name: "Coffee Roasters", category: "Food" as const },
      { name: "Metro Transit", category: "Transport" as const },
      { name: "Organic Grocers", category: "Food" as const },
      { name: "App Subscription", category: "Shopping" as const },
      { name: "Cinema & Drinks", category: "Entertainment" as const },
    ];
    const select = merchants[Math.floor(Math.random() * merchants.length)];
    const randomAmount = Math.random() * 12 + 1;
    const amount = parseFloat(randomAmount.toFixed(2));
    const roundedAmount = Math.ceil(amount);
    const sweepAmount = parseFloat((roundedAmount - amount).toFixed(2));

    const newTxn: Transaction = {
      id: "TXN_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      merchant: select.name,
      amount,
      roundedAmount,
      sweepAmount,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      category: select.category,
    };

    onAddTransaction(newTxn);
  };

  const handleSweepClick = () => {
    // Generate secure execution payload
    const payload: GuardrailPayload = {
      transaction_id: "TXN_AURA_SWEEP_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      timestamp: new Date().toISOString(),
      service: "ACH_SWEEP",
      sender_account: "ACT_DEBIT_9901",
      recipient_account: "ACT_WEALTH_4422",
      amount: parseFloat(accumulatingSweep.toFixed(2)),
      currency: "USD",
      security_verification: {
        mfa_required: true,
        kyc_status: "VERIFIED",
        compliance_limit_check: "PASSED",
        max_limit_usd: 10000,
      },
      raw_ai_rationale: `Automated micro-saving sweep consolidating $${accumulatingSweep.toFixed(2)} in spare change into optimized clean energy funds.`
    };

    onInitiateSweep(payload);
    setShowApprovalModal(true);
  };

  const handleApprove = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowApprovalModal(false);
      setSuccessMsg(`Sweep of $${accumulatingSweep.toFixed(2)} completed successfully!`);
      setTimeout(() => setSuccessMsg(""), 4000);
    }, 1500);
  };

  return (
    <div id="sweep_console_card" className="p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-lg flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/20">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-sans font-medium text-slate-100 tracking-tight">Spare Change Sweep</h2>
              <p className="text-[10px] font-mono text-gray-500">APACHE FLINK STREAMING PIPELINE</p>
            </div>
          </div>
          <button
            onClick={handleSimulateTransaction}
            className="flex items-center gap-1 text-[11px] font-sans font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30 px-2.5 py-1 rounded-lg hover:bg-sky-500/25 active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Simulate Spend
          </button>
        </div>

        {/* Dashboard sweep numbers */}
        <div className="bg-black/50 rounded-xl p-4 border border-[#1a1a1a] mb-5 text-center relative overflow-hidden">
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            <span className="text-[9px] font-mono text-green-500">REALTIME STREAM</span>
          </div>

          <span className="text-xs text-gray-400 block mb-1">Accumulated Spare Change</span>
          <span className="text-3xl font-sans font-bold text-green-500 font-mono">
            ${accumulatingSweep.toFixed(2)}
          </span>
          <p className="text-[10px] text-gray-500 mt-1 font-sans">
            Ready to transfer to investment core
          </p>

          <button
            onClick={handleSweepClick}
            disabled={accumulatingSweep <= 0}
            className="w-full mt-3 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:hover:bg-sky-500 text-black text-xs font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Approve ACH Sweep Transfer
          </button>
        </div>

        {/* Success alert message */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-green-950/20 text-green-300 rounded-xl border border-green-900/30 text-xs flex items-center gap-2 mb-4"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-green-400" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stream lists */}
        <h3 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2.5">
          Transaction Stream Feed (Flink Layer)
        </h3>

        <div className="space-y-2 max-h-[175px] overflow-y-auto pr-1">
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="flex items-center justify-between p-2.5 bg-black/40 rounded-lg border border-[#1a1a1a] text-xs hover:bg-black/60 transition-colors"
            >
              <div>
                <div className="font-semibold text-slate-200">{txn.merchant}</div>
                <div className="text-[10px] text-gray-500 mt-0.5 font-mono">
                  Original: ${txn.amount.toFixed(2)} &bull; Rounded: ${txn.roundedAmount.toFixed(2)}
                </div>
              </div>
              <div className="text-right">
                <span className="font-semibold text-green-500 font-mono">+${txn.sweepAmount.toFixed(2)}</span>
                <span className="block text-[9px] text-gray-500 font-mono">{txn.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verification modal representing Native Mobile Approval Prompt */}
      {showApprovalModal && (
        <div id="sweep_approval_modal" className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-sans font-semibold text-slate-100">Native Core Authorization</h3>
                <p className="text-xs text-gray-500">SAFE-ACCESS OUT-OF-BAND PROTOCOL</p>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              The AI Orchestrator has proposed the following ACH Spare Change Sweep. You must confirm this transfer. Money is executed via high-security, deterministic banking APIs.
            </p>

            <div className="bg-black/60 p-4 rounded-xl border border-[#1a1a1a] space-y-2 mb-4 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-gray-500">Service:</span>
                <span className="text-sky-400 font-semibold">ACH_SWEEP (MFA Required)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Source Debit Account:</span>
                <span className="text-slate-200">ACT_DEBIT_9901</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Destination Wealth Core:</span>
                <span className="text-slate-200">ACT_WEALTH_4422</span>
              </div>
              <div className="flex justify-between border-t border-[#1a1a1a] pt-2 font-bold">
                <span className="text-gray-400">Sweep Total:</span>
                <span className="text-green-500">${accumulatingSweep.toFixed(2)} USD</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="flex-1 bg-black hover:bg-[#111] text-gray-300 text-xs font-semibold py-2 px-4 rounded-lg border border-[#1a1a1a] transition-colors"
              >
                Cancel Transfer
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="flex-1 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-black text-xs font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-1"
              >
                {isProcessing ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-black border-t-transparent rounded-full"
                    />
                    Verifying...
                  </>
                ) : (
                  <>
                    Confirm & Sweep
                    <ArrowRight className="w-3.5 h-3.5 text-black" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
