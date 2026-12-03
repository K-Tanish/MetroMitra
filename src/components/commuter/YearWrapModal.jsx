import React, { useMemo, useRef, useState } from 'react';
import { LINE_COLORS } from '../../utils/metro';

export default function YearWrapModal({
  rider,
  riderTrips,
  stationsById,
  totalCo2Grams,
  allRiders,
  allTrips,
  onClose,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const touchStartX = useRef(null);

  const stats = useMemo(() => {
    const totalTrips = riderTrips.length;
    const totalKm = riderTrips.reduce((sum, t) => sum + (t.distanceKm || 0), 0);

    // Favourite line
    const lineCounts = {};
    const stationCounts = {};
    const dayCounts = {};
    const linesUsedSet = new Set();

    for (const t of riderTrips) {
      lineCounts[t.line] = (lineCounts[t.line] || 0) + 1;
      linesUsedSet.add(t.line);
      stationCounts[t.from] = (stationCounts[t.from] || 0) + 1;
      stationCounts[t.to] = (stationCounts[t.to] || 0) + 1;
      const dayKey = new Date(t.timestamp).toISOString().slice(0, 10);
      dayCounts[dayKey] = (dayCounts[dayKey] || 0) + 1;
    }

    const favLine =
      Object.entries(lineCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Purple';
    const favStationEntry = Object.entries(stationCounts).sort((a, b) => b[1] - a[1])[0];
    const favStation = favStationEntry
      ? stationsById[favStationEntry[0]]?.name || favStationEntry[0]
      : 'District Court (Civil Court)';
    const favStationVisits = favStationEntry?.[1] || 0;

    const busiestDayEntry = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
    const busiestDayDate = busiestDayEntry
      ? new Date(busiestDayEntry[0]).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })
      : '—';
    const busiestDayCount = busiestDayEntry?.[1] || 0;

    // Rider rank percentile among all riders by trip count
    const tripCountByRider = {};
    for (const r of allRiders) tripCountByRider[r.id] = 0;
    for (const t of allTrips) {
      tripCountByRider[t.riderId] = (tripCountByRider[t.riderId] || 0) + 1;
    }
    const counts = Object.values(tripCountByRider);
    const beatCount = counts.filter((c) => c < totalTrips).length;
    const percentile = counts.length > 0 ? Math.max(1, Math.round((beatCount / counts.length) * 100)) : 50;
    const sortedCountsDesc = [...counts].sort((a, b) => b - a);
    const rankPosition = sortedCountsDesc.indexOf(totalTrips) + 1;

    const linesUsed = ['Purple', 'Aqua', 'Pink'].filter((l) => linesUsedSet.has(l));
    const isCompletionist = linesUsed.length === 3;

    return {
      totalTrips,
      totalKm: totalKm.toFixed(1),
      favLine,
      favLineCount: lineCounts[favLine] || 0,
      favStation,
      favStationVisits,
      busiestDayDate,
      busiestDayCount,
      co2Kg: (totalCo2Grams / 1000).toFixed(1),
      percentile,
      rankPosition,
      totalRiders: allRiders.length,
      linesUsed,
      isCompletionist,
      activeDays: Object.keys(dayCounts).length,
    };
  }, [riderTrips, stationsById, totalCo2Grams, allRiders, allTrips]);

  const cards = [
    {
      id: 'trips',
      bg: '#6D3FA3',
      eyebrow: '2026 Metro Mitra Wrap',
      headline: `${stats.totalTrips} Metro Trips`,
      sub: `Across ${stats.activeDays} active days (${stats.totalKm} km ridden)`,
      detail: `${rider.name} · ${rider.persona}`,
    },
    {
      id: 'fav',
      bg: LINE_COLORS[stats.favLine]?.hex || '#1BA8B8',
      eyebrow: 'Your Signature Route',
      headline: `${stats.favLine} Line`,
      sub: `${stats.favLineCount} rides · Top stop: ${stats.favStation}`,
      detail: `Visited ${stats.favStation} ${stats.favStationVisits} times`,
    },
    {
      id: 'busiest',
      bg: '#1BA8B8',
      eyebrow: 'Peak Momentum',
      headline: stats.busiestDayDate,
      sub: `${stats.busiestDayCount} metro trips in a single day`,
      detail: 'Busiest commute day in the last 90 days',
    },
    {
      id: 'carbon',
      bg: '#0F766E',
      eyebrow: 'Climate Impact',
      headline: `${stats.co2Kg} kg CO₂ Saved`,
      sub: `By choosing Pune Metro instead of ${rider.modeBefore}`,
      detail: 'Estimated using India GHG Program & Maha-Metro factors',
    },
    {
      id: 'rank',
      bg: '#E0488B',
      eyebrow: 'City Leaderboard',
      headline: `Top ${Math.max(1, 100 - stats.percentile)}% Rider`,
      sub: `Rank #${stats.rankPosition} out of ${stats.totalRiders} commuters`,
      detail: `Faster adoption than ${stats.percentile}% of Pune Metro riders`,
    },
    {
      id: 'lines',
      bg: stats.isCompletionist ? '#312E81' : '#334155',
      eyebrow: stats.isCompletionist ? 'Achievement Unlocked' : 'Network Explorer',
      headline: stats.isCompletionist
        ? 'Metro Mitra Completionist!'
        : `${stats.linesUsed.length} of 3 Lines Ridden`,
      sub: stats.isCompletionist
        ? 'You rode Purple, Aqua, and the new Pink Line in 2026.'
        : `Lines ridden: ${stats.linesUsed.join(', ')}. Try all 3 to unlock Completionist!`,
      detail: stats.isCompletionist ? 'All-network badge earned' : 'Transfer at Civil Court to complete the set',
      showLines: true,
    },
  ];

  const current = cards[slideIndex];

  const goNext = () => {
    if (slideIndex < cards.length - 1) setSlideIndex((i) => i + 1);
    else onClose();
  };

  const goPrev = () => {
    if (slideIndex > 0) setSlideIndex((i) => i - 1);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -40) goNext();
    else if (dx > 40) goPrev();
  };

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-between text-white p-5 select-none transition-colors duration-300"
      style={{ backgroundColor: current.bg }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="dialog"
      aria-label="2026 Pune Metro Year Wrap"
    >
      {/* Progress dots & close */}
      <div>
        <div className="flex gap-1.5 mb-3">
          {cards.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/30 cursor-pointer"
            >
              <span
                className={`block h-full rounded-full transition-all ${
                  idx <= slideIndex ? 'bg-white w-full' : 'w-0'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
            {slideIndex + 1} / {cards.length} · {current.eyebrow}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center text-white text-sm font-bold cursor-pointer"
            aria-label="Close wrap"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main story card body (tap left/right halves) */}
      <div className="relative flex-1 flex flex-col justify-center py-6">
        <div className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" onClick={goPrev} />
        <div className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-pointer" onClick={goNext} />

        <div className="relative z-0 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur-sm">
            <span>{rider.name}</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
            {current.headline}
          </h2>

          <p className="text-base font-medium text-white/95 leading-snug">
            {current.sub}
          </p>

          {current.showLines && (
            <div className="flex flex-wrap gap-2 pt-2">
              {['Purple', 'Aqua', 'Pink'].map((line) => {
                const ridden = stats.linesUsed.includes(line);
                return (
                  <span
                    key={line}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      ridden
                        ? 'bg-white text-slate-900 border-white shadow-sm'
                        : 'bg-black/20 text-white/60 border-white/25'
                    }`}
                  >
                    {ridden ? '✓ ' : ''}
                    {line} Line
                  </span>
                );
              })}
            </div>
          )}

          <p className="text-xs text-white/80 pt-2 border-t border-white/20">
            {current.detail}
          </p>
        </div>
      </div>

      {/* Bottom navigation buttons */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={goPrev}
          disabled={slideIndex === 0}
          className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-35 text-xs font-semibold cursor-pointer disabled:cursor-default"
        >
          ← Back
        </button>

        <div className="flex items-center gap-1.5">
          {cards.map((c, idx) => (
            <span
              key={c.id}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === slideIndex ? 'bg-white scale-110' : 'bg-white/40'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={goNext}
          className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-white/90 text-xs font-bold cursor-pointer"
        >
          {slideIndex === cards.length - 1 ? 'Done' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
