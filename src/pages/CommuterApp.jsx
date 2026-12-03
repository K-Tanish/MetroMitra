import React, { useMemo, useState } from 'react';
import puneMetroLogo from '../assets/pune-metro-logo.png';
import { useAppStore } from '../store/AppStore';
import { carbonSaved } from '../config/carbon';
import {
  DAY_MS,
  computeRiderStreakDays,
  doesRiderMatchOffer,
  getReferenceNow,
  isRiderLapsed,
} from '../utils/metro';
import { HomeTab, TripsTab } from '../components/commuter/HomeAndTripsTabs';
import { CarbonTab, RewardsTab } from '../components/commuter/CarbonAndRewardsTabs';
import { BookTicketTab } from '../components/commuter/BookTicketTab';
import YearWrapModal from '../components/commuter/YearWrapModal';

const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'book', label: 'Book' },
  { id: 'trips', label: 'Trips' },
  { id: 'carbon', label: 'Carbon' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'community', label: 'Chat', disabled: true },
];

function TabIcon({ id, active }) {
  const stroke = active ? 'currentColor' : 'currentColor';
  switch (id) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path strokeLinecap="round" d="M9 6v12M14 10h3M14 14h3" />
        </svg>
      );
    case 'trips':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h11a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h11" />
        </svg>
      );
    case 'carbon':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c4.5 0 8-3.6 8-8 0-5.5-8-10-8-10S4 7.5 4 13c0 4.4 3.5 8 8 8z" />
        </svg>
      );
    case 'rewards':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8M2 7h20v5H2zM12 21V7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
}

