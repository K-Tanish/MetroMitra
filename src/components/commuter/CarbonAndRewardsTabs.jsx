import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  CARBON_ASSUMPTIONS_SUMMARY,
  METRO_FACTORS_BY_LINE,
  MODE_EMISSION_FACTORS,
  MODE_LABELS,
} from '../../config/carbon';
import { LINE_COLORS, TARGET_LABELS, formatShortDate } from '../../utils/metro';

export function CarbonTab({ rider, riderTrips, stationsById, totalCo2Grams, computeCarbon }) {
  const weeklyData = useMemo(() => {
    const buckets = {};
    for (const t of riderTrips) {
      const d = new Date(t.timestamp);
      // Week starting Monday
      const day = d.getUTCDay();
      const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
      const weekStart = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), diff));
      const key = weekStart.toISOString().slice(0, 10);
      buckets[key] = (buckets[key] || 0) + computeCarbon(t, rider.modeBefore, stationsById);
    }

    return Object.entries(buckets)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([weekKey, grams]) => ({
        week: new Date(weekKey).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
        kg: Number((grams / 1000).toFixed(2)),
      }));
  }, [riderTrips, rider.modeBefore, stationsById, computeCarbon]);

  const totalKg = (totalCo2Grams / 1000).toFixed(1);
  const totalKm = riderTrips.reduce((s, t) => s + (t.distanceKm || 0), 0).toFixed(0);
  const prevModeFactor = MODE_EMISSION_FACTORS[rider.modeBefore] ?? 49;

  return (
    <div className="space-y-3.5">
      <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-800 text-white p-4 shadow-md">
        <p className="text-xs font-medium text-teal-100">Total Carbon Avoided</p>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl font-extrabold">{totalKg} kg</span>
          <span className="text-xs text-teal-100">CO₂e</span>
        </div>
        <p className="text-xs text-teal-100/90 mt-1.5">
          Across {riderTrips.length} metro trips ({totalKm} km) compared to your usual{' '}
          <span className="font-semibold text-white">
            {MODE_LABELS[rider.modeBefore] || rider.modeBefore}
          </span>{' '}
          ({prevModeFactor} g CO₂/pkm).
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Weekly CO₂ Saved (kg)
        </h3>
        {weeklyData.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No trip data to chart.</p>
        ) : (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${value} kg CO₂`, 'Saved']}
                  contentStyle={{ fontSize: 12, borderRadius: 12 }}
                />
                <Bar dataKey="kg" fill="#1BA8B8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Factor breakdown & required Assumptions line */}
      <div className="rounded-2xl bg-slate-100 border border-slate-200 p-3.5 space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
          Assumptions
        </p>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          {CARBON_ASSUMPTIONS_SUMMARY}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {Object.entries(METRO_FACTORS_BY_LINE).map(([line, factor]) => (
            <span
              key={line}
              className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-medium"
            >
              {line}: {factor} g/pkm
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RewardsTab({
  rider,
  eligibleOffers,
  riderRedemptions,
  offersById,
  onRedeem,
  lastFeedback,
}) {
  return (
    <div className="space-y-3.5">
      {/* Points balance header */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-xs text-slate-300">Available Balance</p>
          <p className="text-2xl font-extrabold text-amber-300 mt-0.5">
            {rider.points.toLocaleString()} pts
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium text-slate-200">
          {eligibleOffers.length} offers unlocked
        </span>
      </div>

      {lastFeedback && (
        <div
          className={`rounded-2xl p-3.5 text-xs border ${
            lastFeedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {lastFeedback.ok ? (
            <div>
              <p className="font-bold">Offer redeemed! Show this code at checkout:</p>
              <p className="mt-1.5 font-mono text-base font-extrabold tracking-wider bg-white px-3 py-1.5 rounded-xl border border-emerald-200 inline-block">
                {lastFeedback.redemption.code}
              </p>
            </div>
          ) : (
            <p className="font-semibold">{lastFeedback.error}</p>
          )}
        </div>
      )}

      {/* Eligible offers */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Offers For You
        </h3>

        {eligibleOffers.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center text-xs text-slate-500">
            No matching offers available for this rider profile right now.
          </div>
        ) : (
          eligibleOffers.map((offer) => {
            const lineStyle = LINE_COLORS[offer.line] || LINE_COLORS.Purple;
            const canAfford = rider.points >= offer.pointsCost;

            return (
              <div
                key={offer.id}
                className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${lineStyle.bg}`}
                      >
                        {offer.station}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        {TARGET_LABELS[offer.target] || offer.target}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1.5">
                      {offer.brand}
                    </h4>
                  </div>

                  <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold shrink-0">
                    {offer.discountPct}% OFF
                  </span>
                </div>

                <p className="text-xs text-slate-600">{offer.description}</p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-semibold text-slate-700">
                    {offer.pointsCost} pts
                  </span>
                  <button
                    type="button"
                    onClick={() => onRedeem(offer.id)}
                    disabled={!canAfford}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      canAfford
                        ? 'bg-slate-900 text-white hover:bg-slate-800'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Redeem' : 'Not enough pts'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Past Redemptions */}
      {riderRedemptions.length > 0 && (
        <div className="space-y-2 pt-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Your Redeemed Codes ({riderRedemptions.length})
          </h3>
          {riderRedemptions.map((red) => {
            const offer = offersById[red.offerId];
            return (
              <div
                key={red.id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {offer?.brand || 'Metro Reward'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {formatShortDate(red.timestamp)} · {offer?.station || ''}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 shrink-0">
                  {red.code}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
