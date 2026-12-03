import React, { useMemo, useState } from 'react';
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
          Loading commuter data...
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 px-3 flex justify-center">
      <div className="relative w-[390px] max-w-full h-[780px] bg-slate-50 rounded-[2.25rem] shadow-2xl border border-slate-300 overflow-hidden flex flex-col">
        {/* Phone header + Demo Rider Switcher */}
        <header className="bg-slate-900 text-white px-4 pt-4 pb-3 shrink-0">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                <span className="w-1.5 h-4 rounded-full bg-metro-purple" />
                <span className="w-1.5 h-4 rounded-full bg-metro-aqua" />
                <span className="w-1.5 h-4 rounded-full bg-metro-pink" />
              </div>
              <h1 className="text-sm font-bold tracking-tight">Metro Mitra</h1>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
              Demo Switcher
            </span>
          </div>

          <label htmlFor="rider-switcher" className="sr-only">
            Switch demo rider
          </label>
          <select
            id="rider-switcher"
            value={rider.id}
            onChange={handleRiderChange}
            className="w-full rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-medium px-3 py-2 focus:outline-none focus:ring-2 focus:ring-metro-aqua"
          >
            {state.riders.map((r) => {
              const rTrips = tripsByRiderId[r.id] || [];
              const lapsedTag = isRiderLapsed(rTrips, refNow) ? ' · Lapsed' : '';
              return (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.persona}
                  {lapsedTag}) — {r.points} pts
                </option>
              );
            })}
          </select>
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

          {/* Roadmap notice on bottom of screen */}
          <div className="mt-4 rounded-xl bg-slate-100 border border-dashed border-slate-300 px-3 py-2 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">Community (coming soon):</span>{' '}
            Line-wise rooms for verified riders and an AI issue feed for operators.
          </div>
        </div>

        {/* Bottom Tab Bar */}
        <nav
          aria-label="Commuter app navigation"
          className="bg-white border-t border-slate-200 px-1 py-2 grid grid-cols-6 gap-0.5 shrink-0"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            if (tab.disabled) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled
                  title="Coming soon: Line-wise rooms for verified riders and an AI issue feed for operators."
                  className="flex flex-col items-center justify-center py-1 rounded-xl text-[9px] font-medium text-slate-400 opacity-60 cursor-not-allowed"
                >
                  <span className="text-[10px] leading-none mb-0.5">🔒</span>
                  <span>{tab.label}</span>
                  <span className="text-[8px] leading-none text-slate-400">Soon</span>
                </button>
              );
            }

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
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
