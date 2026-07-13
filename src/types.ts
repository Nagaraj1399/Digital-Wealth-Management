export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  roundedAmount: number;
  sweepAmount: number;
  timestamp: string;
  category: 'Food' | 'Transport' | 'Shopping' | 'Utilities' | 'Entertainment' | 'Other';
}

export interface Asset {
  name: string;
  value: number; // Percentage, e.g., 40 for 40%
  amount: number; // Dollar value
  color: string;
  risk: 'Low' | 'Medium' | 'High';
}

export interface UpcomingBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  confidence: number; // ML predictive confidence
}

export interface GuardrailPayload {
  transaction_id: string;
  timestamp: string;
  service: 'ACH_SWEEP' | 'PORTFOLIO_REBALANCE' | 'WEALTH_TRANSFER';
  sender_account: string;
  recipient_account: string;
  amount: number;
  currency: string;
  security_verification: {
    mfa_required: boolean;
    kyc_status: 'VERIFIED' | 'PENDING';
    compliance_limit_check: 'PASSED' | 'FAILED';
    max_limit_usd: number;
  };
  allocation_details?: { asset_name: string; percentage: number }[];
  raw_ai_rationale: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  payload?: GuardrailPayload; // Optional secure JSON payload if an action was triggered
}

export interface SafeToInvestReport {
  currentBalance: number;
  predictedOutflow: number; // Predicted bills + seasonal spending
  safetyBuffer: number;
  safeToInvestPool: number;
  recommendedSweep: number;
}
