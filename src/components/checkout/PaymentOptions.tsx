'use client';

import React from 'react';
import {
  QrCode,
  Building2,
  CreditCard,
  Zap,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export interface PaymentMethodOption {
  id: string;
  name: string;
  category: 'qris' | 'va' | 'card' | 'instant';
  description: string;
  badge?: string;
  provider: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'qris',
    name: 'QRIS (All E-Wallets & Mobile Banking)',
    category: 'qris',
    description: 'GoPay, OVO, DANA, ShopeePay, BCA QRIS, Livin Mandiri',
    badge: 'Auto Verified',
    provider: 'QRIS',
  },
  {
    id: 'bca_va',
    name: 'BCA Virtual Account',
    category: 'va',
    description: 'Automated transfer via BCA Mobile, KlikBCA, or ATM',
    badge: 'Instant Confirm',
    provider: 'Bank Central Asia',
  },
  {
    id: 'mandiri_va',
    name: 'Mandiri Virtual Account',
    category: 'va',
    description: 'Transfer via Livin’ by Mandiri or Mandiri ATM',
    badge: 'Instant Confirm',
    provider: 'Bank Mandiri',
  },
  {
    id: 'bni_va',
    name: 'BNI Virtual Account',
    category: 'va',
    description: 'Transfer via BNI Mobile Banking, Internet Banking, or ATM',
    badge: 'Instant Confirm',
    provider: 'Bank BNI',
  },
  {
    id: 'bri_va',
    name: 'BRI Virtual Account (BRIVA)',
    category: 'va',
    description: 'Transfer via BRImo app or BRI ATM network',
    badge: 'Instant Confirm',
    provider: 'Bank BRI',
  },
  {
    id: 'credit_card',
    name: 'Credit / Online Debit Card',
    category: 'card',
    description: 'Visa, Mastercard, JCB with 3D-Secure verification',
    badge: '256-Bit Encrypted',
    provider: 'Visa / Mastercard',
  },
  {
    id: 'instant_paid',
    name: 'Instant Pay Simulation (Auto Confirmed)',
    category: 'instant',
    description: 'Immediate payment confirmation for your order',
    badge: 'Instant Paid',
    provider: 'SALAH SKENA Pay',
  },
];

interface PaymentOptionsProps {
  selectedMethodId: string;
  onSelectMethod: (method: PaymentMethodOption) => void;
}

export default function PaymentOptions({
  selectedMethodId,
  onSelectMethod,
}: PaymentOptionsProps) {
  const getCategoryIcon = (category: PaymentMethodOption['category']) => {
    switch (category) {
      case 'qris':
        return <QrCode className="w-5 h-5 text-[#D97706]" />;
      case 'va':
        return <Building2 className="w-5 h-5 text-[#D97706]" />;
      case 'card':
        return <CreditCard className="w-5 h-5 text-[#D97706]" />;
      case 'instant':
        return <Zap className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="bg-[#0e0e0e]/90 border border-white/[0.08] backdrop-blur-xl p-6 sm:p-7 space-y-6 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] relative overflow-hidden analog-noise">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#F4EBD9]">
            Payment Method
          </h2>
          <p className="text-xs text-[#F4EBD9]/60 font-mono mt-0.5">
            SELECT YOUR PREFERRED PAYMENT OPTION
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Safe &amp; Verified</span>
        </div>
      </div>

      {/* Methods List */}
      <div className="grid grid-cols-1 gap-3">
        {PAYMENT_METHODS.map((method) => {
          const isSelected = method.id === selectedMethodId;

          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method)}
              className={`w-full text-left p-4 rounded-xl transition-all duration-200 border flex items-start gap-4 ${
                isSelected
                  ? 'bg-[#D97706]/10 border-[#D97706] shadow-[0_0_20px_rgba(217,119,6,0.18)]'
                  : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04]'
              }`}
            >
              {/* Icon Box */}
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
                  isSelected
                    ? 'bg-[#D97706]/20 border-[#D97706]/50'
                    : 'bg-white/[0.04] border-white/10'
                }`}
              >
                {getCategoryIcon(method.category)}
              </div>

              {/* Text Information */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-bold truncate ${
                      isSelected ? 'text-[#F4EBD9]' : 'text-[#F4EBD9]/90'
                    }`}
                  >
                    {method.name}
                  </span>
                  {method.badge && (
                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                        isSelected
                          ? 'bg-[#D97706] text-[#121212] font-bold'
                          : 'bg-white/10 text-[#F4EBD9]/60'
                      }`}
                    >
                      {method.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#F4EBD9]/50 font-sans mt-0.5">
                  {method.description}
                </p>
              </div>

              {/* Selection Checkmark */}
              <div className="pt-0.5 shrink-0">
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                    isSelected
                      ? 'border-[#D97706] bg-[#D97706] text-[#121212]'
                      : 'border-white/20 bg-transparent'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Security Footer Notice */}
      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#F4EBD9]/50">
        <span>Zero transaction admin fees</span>
        <span>Protected by TLS 1.3 Encryption</span>
      </div>
    </div>
  );
}
