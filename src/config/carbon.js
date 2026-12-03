/**
 * Carbon emission factors in grams CO2 per passenger-kilometer (g CO2 / pkm).
 * All factors are transparent prototype estimates grounded in published Indian
 * urban transport benchmarks so the Carbon screen and Operator ESG panel
 * cite the exact assumptions.
 */

export const MODE_EMISSION_FACTORS = {
  // India GHG Program / WRI India urban 2-wheeler benchmark (~54 g/km / 1.1 avg occupancy)
  'two-wheeler': 49,
  // India GHG Program / ARAI urban petrol/diesel car (~170 g/km / 1.2 avg occupancy)
  car: 142,
  // WRI India / ARAI CNG & LPG 3-wheeler auto-rickshaw (~108 g/km / 1.5 avg occupancy)
  auto: 72,
  // India GHG Program / PMPML urban city bus average load factor (~32 g/pkm)
  bus: 32,
};

export const METRO_FACTORS_BY_LINE = {
  // Maha-Metro Pune Sustainability Report: CEA grid electricity + ~30% rooftop solar offset
  Purple: 18,
  // Maha-Metro Pune Sustainability Report: CEA grid electricity + ~30% rooftop solar offset
  Aqua: 18,
  // PITCMRL Pune Line 3 (Pink): higher solar PPA share + regenerative braking estimate
  Pink: 12,
};

export const DEFAULT_METRO_FACTOR = 18;
export const DEFAULT_TRIP_DISTANCE_KM = 7.5;

export const MODE_LABELS = {
  'two-wheeler': 'Two-wheeler',
  car: 'Private Car',
  auto: 'Auto-rickshaw',
  bus: 'PMPML Bus',
};

/**
 * Returns the metro emission factor (g CO2 / pkm) for a given line.
 */
export function getMetroFactor(line) {
  return METRO_FACTORS_BY_LINE[line] ?? DEFAULT_METRO_FACTOR;
}

/**
 * Calculates grams of CO2 saved for a single trip compared to the rider's
 * previous transport mode (`modeBefore`).
 *
 * Carbon saved per trip = distanceKm * (factor(modeBefore) - factor(metro line))
 */
export function carbonSaved(trip, modeBefore, stationsById = null) {
  const prevFactor = MODE_EMISSION_FACTORS[modeBefore] ?? MODE_EMISSION_FACTORS['two-wheeler'];

  let line = trip?.line;
  let distanceKm = trip?.distanceKm;

  if (stationsById && trip?.from && trip?.to) {
    const fromSt = stationsById[trip.from];
    const toSt = stationsById[trip.to];
    if (fromSt && !line) {
      line = fromSt.line;
    }
    if (
      distanceKm == null &&
      fromSt &&
      toSt &&
      typeof fromSt.kmFromStart === 'number' &&
      typeof toSt.kmFromStart === 'number'
    ) {
      if (fromSt.line === toSt.line) {
        distanceKm = Math.max(1.2, Math.abs(toSt.kmFromStart - fromSt.kmFromStart));
      } else {
        // Transfer via Civil Court / District Court interchange
        const interchangeFrom = stationsById[`${fromSt.line.toLowerCase()}-interchange`];
        const interchangeTo = stationsById[`${toSt.line.toLowerCase()}-interchange`];
        const d1 = interchangeFrom
          ? Math.abs(fromSt.kmFromStart - interchangeFrom.kmFromStart)
          : 5.0;
        const d2 = interchangeTo
          ? Math.abs(toSt.kmFromStart - interchangeTo.kmFromStart)
          : 5.0;
        distanceKm = Math.max(2.0, d1 + d2);
      }
    }
  }

  const dist = typeof distanceKm === 'number' && distanceKm > 0 ? distanceKm : DEFAULT_TRIP_DISTANCE_KM;
  const metroFactor = getMetroFactor(line);
  const delta = Math.max(0, prevFactor - metroFactor);
  return Math.round(dist * delta);
}

export const CARBON_ASSUMPTIONS_SUMMARY =
  'Assumptions (g CO2/pkm): Car 142, Auto 72, Two-wheeler 49, PMPML Bus 32 vs. Metro: Purple/Aqua 18, Pink (solar PPA) 12. Sources: India GHG Program, WRI India, Maha-Metro.';
