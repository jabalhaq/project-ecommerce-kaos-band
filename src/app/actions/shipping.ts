// src/app/actions/shipping.ts

'use server';

import { INDONESIA_PROVINCES } from '@/lib/indonesia-regions';

const BITESHIP_BASE = 'https://api.biteship.com/v1';

function hasValidBiteshipKey(): boolean {
  const key = process.env.BITESHIP_API_KEY;
  return Boolean(key && !key.includes('your-') && key.trim().length > 10);
}

function biteshipHeaders() {
  return {
    Authorization: `Bearer ${process.env.BITESHIP_API_KEY}`,
    'Content-Type': 'application/json',
  };
}

// ── Provinces ─────────────────────────────────────────────────────────────────

export async function getProvinces() {
  if (hasValidBiteshipKey()) {
    try {
      const res = await fetch(`${BITESHIP_BASE}/maps/provinces?countries=ID`, {
        headers: biteshipHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.maps && Array.isArray(data.maps) && data.maps.length > 0) {
          return { provinces: data.maps as { id: string; name: string }[] };
        }
      }
    } catch (e: unknown) {
      console.warn('Biteship getProvinces failed, using local dataset fallback:', e);
    }
  }

  // Built-in Indonesian provinces fallback
  const provinces = INDONESIA_PROVINCES.map((p) => ({
    id: p.id,
    name: p.name,
  }));

  return { provinces };
}

// ── Cities ────────────────────────────────────────────────────────────────────

export async function getCities(provinceId?: string) {
  if (hasValidBiteshipKey() && provinceId) {
    try {
      const url = `${BITESHIP_BASE}/maps/cities?countries=ID&province_id=${encodeURIComponent(provinceId)}`;
      const res = await fetch(url, { headers: biteshipHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.maps && Array.isArray(data.maps) && data.maps.length > 0) {
          return { cities: data.maps as { id: string; name: string }[] };
        }
      }
    } catch (e: unknown) {
      console.warn('Biteship getCities failed, using local dataset fallback:', e);
    }
  }

  // Built-in Indonesian cities fallback
  if (!provinceId) {
    const allCities = INDONESIA_PROVINCES.flatMap((p) =>
      p.cities.map((c) => ({ id: c.id, name: `${c.name} (${p.name})`, postalCode: c.postalCode }))
    );
    return { cities: allCities };
  }

  const province = INDONESIA_PROVINCES.find(
    (p) =>
      p.id.toLowerCase() === provinceId.toLowerCase() ||
      p.name.toLowerCase() === provinceId.toLowerCase()
  );

  if (province) {
    return {
      cities: province.cities.map((c) => ({
        id: c.id,
        name: c.name,
        postalCode: c.postalCode,
      })),
    };
  }

  return { cities: [] };
}

// ── Subdistricts ──────────────────────────────────────────────────────────────

export async function getSubdistricts(cityId?: string) {
  if (hasValidBiteshipKey() && cityId) {
    try {
      const url = `${BITESHIP_BASE}/maps/districts?countries=ID&city_id=${encodeURIComponent(cityId)}`;
      const res = await fetch(url, { headers: biteshipHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.maps && Array.isArray(data.maps) && data.maps.length > 0) {
          return { subdistricts: data.maps as { id: string; name: string }[] };
        }
      }
    } catch (e: unknown) {
      console.warn('Biteship getSubdistricts failed, using local dataset fallback:', e);
    }
  }

  // Built-in Indonesian subdistricts fallback
  if (!cityId) {
    return { subdistricts: [] };
  }

  for (const prov of INDONESIA_PROVINCES) {
    const city = prov.cities.find(
      (c) =>
        c.id.toLowerCase() === cityId.toLowerCase() ||
        c.name.toLowerCase() === cityId.toLowerCase()
    );
    if (city) {
      return {
        subdistricts: city.subdistricts.map((s) => ({
          id: s.id,
          name: s.name,
          postalCode: s.postalCode || city.postalCode,
        })),
      };
    }
  }

  return { subdistricts: [] };
}

// ── Calculate shipping cost ───────────────────────────────────────────────────

export interface ShippingRate {
  courier_code: string;
  courier_name: string;
  service_code: string;
  service_name: string;
  price: number;
  min_day: number;
  max_day: number;
}

export async function calculateShippingCost({
  originSubdistrictId,
  destinationSubdistrictId,
  weightGrams,
  couriers,
}: {
  originSubdistrictId: string;
  destinationSubdistrictId: string;
  weightGrams: number;
  couriers?: string;
}) {
  try {
    const payload = {
      origin_latitude: undefined,
      origin_longitude: undefined,
      origin_postal_code: undefined,
      origin_district_id: originSubdistrictId,
      destination_district_id: destinationSubdistrictId,
      couriers: couriers ?? 'jne,jnt,sicepat,anteraja,gosend',
      items: [
        {
          name: 'Order Items',
          description: 'Vinyl Crate Products',
          value: 1,
          length: 30,
          width: 20,
          height: 5,
          weight: weightGrams,
          quantity: 1,
        },
      ],
    };
    const res = await fetch(`${BITESHIP_BASE}/rates/couriers`, {
      method: 'POST',
      headers: biteshipHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Biteship HTTP ${res.status}: ${body}`);
    }
    const data = await res.json();
    return { rates: data.pricing as ShippingRate[] };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.warn('calculateShippingCost Biteship API unavailable, using standard courier rates:', msg);
    
    // Standard rates fallback
    const fallbackRates: ShippingRate[] = [
      {
        courier_code: 'jne',
        courier_name: 'JNE',
        service_code: 'REG',
        service_name: 'JNE Regular',
        price: 20000,
        min_day: 2,
        max_day: 3,
      },
      {
        courier_code: 'jnt',
        courier_name: 'J&T',
        service_code: 'EZ',
        service_name: 'J&T Express (EZ)',
        price: 22000,
        min_day: 2,
        max_day: 3,
      },
      {
        courier_code: 'sicepat',
        courier_name: 'SiCepat',
        service_code: 'REG',
        service_name: 'SiCepat Regular',
        price: 24000,
        min_day: 1,
        max_day: 2,
      },
      {
        courier_code: 'jne',
        courier_name: 'JNE',
        service_code: 'YES',
        service_name: 'JNE YES (Yakin Esok Sampai)',
        price: 36000,
        min_day: 1,
        max_day: 1,
      },
    ];

    return { rates: fallbackRates };
  }
}
