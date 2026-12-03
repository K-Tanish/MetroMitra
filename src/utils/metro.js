export const LINE_COLORS = {
  Purple: {
    hex: '#6D3FA3',
    bg: 'bg-metro-purple',
    text: 'text-metro-purple',
    softBg: 'bg-metro-purple/10',
    border: 'border-metro-purple/30',
    operator: 'Maha-Metro',
  },
  Aqua: {
    hex: '#1BA8B8',
    bg: 'bg-metro-aqua',
    text: 'text-metro-aqua',
    softBg: 'bg-metro-aqua/10',
    border: 'border-metro-aqua/30',
    operator: 'Maha-Metro',
  },
  Pink: {
    hex: '#E0488B',
    bg: 'bg-metro-pink',
    text: 'text-metro-pink',
    softBg: 'bg-metro-pink/10',
    border: 'border-metro-pink/30',
    operator: 'PITCMRL',
  },
};

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Reference timestamp: latest trip timestamp in dataset (or Dec 3, 2026) so
 * simulated 60-90 day trip stats remain deterministic regardless of system clock.
 */
export function getReferenceNow(trips) {
  if (!trips || trips.length === 0) {
    return new Date('2026-12-03T18:00:00+05:30');
  }
  let maxTs = 0;
  for (const t of trips) {
    const ms = new Date(t.timestamp).getTime();
    if (ms > maxTs) maxTs = ms;
  }
  return maxTs > 0 ? new Date(maxTs) : new Date('2026-12-03T18:00:00+05:30');
}

export function isRiderLapsed(riderTrips, refNow) {
  if (!riderTrips || riderTrips.length === 0) return true;
  let latest = 0;
  for (const t of riderTrips) {
    const ms = new Date(t.timestamp).getTime();
    if (ms > latest) latest = ms;
  }
  return (refNow.getTime() - latest) / DAY_MS >= 14;
}

export function computeRiderStreakDays(riderTrips, refNow) {
  if (!riderTrips || riderTrips.length === 0) return 0;
  const dayKeys = new Set(
    riderTrips.map((t) => new Date(t.timestamp).toISOString().slice(0, 10))
  );
  // Count consecutive days ending at the rider's most recent active day if within 2 days of refNow
  const sortedDays = Array.from(dayKeys).sort().reverse();
  if (sortedDays.length === 0) return 0;

  const mostRecentMs = new Date(`${sortedDays[0]}T00:00:00Z`).getTime();
  const refDayMs = new Date(`${refNow.toISOString().slice(0, 10)}T00:00:00Z`).getTime();
  if ((refDayMs - mostRecentMs) / DAY_MS > 3) {
    return 0;
  }

  let streak = 1;
  for (let i = 0; i < sortedDays.length - 1; i++) {
    const curr = new Date(`${sortedDays[i]}T00:00:00Z`).getTime();
    const next = new Date(`${sortedDays[i + 1]}T00:00:00Z`).getTime();
    const diff = Math.round((curr - next) / DAY_MS);
    if (diff === 1) {
      streak++;
    } else if (diff <= 3 && i < 2) {
      // allow weekend gap or compute strict consecutive days; keep strict consecutive days
      break;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Checks whether a commuter matches an offer's target segment.
 */
export function doesRiderMatchOffer(offer, rider, riderTrips, refNow) {
  if (!offer || !offer.target || offer.target === 'all') return true;
  const target = offer.target;

  const hasPinkTrip = riderTrips.some((t) => t.line === 'Pink');
  const hasOffPeak = riderTrips.some((t) => !t.peak);
  const hasReverse = riderTrips.some((t) => t.direction === 'away-from-hinjewadi');
  const lapsed = isRiderLapsed(riderTrips, refNow);

  if (target === 'lapsed') {
    return lapsed;
  }
  if (target === 'new-pink') {
    // Either new Pink Line explorers (<= 10 Pink trips) or Hinjewadi/student explorers
    const pinkCount = riderTrips.filter((t) => t.line === 'Pink').length;
    return pinkCount > 0 || rider.persona === 'Hinjewadi IT commuter' || rider.persona === 'Student';
  }
  if (target === 'reverse-direction') {
    // Show to Pink Line / Hinjewadi riders (the exact audience we want to nudge into reverse-direction)
    // or riders who already took a reverse-direction trip
    return hasReverse || hasPinkTrip || rider.persona === 'Hinjewadi IT commuter';
  }
  if (target === 'off-peak') {
    // Available to riders with off-peak trips or everyone who could shift off-peak
    return hasOffPeak || riderTrips.length > 0;
  }
  return true;
}

export const TARGET_LABELS = {
  all: 'All riders',
  'off-peak': 'Off-peak riders',
  'reverse-direction': 'Reverse-direction riders',
  lapsed: 'Lapsed riders (14+ days)',
  'new-pink': 'New Pink Line riders',
};

export function formatShortDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
