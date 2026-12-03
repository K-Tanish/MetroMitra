import React from 'react';
import { LINE_COLORS, formatShortDate, formatTime } from '../../utils/metro';

export function HomeTab({
  rider,
  tripsThisMonth,
  streakDays,
  totalCo2Grams,
  hasPinkTrip,
  matchingOffersCount,
  onOpenWrap,
  onGoBook,
  onGoRewards,
  onGoTrips,
  recentTrips,
  stationsById,
}) {
  return (
    <div className="space-y-3.5">
      {/* Minimal Unified Summary Card */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 truncate">
                {rider.name}
              </h2>
              {hasPinkTrip && (
                <span
                  title="Line 3 Explorer — Pink Line Rider"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-50 border border-pink-200 text-[10px] font-semibold text-metro-pink shrink-0"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-metro-pink" />
                  Line 3 Explorer
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{rider.persona}</p>
          </div>

          <button
            type="button"
            onClick={onGoRewards}
            className="text-right shrink-0 group cursor-pointer"
          >
            <span className="text-xl font-extrabold text-slate-900 group-hover:text-metro-purple transition-colors">
              {rider.points.toLocaleString()}
            </span>
            <span className="block text-[10px] font-medium text-slate-400">
              pts · {matchingOffersCount} offers
            </span>
          </button>
        </div>

        {/* Single clean 3-stat strip */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 mt-4 pt-3 border-t border-slate-100 text-center">
          <div>
            <p className="text-base font-bold text-slate-900">{tripsThisMonth}</p>
            <p className="text-[11px] text-slate-400">Trips (30d)</p>
          </div>
          <div>
            <p className="text-base font-bold text-metro-purple">{streakDays}d</p>
            <p className="text-[11px] text-slate-400">Streak</p>
          </div>
          <div>
            <p className="text-base font-bold text-teal-700">
              {(totalCo2Grams / 1000).toFixed(1)} kg
            </p>
            <p className="text-[11px] text-slate-400">CO₂ saved</p>
          </div>
        </div>
      </div>

      {/* Two clean compact action rows */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onGoBook}
          className="rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-3.5 shadow-sm text-left transition-colors cursor-pointer"
        >
          <span
            className="inline-block w-2 h-2 rounded-full mb-1.5"
            style={{ backgroundColor: '#C2599B' }}
          />
          <p className="text-xs font-bold text-slate-900">Book Ticket</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Route, fare &amp; QR</p>
        </button>

        <button
          type="button"
          onClick={onOpenWrap}
          className="rounded-2xl p-3.5 text-left text-white shadow-sm cursor-pointer transition-opacity hover:opacity-95"
          style={{
            background: 'linear-gradient(135deg, #6D3FA3 0%, #1BA8B8 55%, #E0488B 100%)',
          }}
        >
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-white/80 mb-1">
            2026 Recap
          </span>
          <p className="text-xs font-bold">Metro Mitra Wrap</p>
          <p className="text-[11px] text-white/80 mt-0.5">6-card story ▶</p>
        </button>
      </div>

      {/* Minimal Recent Trips */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-slate-500">Recent Trips</h3>
          <button
            type="button"
            onClick={onGoTrips}
            className="text-xs font-semibold text-metro-purple hover:underline cursor-pointer"
          >
            See all
          </button>
        </div>

        {recentTrips.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No trips recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTrips.slice(0, 3).map((trip) => {
              const fromName = stationsById[trip.from]?.name || trip.from;
              const toName = stationsById[trip.to]?.name || trip.to;
              const lineStyle = LINE_COLORS[trip.line] || LINE_COLORS.Purple;
              return (
                <div
                  key={trip.id}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${lineStyle.bg}`}
                      title={trip.line}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {fromName} → {toName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatShortDate(trip.timestamp)} · {formatTime(trip.timestamp)}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {trip.distanceKm} km
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Single subtle roadmap line on Home */}
      <p className="text-[11px] text-slate-400 text-center px-2 pt-1">
        Community (coming soon): line-wise rider rooms &amp; operator issue feed
      </p>
    </div>
  );
}

export function TripsTab({ riderTrips, stationsById, riderModeBefore, computeCarbon }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-sm font-bold text-slate-900">
          Trips <span className="text-slate-400 font-medium">({riderTrips.length})</span>
        </h2>
        <span className="text-[11px] text-slate-400">Newest first</span>
      </div>

      {riderTrips.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-500">
          No trips recorded for this rider yet.
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-sm divide-y divide-slate-100">
          {riderTrips.slice(0, 40).map((trip) => {
            const fromName = stationsById[trip.from]?.name || trip.from;
            const toName = stationsById[trip.to]?.name || trip.to;
            const lineStyle = LINE_COLORS[trip.line] || LINE_COLORS.Purple;
            const co2 = computeCarbon(trip, riderModeBefore, stationsById);

            return (
              <div key={trip.id} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white shrink-0 ${lineStyle.bg}`}
                    >
                      {trip.line}
                    </span>
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {fromName} → {toName}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-teal-700 shrink-0">
                    -{co2} g
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pl-0.5">
                  <span>
                    {formatShortDate(trip.timestamp)} · {formatTime(trip.timestamp)}
                  </span>
                  <span>
                    {trip.peak ? 'Peak' : 'Off-peak'} · {trip.distanceKm} km
                  </span>
                </div>
              </div>
            );
          })}
          {riderTrips.length > 40 && (
            <p className="text-center text-[11px] text-slate-400 py-2.5">
              Showing latest 40 of {riderTrips.length} trips
            </p>
          )}
        </div>
      )}
    </div>
  );
}