export default function CommuterApp() {
  const { state, setSelectedRiderId, redeemOffer, bookTicket } = useAppStore();
  const [activeTab, setActiveTab] = useState('home');
  const [showWrap, setShowWrap] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);

  const stationsById = useMemo(() => {
    const map = {};
    for (const s of state.stations) map[s.id] = s;
    return map;
  }, [state.stations]);

  const offersById = useMemo(() => {
    const map = {};
    for (const o of state.offers) map[o.id] = o;
    return map;
  }, [state.offers]);

  const refNow = useMemo(() => getReferenceNow(state.trips), [state.trips]);

  const tripsByRiderId = useMemo(() => {
    const map = {};
    for (const t of state.trips) {
      if (!map[t.riderId]) map[t.riderId] = [];
      map[t.riderId].push(t);
    }
    return map;
  }, [state.trips]);

  const rider = useMemo(() => {
    return (
      state.riders.find((r) => r.id === state.selectedRiderId) ||
      state.riders[0] ||
      null
    );
  }, [state.riders, state.selectedRiderId]);

  const riderTrips = useMemo(() => {
    if (!rider) return [];
    const list = tripsByRiderId[rider.id] || [];
    return [...list].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [rider, tripsByRiderId]);

  const tripsThisMonth = useMemo(() => {
    const cutoff = refNow.getTime() - 30 * DAY_MS;
    return riderTrips.filter((t) => new Date(t.timestamp).getTime() >= cutoff).length;
  }, [riderTrips, refNow]);

  const streakDays = useMemo(
    () => computeRiderStreakDays(riderTrips, refNow),
    [riderTrips, refNow]
  );

  const hasPinkTrip = useMemo(
    () => riderTrips.some((t) => t.line === 'Pink'),
    [riderTrips]
  );

  const totalCo2Grams = useMemo(() => {
    if (!rider) return 0;
    return riderTrips.reduce(
      (sum, t) => sum + carbonSaved(t, rider.modeBefore, stationsById),
      0
    );
  }, [rider, riderTrips, stationsById]);

  const eligibleOffers = useMemo(() => {
    if (!rider) return [];
    return state.offers.filter((offer) =>
      doesRiderMatchOffer(offer, rider, riderTrips, refNow)
    );
  }, [state.offers, rider, riderTrips, refNow]);

  const riderRedemptions = useMemo(() => {
    if (!rider) return [];
    return state.redemptions.filter((r) => r.riderId === rider.id);
  }, [state.redemptions, rider]);

  const handleRiderChange = (e) => {
    setSelectedRiderId(e.target.value);
    setLastFeedback(null);
  };

  const handleRedeem = (offerId) => {
    if (!rider) return;
    const res = redeemOffer(rider.id, offerId);
    setLastFeedback(res);
  };

  if (!rider) {
    return (
      <div className="py-10 flex justify-center">
        <div className="w-[390px] rounded-[2.25rem] bg-white p-6 border border-slate-200 shadow-lg text-center text-sm text-slate-500">
          Loading Metro Mitra...
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 px-3 flex justify-center">
      <div className="relative w-[390px] max-w-full h-[780px] bg-slate-50 rounded-[2.25rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Minimal light phone header with official Pune Metro logo + compact rider switcher */}
        <header className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src={puneMetroLogo}
              alt="Pune Metro logo"
              className="w-9 h-9 rounded-full object-contain border border-slate-100 bg-white"
            />
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 leading-tight">
                Metro Mitra
              </h1>
              <p className="text-[10px] text-slate-400 leading-tight">Pune Metro</p>
            </div>
          </div>

          <div className="min-w-0 max-w-[180px]">
            <label htmlFor="rider-switcher" className="sr-only">
              Switch demo rider
            </label>
            <select
              id="rider-switcher"
              value={rider.id}
              onChange={handleRiderChange}
              title="Demo Rider Switcher"
              className="w-full truncate rounded-full bg-slate-100 hover:bg-slate-200/70 border border-slate-200 text-slate-800 text-[11px] font-semibold px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-metro-aqua cursor-pointer"
            >
              {state.riders.map((r) => {
                const rTrips = tripsByRiderId[r.id] || [];
                const lapsedTag = isRiderLapsed(rTrips, refNow) ? ' · Lapsed' : '';
                return (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.persona}
                    {lapsedTag}) · {r.points} pts
                  </option>
                );
              })}
            </select>
          </div>
        </header>

        {/* Scrollable screen content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'home' && (
            <HomeTab
              rider={rider}
              tripsThisMonth={tripsThisMonth}
              streakDays={streakDays}
              totalCo2Grams={totalCo2Grams}
              hasPinkTrip={hasPinkTrip}
              matchingOffersCount={eligibleOffers.length}
              onOpenWrap={() => setShowWrap(true)}
              onGoBook={() => setActiveTab('book')}
              onGoRewards={() => setActiveTab('rewards')}
              onGoTrips={() => setActiveTab('trips')}
              recentTrips={riderTrips}
              stationsById={stationsById}
            />
          )}

          {activeTab === 'book' && (
            <BookTicketTab
              rider={rider}
              stations={state.stations}
              stationsById={stationsById}
              bookedTickets={state.bookedTickets || []}
              onBookTicket={bookTicket}
            />
          )}

          {activeTab === 'trips' && (
            <TripsTab
              riderTrips={riderTrips}
              stationsById={stationsById}
              riderModeBefore={rider.modeBefore}
              computeCarbon={carbonSaved}
            />
          )}

          {activeTab === 'carbon' && (
            <CarbonTab
              rider={rider}
              riderTrips={riderTrips}
              stationsById={stationsById}
              totalCo2Grams={totalCo2Grams}
              computeCarbon={carbonSaved}
            />
          )}

          {activeTab === 'rewards' && (
            <RewardsTab
              rider={rider}
              eligibleOffers={eligibleOffers}
              riderRedemptions={riderRedemptions}
              offersById={offersById}
              onRedeem={handleRedeem}
              lastFeedback={lastFeedback}
            />
          )}
        </div>

        {/* Minimal Icon + Label Bottom Tab Bar */}
        <nav
          aria-label="Commuter app navigation"
          className="bg-white border-t border-slate-100 px-1.5 py-1.5 grid grid-cols-6 gap-0.5 shrink-0"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            if (tab.disabled) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled
                  title="Community (coming soon): Line-wise rooms for verified riders and an AI issue feed for operators."
                  className="flex flex-col items-center justify-center py-1 rounded-xl text-[9px] font-medium text-slate-400 opacity-50 cursor-not-allowed gap-0.5"
                >
                  <TabIcon id={tab.id} active={false} />
                  <span>Soon</span>
                </button>
              );
            }

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer gap-0.5 ${
                  isActive
                    ? 'text-slate-900 bg-slate-100'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <TabIcon id={tab.id} active={isActive} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Story-style 6-card Year Wrap overlay */}
        {showWrap && (
          <YearWrapModal
            rider={rider}
            riderTrips={riderTrips}
            stationsById={stationsById}
            totalCo2Grams={totalCo2Grams}
            allRiders={state.riders}
            allTrips={state.trips}
            onClose={() => setShowWrap(false)}
          />
        )}
      </div>
    </div>
  );
}
