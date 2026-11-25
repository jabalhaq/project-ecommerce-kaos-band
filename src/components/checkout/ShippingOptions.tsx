'use client';

import React, { useState, useEffect } from 'react';
import { Truck, Clock, ShieldCheck } from 'lucide-react';
import { formatIDR } from '@/lib/utils';

export interface CourierOption {
  id: string;
  courier: string;
  service: string;
  name: string;
  estimate: string;
  price: number;
}

interface ShippingOptionsProps {
  selectedCourierId?: string;
  onSelectCourier?: (courier: CourierOption) => void;
  destinationProvinceId?: string;
}

export const DEFAULT_COURIERS: CourierOption[] = [
  {
    id: 'jne-reg',
    courier: 'JNE',
    service: 'REG',
    name: 'JNE Regular',
    estimate: '2-3 Business Days',
    price: 20000,
  },
  {
    id: 'jnt-ez',
    courier: 'J&T',
    service: 'EZ',
    name: 'J&T Express (EZ)',
    estimate: '2-3 Business Days',
    price: 22000,
  },
  {
    id: 'sicepat-reg',
    courier: 'SiCepat',
    service: 'REG',
    name: 'SiCepat Regular',
    estimate: '1-2 Business Days',
    price: 24000,
  },
  {
    id: 'jne-yes',
    courier: 'JNE',
    service: 'YES',
    name: 'JNE YES (Next Day Express)',
    estimate: '1 Business Day (Next Day)',
    price: 36000,
  },
];

export default function ShippingOptions({
  selectedCourierId,
  onSelectCourier,
  destinationProvinceId,
}: ShippingOptionsProps) {
  const [internalSelectedId, setInternalSelectedId] = useState(
    selectedCourierId || 'jne-reg'
  );

  // Compute rates based on destination province
  const getCourierRates = (): CourierOption[] => {
    let multiplier = 1.0;
    if (destinationProvinceId) {
      const pid = destinationProvinceId.toLowerCase();
      if (pid.includes('bali') || pid.includes('sumatera')) {
        multiplier = 1.35;
      } else if (pid.includes('kalimantan') || pid.includes('sulawesi') || pid.includes('ntb')) {
        multiplier = 1.6;
      } else if (pid.includes('papua') || pid.includes('maluku') || pid.includes('ntt')) {
        multiplier = 2.2;
      }
    }

    return DEFAULT_COURIERS.map((c) => ({
      ...c,
      price: Math.round((c.price * multiplier) / 1000) * 1000,
    }));
  };

  const currentRates = getCourierRates();

  useEffect(() => {
    if (selectedCourierId) {
      setInternalSelectedId(selectedCourierId);
    }
  }, [selectedCourierId]);

  const handleSelect = (courier: CourierOption) => {
    setInternalSelectedId(courier.id);
    if (onSelectCourier) {
      onSelectCourier(courier);
    }
  };

  // Trigger initial selection to parent
  useEffect(() => {
    const selected = currentRates.find((c) => c.id === internalSelectedId) || currentRates[0];
    if (onSelectCourier && selected) {
      onSelectCourier(selected);
    }
  }, [destinationProvinceId]);

  return (
    <div className="bg-[#0e0e0e]/90 border border-[#D97706]/30 backdrop-blur-xl p-6 sm:p-7 space-y-5 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] relative overflow-hidden analog-noise">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D97706]/15 border border-[#D97706]/40 flex items-center justify-center text-[#D97706]">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#F4EBD9]">
              Shipping Courier
            </h2>
            <p className="text-[11px] font-mono text-[#F4EBD9]/50 uppercase tracking-wider">
              Select Courier &amp; Delivery Estimate
            </p>
          </div>
        </div>
      </div>

      {/* Courier List */}
      <div className="space-y-3">
        {currentRates.map((courier) => {
          const isSelected = internalSelectedId === courier.id;
          return (
            <div
              key={courier.id}
              onClick={() => handleSelect(courier)}
              className={`flex items-center justify-between p-4 border rounded-xl cursor-pointer transition-all duration-200 select-none ${
                isSelected
                  ? 'border-[#D97706] bg-[#D97706]/10 shadow-[0_0_20px_rgba(217,119,6,0.15)]'
                  : 'border-white/[0.08] bg-black/40 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <input
                  type="radio"
                  name="courierOption"
                  checked={isSelected}
                  onChange={() => handleSelect(courier)}
                  className="w-4 h-4 rounded-full bg-black/60 border border-white/20 accent-[#D97706] cursor-pointer"
                />
                <div>
                  <p className="text-xs font-bold font-mono text-[#F4EBD9] uppercase tracking-wider">
                    {courier.name}
                  </p>
                  <p className="text-[11px] text-[#F4EBD9]/50 font-mono flex items-center gap-1.5 mt-0.5">
                    <Clock className="h-3 w-3 text-[#D97706]/70" />
                    <span>Est. Delivery: {courier.estimate}</span>
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold font-mono text-[#D97706] bg-[#D97706]/10 border border-[#D97706]/30 px-2.5 py-1 rounded">
                {formatIDR(courier.price)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 text-[10px] text-[#F4EBD9]/40 font-mono pt-2 border-t border-white/[0.06]">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>Orders are securely packed with double bubble wrap and waterproof polymailers.</span>
      </div>
    </div>
  );
}
