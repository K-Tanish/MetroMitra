import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAppStore } from '../store/AppStore';
import { CARBON_ASSUMPTIONS_SUMMARY, carbonSaved } from '../config/carbon';
import { DAY_MS, LINE_COLORS, formatShortDate, getReferenceNow, isRiderLapsed } from '../utils/metro';
import { OperatorCharts } from '../components/operator/OperatorCharts';
import { CampaignBuilderPanel } from '../components/operator/CampaignBuilderPanel';

const OPERATOR_FILTERS = ['All lines', 'Maha-Metro', 'PITCMRL'];

export default function OperatorDashboard() {
  const { state, launchCampaign, resetStore } = useAppStore();
  const [operatorFilter, setOperatorFilter] = useState('All lines');
  const [showAssumptions, setShowAssumptions] = useState(false);

  const stationsById = useMemo(() => {
    const map = {};
    for (const s of state.stations) map[s.id] = s;
    return map;
  }, [state.stations]);

  const ridersById = useMemo(() => {
    const map = {};
    for (const r of state.riders) map[r.id] = r;
    return map;
  }, [state.riders]);

  const offersById = useMemo(() => {
    const map = {};
    for (const o of state.offers) map[o.id] = o;
    return map;
  }, [state.offers]);

  const refNow = useMemo(() => getReferenceNow(state.trips), [state.trips]);

  const allowedLines = useMemo(() => {
    if (operatorFilter === 'Maha-Metro') return new Set(['Purple', 'Aqua']);
    if (operatorFilter === 'PITCMRL') return new Set(['Pink']);
    return new Set(['Purple', 'Aqua', 'Pink']);
  }, [operatorFilter]);

  const filteredTrips = useMemo(() => {
    return state.trips.filter((t) => allowedLines.has(t.line));
  }, [state.trips, allowedLines]);

  const filteredStations = useMemo(() => {
    return state.stations.filter((s) => allowedLines.has(s.line));
  }, [state.stations, allowedLines]);

  const filteredRedemptions = useMemo(() => {
    return state.redemptions.filter((r) => {
      const offer = offersById[r.offerId];
      if (!offer) return false;
      if (operatorFilter === 'All lines') return true;
      return offer.operator === operatorFilter || allowedLines.has(offer.line);
    });
  }, [state.redemptions, offersById, operatorFilter, allowedLines]);

  // Group filtered trips by rider
  const filteredTripsByRider = useMemo(() => {
    const map = {};
    for (const t of filteredTrips) {
      if (!map[t.riderId]) map[t.riderId] = [];
      map[t.riderId].push(t);
    }
    return map;
  }, [filteredTrips]);

  // KPI computations (100% derived from store)
  const kpis = useMemo(() => {
    const fourteenDaysAgo = refNow.getTime() - 14 * DAY_MS;
    const thirtyDaysAgo = refNow.getTime() - 30 * DAY_MS;

    const participatingRiderIds = Object.keys(filteredTripsByRider);
    let activeRiders = 0;
    const lapsedList = [];

    for (const rId of participatingRiderIds) {
      const rTrips = filteredTripsByRider[rId];
      if (!isRiderLapsed(rTrips, refNow)) {
        activeRiders++;
      } else {
        let latestMs = 0;
        for (const t of rTrips) {
          const ms = new Date(t.timestamp).getTime();
          if (ms > latestMs) latestMs = ms;
        }
        const riderObj = ridersById[rId];
        if (riderObj) {
          lapsedList.push({
            ...riderObj,
            tripCount: rTrips.length,
            lastTripIso: new Date(latestMs).toISOString(),
            daysInactive: Math.floor((refNow.getTime() - latestMs) / DAY_MS),
          });
        }
      }
    }

    // Also count riders in scope with 0 trips in filtered operator if All lines
    lapsedList.sort((a, b) => b.daysInactive - a.daysInactive);

    const tripsThisMonth = filteredTrips.filter(
      (t) => new Date(t.timestamp).getTime() >= thirtyDaysAgo
    ).length;

    const retentionRate =
      participatingRiderIds.length > 0
        ? Math.round((activeRiders / participatingRiderIds.length) * 100)
        : 0;

    // Total CO2 saved across filtered trips
    let totalCo2Grams = 0;
    for (const t of filteredTrips) {
      const r = ridersById[t.riderId];
      totalCo2Grams += carbonSaved(t, r?.modeBefore || 'two-wheeler', stationsById);
    }

    return {
      activeRiders,
      totalScopeRiders: participatingRiderIds.length,
      tripsThisMonth,
      retentionRate,
      redemptions: filteredRedemptions.length,
      lapsedList,
      totalCo2Tonnes: (totalCo2Grams / 1_000_000).toFixed(2),
      totalCo2Kg: Math.round(totalCo2Grams / 1000),
      activeCutoffDate: new Date(fourteenDaysAgo).toISOString().slice(0, 10),
    };
  }, [filteredTrips, filteredTripsByRider, filteredRedemptions, refNow, ridersById, stationsById]);

  // Chart 1: Ridership by day (last 30 days)
  const dailyRidership = useMemo(() => {
    const cutoff = refNow.getTime() - 29 * DAY_MS;
    const buckets = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(refNow.getTime() - i * DAY_MS);
      const key = d.toISOString().slice(0, 10);
      buckets[key] = {
        dateKey: key,
        day: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        Purple: 0,
        Aqua: 0,
        Pink: 0,
      };
    }

    for (const t of filteredTrips) {
      const ms = new Date(t.timestamp).getTime();
      if (ms < cutoff) continue;
      const key = new Date(t.timestamp).toISOString().slice(0, 10);
      if (buckets[key]) {
        buckets[key][t.line] = (buckets[key][t.line] || 0) + 1;
      }
    }
    return Object.values(buckets);
  }, [filteredTrips, refNow]);

  // Chart 2: Ridership by line
  const lineRidership = useMemo(() => {
    const counts = { Purple: 0, Aqua: 0, Pink: 0 };
    for (const t of filteredTrips) {
      counts[t.line] = (counts[t.line] || 0) + 1;
    }
    return ['Purple', 'Aqua', 'Pink']
      .filter((l) => allowedLines.has(l))
      .map((line) => ({ line, trips: counts[line] || 0 }));
  }, [filteredTrips, allowedLines]);

  // Chart 3: Peak vs Off-peak
  const peakSplit = useMemo(() => {
    let peak = 0;
    let offPeak = 0;
    for (const t of filteredTrips) {
      if (t.peak) peak++;
      else offPeak++;
    }
    const total = peak + offPeak;
    return [
      { label: 'Peak', trips: peak, pct: total ? Math.round((peak / total) * 100) : 0 },
      { label: 'Off-peak', trips: offPeak, pct: total ? Math.round((offPeak / total) * 100) : 0 },
    ];
  }, [filteredTrips]);

  // Chart 4: Pink Line peak direction split
  const pinkPeakDirection = useMemo(() => {
    if (!allowedLines.has('Pink')) {
      return { total: 0, bars: [], amReversePct: 0 };
    }
    const pinkPeak = filteredTrips.filter((t) => t.line === 'Pink' && t.peak);
    let amTowards = 0;
    let amAway = 0;
    let pmTowards = 0;
    let pmAway = 0;

    for (const t of pinkPeak) {
      const d = new Date(t.timestamp);
      const istHour = (d.getUTCHours() + 5 + Math.floor((d.getUTCMinutes() + 30) / 60)) % 24;
      const isMorning = istHour < 13;
      const isTowards = t.direction === 'towards-hinjewadi';
      if (isMorning) {
        if (isTowards) amTowards++;
        else amAway++;
      } else {
        if (isTowards) pmTowards++;
        else pmAway++;
      }
    }

    const amTotal = amTowards + amAway;
    return {
      total: pinkPeak.length,
      amReversePct: amTotal ? Math.round((amAway / amTotal) * 100) : 0,
      bars: [
        {
          period: 'Morning Peak',
          'Towards Hinjewadi': amTowards,
          'Away from Hinjewadi': amAway,
        },
        {
          period: 'Evening Peak',
          'Towards Hinjewadi': pmTowards,
          'Away from Hinjewadi': pmAway,
        },
      ],
    };
  }, [filteredTrips, allowedLines]);

  // Underperforming stations ranking
  const underperformingStations = useMemo(() => {
    const counts = {};
    for (const s of filteredStations) {
      counts[s.id] = 0;
    }
    for (const t of filteredTrips) {
      if (counts[t.from] !== undefined) counts[t.from]++;
      if (counts[t.to] !== undefined) counts[t.to]++;
    }

    const active = filteredStations
      .filter((s) => s.active)
      .map((s) => ({ ...s, volume: counts[s.id] || 0 }))
      .sort((a, b) => a.volume - b.volume);

    const pending = filteredStations.filter((s) => !s.active);
    return { active: active.slice(0, 8), pending };
  }, [filteredStations, filteredTrips]);

  // Pink Line adoption panel (first-time Pink riders per week + Purple/Aqua crossover)
  const pinkAdoption = useMemo(() => {
    const firstPinkByRider = {};
    const mahaMetroRiders = new Set();

    for (const t of state.trips) {
      if (t.line === 'Purple' || t.line === 'Aqua') {
        mahaMetroRiders.add(t.riderId);
      }
      if (t.line === 'Pink') {
        const ms = new Date(t.timestamp).getTime();
        if (!firstPinkByRider[t.riderId] || ms < firstPinkByRider[t.riderId]) {
          firstPinkByRider[t.riderId] = ms;
        }
      }
    }

    const weekBuckets = {};
    let fromPurpleAqua = 0;

    for (const [riderId, firstMs] of Object.entries(firstPinkByRider)) {
      if (mahaMetroRiders.has(riderId)) {
        fromPurpleAqua++;
      }
      const d = new Date(firstMs);
      const day = d.getUTCDay();
      const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
      const weekStart = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
      const key = weekStart.toISOString().slice(0, 10);
      weekBuckets[key] = (weekBuckets[key] || 0) + 1;
    }

    const weeklyNewRiders = Object.entries(weekBuckets)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, count]) => ({
        week: new Date(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        newRiders: count,
      }));

    const totalPinkRiders = Object.keys(firstPinkByRider).length;
    return {
      totalPinkRiders,
      fromPurpleAqua,
      crossoverPct: totalPinkRiders ? Math.round((fromPurpleAqua / totalPinkRiders) * 100) : 0,
      weeklyNewRiders,
    };
  }, [state.trips]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header & Operator Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Ridership &amp; Loyalty Intelligence
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
            Operator Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Operator filter"
            className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-sm"
          >
            {OPERATOR_FILTERS.map((op) => {
              const active = operatorFilter === op;
              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperatorFilter(op)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {op}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetStore}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
            title="Reset demo state back to initial seed"
          >
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* KPI Row + ESG-ready CO2 Card */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Active Riders (14d)</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {kpis.activeRiders}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            of {kpis.totalScopeRiders} riders in scope
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Trips This Month</p>
          <p className="text-2xl font-extrabold text-metro-purple mt-1">
            {kpis.tripsThisMonth.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Last 30 days</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Retention Rate</p>
          <p className="text-2xl font-extrabold text-metro-aqua mt-1">
            {kpis.retentionRate}%
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Active in last 14 days</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Offer Redemptions</p>
          <p className="text-2xl font-extrabold text-metro-pink mt-1">
            {kpis.redemptions}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Live from commuter wallet</p>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-800 text-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-1">
            <p className="text-xs font-medium text-teal-100">CO₂ Saved</p>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
              ESG-ready
            </span>
          </div>
          <p className="text-2xl font-extrabold mt-1">{kpis.totalCo2Tonnes} t</p>
          <button
            type="button"
            onClick={() => setShowAssumptions((v) => !v)}
            className="text-[11px] text-teal-100 underline hover:text-white mt-0.5 cursor-pointer"
          >
            {showAssumptions ? 'Hide assumptions' : `${kpis.totalCo2Kg.toLocaleString()} kg · Assumptions`}
          </button>
        </div>
      </div>

      {showAssumptions && (
        <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 text-xs text-teal-900">
          <strong className="font-bold">ESG Carbon Calculation Assumptions: </strong>
          {CARBON_ASSUMPTIONS_SUMMARY}
        </div>
      )}

      {/* Charts Grid */}
      <OperatorCharts
        dailyRidership={dailyRidership}
        peakSplit={peakSplit}
        lineRidership={lineRidership}
        pinkPeakDirection={pinkPeakDirection}
        operatorFilter={operatorFilter}
      />

      {/* Campaign Builder & Live Performance */}
      <CampaignBuilderPanel
        stations={state.stations}
        campaigns={state.campaigns}
        offers={state.offers}
        redemptions={state.redemptions}
        operatorFilter={operatorFilter}
        onLaunchCampaign={launchCampaign}
      />

      {/* Bottom Analytics Row: Pink Adoption + Underperforming Stations + Lapsed Riders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pink Line Adoption Panel */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Pink Line Adoption</h3>
                <p className="text-xs text-slate-500">Opened 4 Nov 2026 · First-time riders/week</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-metro-pink">
                Line 3
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div className="rounded-xl bg-pink-50 border border-pink-100 p-3">
                <p className="text-[11px] text-pink-800 font-medium">Total Pink Riders</p>
                <p className="text-xl font-extrabold text-metro-pink mt-0.5">
                  {pinkAdoption.totalPinkRiders}
                </p>
              </div>
              <div className="rounded-xl bg-purple-50 border border-purple-100 p-3">
                <p className="text-[11px] text-purple-900 font-medium">From Purple / Aqua</p>
                <p className="text-xl font-extrabold text-metro-purple mt-0.5">
                  {pinkAdoption.fromPurpleAqua}{' '}
                  <span className="text-xs font-semibold">({pinkAdoption.crossoverPct}%)</span>
                </p>
              </div>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pinkAdoption.weeklyNewRiders} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(v) => [v, 'First-time Pink riders']}
                  contentStyle={{ fontSize: 12, borderRadius: 12 }}
                />
                <Bar dataKey="newRiders" fill="#E0488B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Underperforming Stations */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">Underperforming Stations</h3>
          <p className="text-xs text-slate-500 mb-3">
            Lowest boardings/alightings among active stations
          </p>

          <div className="space-y-2">
            {underperformingStations.active.map((st, idx) => {
              const lineStyle = LINE_COLORS[st.line] || LINE_COLORS.Purple;
              return (
                <div
                  key={st.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b last:border-b-0 border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 text-slate-400 font-semibold">#{idx + 1}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold text-white shrink-0 ${lineStyle.bg}`}
                    >
                      {st.line}
                    </span>
                    <span className="font-medium text-slate-800 truncate">{st.name}</span>
                  </div>
                  <span className="font-bold text-slate-700 shrink-0">
                    {st.volume} visits
                  </span>
                </div>
              );
            })}
          </div>

          {underperformingStations.pending.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">
                Not yet open ({underperformingStations.pending.length} Pink Line stations):{' '}
                <span className="font-normal">
                  {underperformingStations.pending.map((s) => s.name).join(', ')}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Lapsed Riders */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lapsed Riders</h3>
              <p className="text-xs text-slate-500">No ride in 14+ days</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold">
              {kpis.lapsedList.length} riders
            </span>
          </div>

          <div className="flex-1 max-h-64 overflow-y-auto space-y-2 pr-1">
            {kpis.lapsedList.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No lapsed riders in this filter.</p>
            ) : (
              kpis.lapsedList.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{r.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {r.persona} · {r.tripCount} trips
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-bold text-amber-700 block">
                      {r.daysInactive}d ago
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatShortDate(r.lastTripIso)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
