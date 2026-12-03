import React, { useMemo, useState } from 'react';
import { LINE_COLORS } from '../../utils/metro';
import { computeJourneyPlan, getLandmarksForStation } from '../../utils/booking';
import { carbonSaved } from '../../config/carbon';

export function BookTicketTab({
  rider,
  stations,
  stationsById,
  bookedTickets,
  onBookTicket,
}) {
  const activeStations = useMemo(
    () => stations.filter((s) => s.active),
    [stations]
  );

  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [journeyPlan, setJourneyPlan] = useState(null);
  const [journeyError, setJourneyError] = useState('');
  const [latestTicket, setLatestTicket] = useState(null);

  const [landmarkStationId, setLandmarkStationId] = useState('');
  const [landmarkResult, setLandmarkResult] = useState(null);

  const handleShowRouteAndFare = (e) => {
    e.preventDefault();
    setJourneyError('');
    setLatestTicket(null);

    if (!fromId || !toId) {
      setJourneyError('Please select both From and To stations.');
      setJourneyPlan(null);
      return;
    }
    if (fromId === toId) {
      setJourneyError('From and To stations must be different.');
      setJourneyPlan(null);
      return;
    }

    const fromSt = stationsById[fromId];
    const toSt = stationsById[toId];
    const plan = computeJourneyPlan(fromSt, toSt, activeStations);
    setJourneyPlan(plan);
  };

  const handleReset = () => {
    setFromId('');
    setToId('');
    setJourneyPlan(null);
    setJourneyError('');
    setLatestTicket(null);
  };

  const handleConfirmBook = () => {
    if (!journeyPlan) return;
    const ticket = onBookTicket(rider.id, journeyPlan);
    setLatestTicket(ticket);
  };

  const handleLandmarkSearch = (e) => {
    e.preventDefault();
    if (!landmarkStationId) {
      setLandmarkResult(null);
      return;
    }
    const st = stationsById[landmarkStationId];
    if (st) {
      setLandmarkResult({
        station: st,
        landmarks: getLandmarksForStation(st.name),
      });
    }
  };

  const estimatedCo2Grams = useMemo(() => {
    if (!journeyPlan) return 0;
    return carbonSaved(
      {
        from: journeyPlan.fromStation.id,
        to: journeyPlan.toStation.id,
        line: journeyPlan.fromStation.line,
        distanceKm: journeyPlan.distanceKm,
      },
      rider.modeBefore,
      stationsById
    );
  }, [journeyPlan, rider.modeBefore, stationsById]);

  const riderTickets = useMemo(
    () => bookedTickets.filter((t) => t.riderId === rider.id),
    [bookedTickets, rider.id]
  );

  return (
    <div className="space-y-4">
      {/* Official Pune Metro-styled Card 1: Plan Your Journey */}
      <form
        onSubmit={handleShowRouteAndFare}
        className="rounded-2xl bg-white border border-slate-200/90 shadow-md p-4 space-y-3.5"
      >
        <h2 className="text-base font-bold text-slate-800">Plan Your Journey</h2>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="book-from-station"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: '#C2599B' }}
            >
              From
            </label>
            <select
              id="book-from-station"
              value={fromId}
              onChange={(e) => {
                setFromId(e.target.value);
                setJourneyError('');
              }}
              className="w-full rounded-lg border border-sky-500 bg-white px-2.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">-- Select Station -</option>
              {activeStations.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.line}] {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="book-to-station"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: '#C2599B' }}
            >
              To
            </label>
            <select
              id="book-to-station"
              value={toId}
              onChange={(e) => {
                setToId(e.target.value);
                setJourneyError('');
              }}
              className="w-full rounded-lg border border-sky-500 bg-white px-2.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="">-- Select Station -</option>
              {activeStations.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.line}] {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {journeyError && (
          <p className="text-xs font-medium text-rose-600">{journeyError}</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            style={{ backgroundColor: '#C2599B' }}
          >
            Show Route &amp; Fare
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-sky-600 hover:underline px-2 py-1 cursor-pointer"
          >
            Reset
          </button>
        </div>

        {/* Computed Route & Fare + Book Action */}
        {journeyPlan && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {journeyPlan.linesUsed.map((l) => (
                  <span
                    key={l}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                      LINE_COLORS[l]?.bg || 'bg-slate-700'
                    }`}
                  >
                    {l} Line
                  </span>
                ))}
                {journeyPlan.interchangeStation && (
                  <span className="text-[10px] font-semibold text-slate-500">
                    via {journeyPlan.interchangeStation}
                  </span>
                )}
              </div>
              <span className="text-lg font-extrabold text-slate-900">
                ₹{journeyPlan.fareInr}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
              <div>
                <p className="text-[10px] text-slate-500">Stops</p>
                <p className="text-xs font-bold text-slate-800">{journeyPlan.stopsCount}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Est. Time</p>
                <p className="text-xs font-bold text-slate-800">
                  {journeyPlan.estimatedMinutes} min
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">CO₂ Saved</p>
                <p className="text-xs font-bold text-teal-700">
                  {estimatedCo2Grams} g
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmBook}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              Book QR Ticket · ₹{journeyPlan.fareInr} (+{journeyPlan.pointsEarned} pts)
            </button>
          </div>
        )}

        {/* Newly booked QR Ticket Pass */}
        {latestTicket && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Metro Mitra QR Ticket Issued
              </span>
              <span className="text-[11px] font-bold text-emerald-700">
                +{latestTicket.pointsEarned} pts added
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900">
              {latestTicket.fromName} → {latestTicket.toName}
            </p>
            <div className="flex items-center justify-between bg-white rounded-lg border border-emerald-200 px-3 py-2">
              <span className="font-mono text-xs font-extrabold text-slate-800">
                {latestTicket.ticketCode}
              </span>
              <span className="text-xs font-bold text-slate-600">
                ₹{latestTicket.fareInr} · Single Journey
              </span>
            </div>
          </div>
        )}
      </form>

      {/* Official Pune Metro-styled Card 2: Nearest Landmark From Station */}
      <form
        onSubmit={handleLandmarkSearch}
        className="rounded-2xl bg-white border border-slate-200/90 shadow-md p-4 space-y-3"
      >
        <h2 className="text-base font-bold text-slate-800">
          Nearest Landmark From Station
        </h2>

        <div className="flex items-center gap-2">
          <label htmlFor="landmark-station" className="sr-only">
            Select station for nearest landmarks
          </label>
          <select
            id="landmark-station"
            value={landmarkStationId}
            onChange={(e) => setLandmarkStationId(e.target.value)}
            className="flex-1 min-w-0 rounded-lg border border-sky-500 bg-white px-2.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <option value="">-- Select Station --</option>
            {activeStations.map((s) => (
              <option key={s.id} value={s.id}>
                [{s.line}] {s.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            aria-label="Search nearest landmarks"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0 hover:opacity-95 transition-opacity cursor-pointer"
            style={{ backgroundColor: '#C2599B' }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>

        {landmarkResult && (
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                  LINE_COLORS[landmarkResult.station.line]?.bg || 'bg-slate-700'
                }`}
              >
                {landmarkResult.station.line}
              </span>
              <span className="text-xs font-bold text-slate-800">
                {landmarkResult.station.name}
              </span>
            </div>
            <ul className="space-y-1 pl-1">
              {landmarkResult.landmarks.map((lm) => (
                <li key={lm} className="text-xs text-slate-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                  <span>{lm}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>

      {/* Active / Booked Tickets History for this Rider */}
      {riderTickets.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Your Booked Tickets ({riderTickets.length})
          </h3>
          <div className="space-y-2">
            {riderTickets.slice(0, 5).map((tkt) => (
              <div
                key={tkt.id}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {tkt.fromName} → {tkt.toName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    ₹{tkt.fareInr} · +{tkt.pointsEarned} pts
                  </p>
                </div>
                <span className="font-mono text-[11px] font-bold bg-white border border-slate-200 px-2 py-1 rounded-lg text-slate-800 shrink-0">
                  {tkt.ticketCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
