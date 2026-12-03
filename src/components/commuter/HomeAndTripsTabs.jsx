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
    <div className="space-y-4">
      {/* Rider hero & Line 3 explorer badge */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-slate-300 font-medium">{rider.persona}</p>
            <h2 className="text-lg font-bold mt-0.5">{rider.name}</h2>
          </div>
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
              Points
            </span>
            <span className="text-xl font-extrabold text-amber-300">
              {rider.points.toLocaleString()}
            </span>
          </div>
        </div>

        {hasPinkTrip ? (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-metro-pink/25 border border-metro-pink/60 text-pink-100 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-metro-pink" />
            Line 3 Explorer · Pink Line Rider
          </div>
        ) : (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-slate-200 text-xs">
            <span className="w-2 h-2 rounded-full bg-metro-pink/70" />
            Try Pink Line (Line 3) to unlock Explorer badge
          </div>
        )}
      </div>

      {/* 2x2 KPI Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Trips this month</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{tripsThisMonth}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Last 30 days</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Current streak</p>
          <p className="text-2xl font-extrabold text-metro-purple mt-1">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {streakDays > 0 ? 'Active commute run' : 'Ride today to start'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">CO₂ saved</p>
          <p className="text-2xl font-extrabold text-teal-700 mt-1">
            {(totalCo2Grams / 1000).toFixed(1)} kg
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">vs. {rider.modeBefore}</p>
        </div>

        <button
          type="button"
          onClick={onGoRewards}
          className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm text-left hover:border-metro-aqua transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500 font-medium">Wallet offers</p>
          <p className="text-2xl font-extrabold text-metro-aqua mt-1">
            {matchingOffersCount}
          </p>
          <p className="text-[11px] text-metro-aqua font-medium mt-0.5">Tap to redeem →</p>
        </button>
      </div>

      {/* Quick Book Ticket CTA */}
      <button
        type="button"
        onClick={onGoBook}
        className="w-full rounded-2xl bg-white border border-sky-200 hover:border-sky-400 p-3.5 shadow-sm flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
      >
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
            QR Ticket Booking
          </span>
          <h3 className="text-sm font-bold text-slate-900 mt-1">
            Plan Your Journey &amp; Book Tickets
          </h3>
          <p className="text-[11px] text-slate-500">
            Check route, fare, landmarks &amp; earn loyalty points
          </p>
        </div>
        <span
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shrink-0"
          style={{ backgroundColor: '#C2599B' }}
        >
          Book
        </span>
      </button>

      {/* Year Wrap Card */}
      <button
        type="button"
        onClick={onOpenWrap}
        className="w-full rounded-2xl p-4 text-left text-white shadow-md cursor-pointer transition-transform active:scale-[0.99]"
        style={{
          background: 'linear-gradient(135deg, #6D3FA3 0%, #1BA8B8 52%, #E0488B 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-full">
              2026 Story Recap
            </span>
            <h3 className="text-base font-bold mt-1.5">Open Your Metro Mitra Wrap</h3>
            <p className="text-xs text-white/90 mt-0.5">
              6 cards · favourite station, rank &amp; completionist badge
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-base font-bold shrink-0">
            ▶
          </span>
        </div>
      </button>

      {/* Recent Trips Preview */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Recent Trips
          </h3>
          <button
            type="button"
            onClick={onGoTrips}
            className="text-xs font-semibold text-metro-purple hover:underline cursor-pointer"
          >
            See all
          </button>
        </div>

        {recentTrips.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">No trips recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {recentTrips.slice(0, 3).map((trip) => {
              const fromName = stationsById[trip.from]?.name || trip.from;
              const toName = stationsById[trip.to]?.name || trip.to;
              const lineStyle = LINE_COLORS[trip.line] || LINE_COLORS.Purple;
              return (
                <div
                  key={trip.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b last:border-b-0 border-slate-100"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold text-white ${lineStyle.bg}`}
                      >
                        {trip.line}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 truncate">
                        {fromName} → {toName}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatShortDate(trip.timestamp)} · {formatTime(trip.timestamp)}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 shrink-0">
                    {trip.distanceKm} km
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function TripsTab({ riderTrips, stationsById, riderModeBefore, computeCarbon }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">
          Trip History ({riderTrips.length})
        </h2>
        <span className="text-[11px] text-slate-500">Newest first</span>
      </div>

      {riderTrips.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-500">
          No trips recorded for this rider yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {riderTrips.slice(0, 40).map((trip) => {
            const fromName = stationsById[trip.from]?.name || trip.from;
            const toName = stationsById[trip.to]?.name || trip.to;
            const lineStyle = LINE_COLORS[trip.line] || LINE_COLORS.Purple;
            const co2 = computeCarbon(trip, riderModeBefore, stationsById);

            return (
              <div
                key={trip.id}
                className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${lineStyle.bg}`}
                    >
                      {trip.line}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                      {trip.peak ? 'Peak' : 'Off-peak'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {formatShortDate(trip.timestamp)} · {formatTime(trip.timestamp)}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-800 mt-2">
                  {fromName} <span className="text-slate-400">→</span> {toName}
                </p>

                <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                  <span>
                    {trip.distanceKm} km · {trip.direction.replaceAll('-', ' ')}
                  </span>
                  <span className="font-semibold text-teal-700">-{co2} g CO₂</span>
                </div>
              </div>
            );
          })}
          {riderTrips.length > 40 && (
            <p className="text-center text-[11px] text-slate-400 py-1">
              Showing latest 40 of {riderTrips.length} trips
            </p>
          )}
        </div>
      )}
    </div>
  );
}
