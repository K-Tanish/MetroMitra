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
  MODE_EMISSION_FACTORS,
  MODE_LABELS,
} from '../../config/carbon';
import { LINE_COLORS, TARGET_LABELS, formatShortDate } from '../../utils/metro';

export function CarbonTab({ rider, riderTrips, stationsById, totalCo2Grams, computeCarbon }) {
  const weeklyData = useMemo(() => {
    const buckets = {};
    for (const t of riderTrips) {
      const d = new Date(t.timestamp);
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
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm">
        <p className="text-xs font-medium text-slate-500">Carbon Avoided</p>
        <div className="flex items-baseline gap-1.5 mt-1">
          <span className="text-3xl font-extrabold text-teal-700">{totalKg} kg</span>
          <span className="text-xs font-medium text-slate-400">CO₂e</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {riderTrips.length} trips ({totalKm} km) vs. {MODE_LABELS[rider.modeBefore] || rider.modeBefore} ({prevModeFactor} g/pkm)
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm">
        <h3 className="text-xs font-semibold text-slate-500 mb-2">
          Weekly CO₂ Saved (kg)
        </h3>
        {weeklyData.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No trip data to chart.</p>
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

      {/* Required transparent Assumptions line */}
      <div className="rounded-2xl bg-slate-100/80 border border-slate-200 p-3 text-[11px] text-slate-600 leading-relaxed">
        <span className="font-bold text-slate-700">Assumptions: </span>
        {CARBON_ASSUMPTIONS_SUMMARY}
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
      {/* Minimal Points Bar */}
      <div className="rounded-2xl bg-white border border-slate-200/90 px-4 py-3 flex items-center justify-between shadow-sm">
        <div>
          <p className="text-[11px] text-slate-400">Available Points</p>
          <p className="text-xl font-extrabold text-slate-900">
            {rider.points.toLocaleString()} pts
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
          {eligibleOffers.length} offers
        </span>
      </div>

      {lastFeedback && (
        <div
          className={`rounded-2xl p-3 text-xs border ${
            lastFeedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {lastFeedback.ok ? (
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">Redeemed! Code:</span>
              <span className="font-mono font-extrabold bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                {lastFeedback.redemption.code}
              </span>
            </div>
          ) : (
            <p className="font-semibold">{lastFeedback.error}</p>
          )}
        </div>
      )}

      {/* Clean Offer List */}
      <div className="space-y-2.5">
        {eligibleOffers.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 text-center text-xs text-slate-500">
            No matching offers for this rider profile right now.
          </div>
        ) : (
          eligibleOffers.map((offer) => {
            const lineStyle = LINE_COLORS[offer.line] || LINE_COLORS.Purple;
            const canAfford = rider.points >= offer.pointsCost;

            return (
              <div
                key={offer.id}
                className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${lineStyle.bg}`} />
                      <span className="text-[11px] font-medium text-slate-500 truncate">
                        {offer.station} · {TARGET_LABELS[offer.target] || offer.target}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">
                      {offer.brand}
                    </h4>
                  </div>

                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold shrink-0">
                    {offer.discountPct}% OFF
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-snug">{offer.description}</p>

                <div className="flex items-center justify-between pt-0.5">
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
                    {canAfford ? 'Redeem' : 'Need pts'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Compact Redeemed Codes */}
      {riderRedemptions.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm space-y-2">
          <h3 className="text-xs font-semibold text-slate-500">
            Redeemed Codes ({riderRedemptions.length})
          </h3>
          <div className="divide-y divide-slate-100">
            {riderRedemptions.map((red) => {
              const offer = offersById[red.offerId];
              return (
                <div
                  key={red.id}
                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {offer?.brand || 'Metro Reward'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatShortDate(red.timestamp)}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-800 shrink-0">
                    {red.code}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
