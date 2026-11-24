'use client';

import React, { useState, useEffect } from 'react';
import { getProvinces, getCities, getSubdistricts } from '@/app/actions/shipping';
import { MapPin, CheckCircle2, Loader2, Sparkles, Building2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface AddressData {
  receiverName: string;
  phone: string;
  street: string;
  provinceId: string;
  provinceName: string;
  cityId: string;
  cityName: string;
  subdistrictId: string;
  subdistrictName: string;
  postalCode: string;
  saveAddress: boolean;
}

interface AddressFormProps {
  value?: AddressData;
  onChange?: (data: AddressData) => void;
}

export default function AddressForm({ value, onChange }: AddressFormProps) {
  const [provinces, setProvinces] = useState<{ id: string; name: string }[]>([]);
  const [cities, setCities] = useState<{ id: string; name: string; postalCode?: string }[]>([]);
  const [subdistricts, setSubdistricts] = useState<{ id: string; name: string; postalCode?: string }[]>([]);

  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingSubdistricts, setLoadingSubdistricts] = useState(false);

  const [selectedProvinceId, setSelectedProvinceId] = useState(value?.provinceId || '');
  const [selectedCityId, setSelectedCityId] = useState(value?.cityId || '');
  const [selectedSubdistrictId, setSelectedSubdistrictId] = useState(value?.subdistrictId || '');

  const [receiverName, setReceiverName] = useState(value?.receiverName || '');
  const [phone, setPhone] = useState(value?.phone || '');
  const [street, setStreet] = useState(value?.street || '');
  const [postalCode, setPostalCode] = useState(value?.postalCode || '');
  const [saveAddress, setSaveAddress] = useState(value?.saveAddress ?? true);
  const [manualSubdistrict, setManualSubdistrict] = useState(false);
  const [customSubdistrictText, setCustomSubdistrictText] = useState('');

  // 1. Fetch provinces & Pre-fill from Supabase Auth profile and saved address
  useEffect(() => {
    let isMounted = true;

    // Load Indonesian provinces
    getProvinces()
      .then((res) => {
        if (!isMounted) return;
        if (res.provinces && res.provinces.length > 0) {
          setProvinces(res.provinces);
        }
      })
      .finally(() => {
        if (isMounted) setLoadingProvinces(false);
      });

    // Load logged-in user profile & primary address if not already filled
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!isMounted || !user) return;

      try {
        const { data: profile } = await (supabase.from('profiles') as any)
          .select('full_name, phone')
          .eq('id', user.id)
          .single();

        if (profile) {
          if (!receiverName && profile.full_name) {
            setReceiverName(profile.full_name);
          }
          if (!phone && profile.phone) {
            setPhone(profile.phone);
          }
        }

        // Check if user has a saved primary address
        const { data: savedAddr } = await (supabase.from('addresses') as any)
          .select('*')
          .eq('user_id', user.id)
          .order('is_primary', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (savedAddr) {
          if (!receiverName && savedAddr.receiver_name) setReceiverName(savedAddr.receiver_name);
          if (!phone && savedAddr.phone) setPhone(savedAddr.phone);
          if (!street && savedAddr.street) setStreet(savedAddr.street);
          if (!postalCode && savedAddr.postal_code) setPostalCode(savedAddr.postal_code);
          if (savedAddr.province_name) {
            setSelectedProvinceId(savedAddr.subdistrict_id || savedAddr.province_name);
          }
        }
      } catch (err) {
        console.warn('AddressForm profile load err:', err);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Cascade: When Province changes, load Cities
  useEffect(() => {
    if (!selectedProvinceId) {
      setCities([]);
      setSelectedCityId('');
      setSubdistricts([]);
      setSelectedSubdistrictId('');
      return;
    }

    setLoadingCities(true);
    getCities(selectedProvinceId)
      .then((res) => {
        if (res.cities && res.cities.length > 0) {
          setCities(res.cities);
        } else {
          setCities([]);
        }
      })
      .catch((err) => {
        console.error('getCities error:', err);
        setCities([]);
      })
      .finally(() => {
        setLoadingCities(false);
      });

    // Reset dependent levels
    setSelectedCityId('');
    setSubdistricts([]);
    setSelectedSubdistrictId('');
  }, [selectedProvinceId]);

  // 3. Cascade: When City changes, load Subdistricts
  useEffect(() => {
    if (!selectedCityId) {
      setSubdistricts([]);
      setSelectedSubdistrictId('');
      return;
    }

    setLoadingSubdistricts(true);
    getCubdistrictsData(selectedCityId);
  }, [selectedCityId]);

  const getCubdistrictsData = (cityId: string) => {
    getSubdistricts(cityId)
      .then((res) => {
        if (res.subdistricts && res.subdistricts.length > 0) {
          setSubdistricts(res.subdistricts);
        } else {
          setSubdistricts([]);
        }
      })
      .catch((err) => {
        console.error('getSubdistricts error:', err);
        setSubdistricts([]);
      })
      .finally(() => {
        setLoadingSubdistricts(false);
      });

    setSelectedSubdistrictId('');
  };

  // 4. Update parent callback whenever any field changes
  useEffect(() => {
    if (!onChange) return;

    const provinceObj = provinces.find((p) => p.id === selectedProvinceId);
    const cityObj = cities.find((c) => c.id === selectedCityId);
    const subdistrictObj = subdistricts.find((s) => s.id === selectedSubdistrictId);

    const subName = manualSubdistrict ? customSubdistrictText : (subdistrictObj?.name || '');

    onChange({
      receiverName,
      phone,
      street,
      provinceId: selectedProvinceId,
      provinceName: provinceObj?.name || '',
      cityId: selectedCityId,
      cityName: cityObj?.name || '',
      subdistrictId: selectedSubdistrictId,
      subdistrictName: subName,
      postalCode,
      saveAddress,
    });
  }, [
    receiverName,
    phone,
    street,
    selectedProvinceId,
    selectedCityId,
    selectedSubdistrictId,
    customSubdistrictText,
    manualSubdistrict,
    postalCode,
    saveAddress,
    provinces,
    cities,
    subdistricts,
    onChange,
  ]);

  const handleProvinceSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedProvinceId(e.target.value);
  };

  const handleCitySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cityId = e.target.value;
    setSelectedCityId(cityId);

    const foundCity = cities.find((c) => c.id === cityId);
    if (foundCity?.postalCode && !postalCode) {
      setPostalCode(foundCity.postalCode);
    }
  };

  const handleSubdistrictSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subId = e.target.value;
    setSelectedSubdistrictId(subId);

    const foundSub = subdistricts.find((s) => s.id === subId);
    if (foundSub?.postalCode) {
      setPostalCode(foundSub.postalCode);
    }
  };

  return (
    <div className="bg-[#0e0e0e]/90 border border-[#D97706]/30 backdrop-blur-xl p-6 sm:p-7 space-y-6 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] relative overflow-hidden analog-noise">
      {/* Ambient corner light */}
      <div className="absolute -top-16 -right-16 w-36 h-36 bg-[#D97706]/10 rounded-full blur-[60px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D97706]/15 border border-[#D97706]/40 flex items-center justify-center text-[#D97706]">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#F4EBD9]">
              Alamat Pengiriman
            </h2>
            <p className="text-[11px] font-mono text-[#F4EBD9]/50 uppercase tracking-wider">
              Destinasi Pengiriman Paket Merchandise
            </p>
          </div>
        </div>
        <span className="text-[9px] font-mono tracking-widest text-[#D97706]/80 bg-[#D97706]/10 border border-[#D97706]/30 px-2 py-0.5 rounded uppercase">
          Indonesia Only
        </span>
      </div>

      {/* Form Fields: Receiver & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Nama Penerima *
          </label>
          <input
            type="text"
            required
            value={receiverName}
            onChange={(e) => setReceiverName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
          />
        </div>
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Nomor Telepon / WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="081234567890"
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
          />
        </div>
      </div>

      {/* Street Address */}
      <div>
        <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
          Alamat Lengkap (Jalan, RT/RW, No. Rumah / Patokan) *
        </label>
        <textarea
          rows={3}
          required
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          placeholder="Jl. Anggrek No. 24, RT 03 / RW 05, Kelurahan Gandaria (Pagar Hitam samping bengkel)"
          className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25 resize-none"
        />
      </div>

      {/* Cascading Selects: Province, City, Subdistrict */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* 1. Province Dropdown */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5 flex items-center justify-between">
            <span>Provinsi *</span>
            {loadingProvinces && <Loader2 className="h-3 w-3 animate-spin text-[#D97706]" />}
          </label>
          <select
            value={selectedProvinceId}
            onChange={handleProvinceSelect}
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all cursor-pointer"
          >
            <option value="" className="bg-[#121212] text-[#F4EBD9]/50">
              -- Pilih Provinsi ({provinces.length} Tersedia) --
            </option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#121212] text-[#F4EBD9]">
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* 2. City Dropdown */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5 flex items-center justify-between">
            <span>Kota / Kabupaten *</span>
            {loadingCities && <Loader2 className="h-3 w-3 animate-spin text-[#D97706]" />}
          </label>
          <select
            value={selectedCityId}
            onChange={handleCitySelect}
            disabled={!selectedProvinceId || loadingCities}
            className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="" className="bg-[#121212] text-[#F4EBD9]/50">
              {!selectedProvinceId
                ? 'Pilih Provinsi Dahulu'
                : cities.length > 0
                  ? `-- Pilih Kota / Kabupaten (${cities.length}) --`
                  : 'Memuat Kota...'}
            </option>
            {cities.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#121212] text-[#F4EBD9]">
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Subdistrict Dropdown */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5 flex items-center justify-between">
            <span>Kecamatan *</span>
            {loadingSubdistricts && <Loader2 className="h-3 w-3 animate-spin text-[#D97706]" />}
          </label>
          {manualSubdistrict ? (
            <input
              type="text"
              value={customSubdistrictText}
              onChange={(e) => setCustomSubdistrictText(e.target.value)}
              placeholder="Ketik nama kecamatan"
              className="w-full bg-black/50 border border-[#D97706]/70 focus:border-[#D97706] text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all"
            />
          ) : (
            <select
              value={selectedSubdistrictId}
              onChange={handleSubdistrictSelect}
              disabled={!selectedCityId || loadingSubdistricts}
              className="w-full bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="" className="bg-[#121212] text-[#F4EBD9]/50">
                {!selectedCityId
                  ? 'Pilih Kota Dahulu'
                  : subdistricts.length > 0
                    ? `-- Pilih Kecamatan (${subdistricts.length}) --`
                    : 'Memuat Kecamatan...'}
              </option>
              {subdistricts.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#121212] text-[#F4EBD9]">
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Manual Subdistrict Toggle & Postal Code */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#F4EBD9]/70 mb-1.5">
            Kode Pos *
          </label>
          <input
            type="text"
            required
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            placeholder="Contoh: 12110"
            maxLength={6}
            className="w-full sm:w-1/2 bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all placeholder:text-[#F4EBD9]/25"
          />
        </div>

        <div className="pt-2 sm:pt-4 flex items-center justify-start sm:justify-end">
          <button
            type="button"
            onClick={() => setManualSubdistrict(!manualSubdistrict)}
            className="text-[11px] font-mono text-[#D97706] hover:underline flex items-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {manualSubdistrict
                ? 'Gunakan daftar kecamatan standar'
                : 'Kecamatan tidak ada? Ketik manual'}
            </span>
          </button>
        </div>
      </div>

      {/* Save Address Checkbox */}
      <div className="pt-2 border-t border-white/[0.06]">
        <label className="flex items-center gap-2.5 cursor-pointer select-none group">
          <input
            type="checkbox"
            checked={saveAddress}
            onChange={(e) => setSaveAddress(e.target.checked)}
            className="w-4 h-4 rounded bg-black/60 border border-white/20 accent-[#D97706] cursor-pointer"
          />
          <span className="text-xs font-mono text-[#F4EBD9]/70 group-hover:text-[#F4EBD9] transition-colors">
            Simpan alamat ini sebagai alamat pengiriman utama saya
          </span>
        </label>
      </div>
    </div>
  );
}
