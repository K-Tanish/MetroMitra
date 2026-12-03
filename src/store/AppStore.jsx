import React, { createContext, useContext, useEffect, useState } from 'react';
import seedData from '../data/seed.json';

const STORAGE_KEY = 'pune_metro_rewards_store_v1';

function buildInitialState() {
  return {
    generatedAt: seedData.generatedAt,
    stations: seedData.stations || [],
    riders: seedData.riders || [],
    trips: seedData.trips || [],
    offers: seedData.offers || [],
    redemptions: seedData.redemptions || [],
    campaigns: seedData.campaigns || [],
    bookedTickets: [],
    selectedRiderId: seedData.riders?.[0]?.id || null,
  };
}

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.riders) && parsed.riders.length > 0) {
          return { ...buildInitialState(), ...parsed };
        }
      }
    } catch (err) {
      console.warn('Failed to load state from localStorage:', err);
    }
    return buildInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to persist state to localStorage:', err);
    }
  }, [state]);

  // Sync across tabs if someone opens /app and /operator in separate browser tabs
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          if (next && Array.isArray(next.riders)) {
            setState(next);
          }
        } catch {
          // ignore malformed storage event
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setSelectedRiderId = (riderId) => {
    setState((prev) => ({ ...prev, selectedRiderId: riderId }));
  };

  const redeemOffer = (riderId, offerId) => {
    const rider = state.riders.find((r) => r.id === riderId);
    const offer = state.offers.find((o) => o.id === offerId);
    if (!rider || !offer) {
      return { ok: false, error: 'Rider or offer not found.' };
    }
    const cost = Number(offer.pointsCost) || 0;
    if (rider.points < cost) {
      return { ok: false, error: `Need ${cost - rider.points} more points to redeem.` };
    }

    const prefix = (offer.line || 'PM').slice(0, 3).toUpperCase();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const code = `PMR-${prefix}-${randomDigits}`;
    const redemption = {
      id: `red-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      riderId,
      offerId,
      code,
      timestamp: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      riders: prev.riders.map((r) =>
        r.id === riderId ? { ...r, points: Math.max(0, r.points - cost) } : r
      ),
      redemptions: [redemption, ...prev.redemptions],
    }));

    return { ok: true, redemption };
  };

  const launchCampaign = ({
    name,
    operator,
    line,
    station,
    discountPct,
    window: timeWindow,
    target,
    pointsCost = 100,
    brandName,
  }) => {
    const campId = `camp-${Date.now()}`;
    const offerId = `offer-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);

    const resolvedLine =
      line ||
      state.stations.find((s) => s.name === station)?.line ||
      (operator === 'PITCMRL' ? 'Pink' : 'Purple');
    const resolvedOperator =
      operator || (resolvedLine === 'Pink' ? 'PITCMRL' : 'Maha-Metro');
    const targetLabelMap = {
      'off-peak': 'off-peak riders',
      'reverse-direction': 'reverse-direction riders',
      lapsed: 'lapsed riders',
      'new-pink': 'new Pink Line riders',
      all: 'all riders',
    };

    const campaign = {
      id: campId,
      name:
        name?.trim() ||
        `${discountPct}% off at ${station || `${resolvedLine} Line`} (${targetLabelMap[target] || target})`,
      operator: resolvedOperator,
      line: resolvedLine,
      station: station || `${resolvedLine} Line Stations`,
      discountPct: Number(discountPct) || 20,
      window: timeWindow || 'Off-peak (11:00–16:30)',
      target: target || 'off-peak',
      status: 'active',
      createdAt: today,
    };

    const offer = {
      id: offerId,
      brand: brandName?.trim() || `${station || resolvedLine + ' Hub'} Partner Offer`,
      description: `${campaign.discountPct}% off · ${campaign.window} · Targeted to ${targetLabelMap[campaign.target] || campaign.target}`,
      station: campaign.station,
      line: resolvedLine,
      operator: resolvedOperator,
      discountPct: campaign.discountPct,
      createdBy: 'operator',
      validFrom: today,
      validTo: '2026-12-31',
      target: campaign.target,
      pointsCost: Number(pointsCost) || 100,
      campaignId: campId,
    };

    setState((prev) => ({
      ...prev,
      campaigns: [campaign, ...prev.campaigns],
      offers: [offer, ...prev.offers],
    }));

    return { campaign, offer };
  };

  const addBrandOffer = ({
    brand,
    discountPct,
    station,
    description,
    pointsCost = 100,
    target = 'all',
  }) => {
    const stationObj = state.stations.find((s) => s.name === station);
    const line = stationObj?.line || 'Aqua';
    const operator = stationObj?.operator || 'Maha-Metro';
    const today = new Date().toISOString().slice(0, 10);

    const offer = {
      id: `offer-${Date.now()}`,
      brand: `${brand.trim()} (Local Partner)`,
      description:
        description?.trim() || `${discountPct}% off for Pune Metro riders near ${station}`,
      station,
      line,
      operator,
      discountPct: Number(discountPct) || 15,
      createdBy: 'brand',
      validFrom: today,
      validTo: '2026-12-31',
      target,
      pointsCost: Number(pointsCost) || 100,
      campaignId: null,
    };

    setState((prev) => ({
      ...prev,
      offers: [offer, ...prev.offers],
    }));

    return offer;
  };

  const bookTicket = (riderId, plan) => {
    const nowIso = new Date().toISOString();
    const hour = new Date().getHours();
    const peak = (hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 20);
    const primaryLine = plan.fromStation.line;
    const primaryOperator = plan.fromStation.operator;

    let direction = 'outbound';
    if (primaryLine === 'Pink') {
      direction =
        plan.toStation.order < plan.fromStation.order
          ? 'towards-hinjewadi'
          : 'away-from-hinjewadi';
    }

    const ticketCode = `MM-TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    const ticket = {
      id: `tkt-${Date.now()}`,
      riderId,
      fromId: plan.fromStation.id,
      toId: plan.toStation.id,
      fromName: plan.fromStation.name,
      toName: plan.toStation.name,
      fareInr: plan.fareInr,
      distanceKm: plan.distanceKm,
      pointsEarned: plan.pointsEarned,
      ticketCode,
      timestamp: nowIso,
    };

    const newTrip = {
      id: `trip-live-${Date.now()}`,
      riderId,
      from: plan.fromStation.id,
      to: plan.toStation.id,
      line: primaryLine,
      operator: primaryOperator,
      distanceKm: plan.distanceKm,
      timestamp: nowIso,
      peak,
      direction,
    };

    setState((prev) => ({
      ...prev,
      bookedTickets: [ticket, ...(prev.bookedTickets || [])],
      trips: [newTrip, ...prev.trips],
      riders: prev.riders.map((r) =>
        r.id === riderId ? { ...r, points: r.points + plan.pointsEarned } : r
      ),
    }));

    return ticket;
  };

  const resetStore = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(buildInitialState());
  };

  return (
    <AppStoreContext.Provider
      value={{
        state,
        setState,
        setSelectedRiderId,
        redeemOffer,
        launchCampaign,
        addBrandOffer,
        bookTicket,
        resetStore,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within an AppStoreProvider');
  }
  return ctx;
}
