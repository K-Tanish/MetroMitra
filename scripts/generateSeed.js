import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/seed.json');

// Deterministic PRNG (Mulberry32) so seed generation is reproducible
function createRng(seed = 20261104) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20261203);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;

function weightedPick(items) {
  const total = items.reduce((sum, x) => sum + x.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

// Reference "now" anchored to Dec 3, 2026 (Pink Line opened Nov 4, 2026)
const NOW = new Date('2026-12-03T18:00:00+05:30');
const PINK_LAUNCH = new Date('2026-11-04T06:00:00+05:30');
const DAY_MS = 24 * 60 * 60 * 1000;

// Official station lists (verified against Maha-Metro and PITCMRL maps)
const PURPLE_NAMES = [
  { name: 'PCMC Bhavan', isInterchange: false },
  { name: 'Sant Tukaram Nagar', isInterchange: false },
  { name: 'Bhosari (Nashik Phata)', isInterchange: false },
  { name: 'Kasarwadi', isInterchange: false },
  { name: 'Phugewadi', isInterchange: false },
  { name: 'Dapodi', isInterchange: false },
  { name: 'Bopodi', isInterchange: false },
  { name: 'Khadki', isInterchange: false },
  { name: 'Range Hills', isInterchange: false },
  { name: 'Shivaji Nagar', isInterchange: true },
  { name: 'District Court (Civil Court)', isInterchange: true },
  { name: 'Kasba Peth (Budhwar Peth)', isInterchange: false },
  { name: 'Mahatma Phule Mandai', isInterchange: false },
  { name: 'Swargate', isInterchange: false },
];

const AQUA_NAMES = [
  { name: 'Vanaz', isInterchange: false },
  { name: 'Anand Nagar', isInterchange: false },
  { name: 'Ideal Colony', isInterchange: false },
  { name: 'Nal Stop', isInterchange: false },
  { name: 'Garware College', isInterchange: false },
  { name: 'Deccan Gymkhana', isInterchange: false },
  { name: 'Chhatrapati Sambhaji Udyan', isInterchange: false },
  { name: 'PMC Bhavan', isInterchange: false },
  { name: 'District Court (Civil Court)', isInterchange: true },
  { name: 'Mangalwar Peth', isInterchange: false },
  { name: 'Pune Railway Station', isInterchange: false },
  { name: 'Ruby Hall Clinic', isInterchange: false },
  { name: 'Bund Garden', isInterchange: false },
  { name: 'Yerawada', isInterchange: false },
  { name: 'Kalyani Nagar', isInterchange: false },
  { name: 'Ramwadi', isInterchange: false },
];

// Official 23 Pink Line (Line 3) stations from Maan-Hinjewadi to District Court
// 19 stations active as of Nov 25, 2026; 4 intermediate stations still under phased rollout
const PINK_NAMES = [
  { name: 'Maan (Megapolis Circle)', active: true, isInterchange: false },
  { name: 'Maan - MIDC Circle Phase II', active: true, isInterchange: false },
  { name: 'Maan Bus Depot (Infosys Ph II)', active: true, isInterchange: false },
  { name: 'Hinjewadi Phase II - Circle II', active: true, isInterchange: false },
  { name: 'Hinjewadi Phase II - Circle I', active: true, isInterchange: false },
  { name: 'Padmabhushan Chowk', active: true, isInterchange: false },
  { name: 'Shivaji Maharaj Chowk, Hinjewadi', active: true, isInterchange: false },
  { name: 'Hinjewadi Phase I', active: true, isInterchange: false },
  { name: 'Wakad Chowk', active: true, isInterchange: false },
  { name: 'Mahalunge Sports Complex (Balewadi)', active: true, isInterchange: false },
  { name: 'MITCON Balewadi', active: true, isInterchange: false },
  { name: 'R. K. Laxman Museum Balewadi', active: true, isInterchange: false },
  { name: 'Balewadi High Street', active: true, isInterchange: false },
  { name: 'Balewadi Phata', active: true, isInterchange: false },
  { name: 'Baner Gaon', active: false, isInterchange: false },
  { name: 'Baner-Pashan Link Road', active: false, isInterchange: false },
  { name: 'Aundh', active: true, isInterchange: false },
  { name: 'Sakal Nagar', active: true, isInterchange: false },
  { name: 'Savitribai Phule Pune University', active: true, isInterchange: false },
  { name: 'Bhosale Nagar', active: false, isInterchange: false },
  { name: 'Agriculture College', active: true, isInterchange: false },
  { name: 'Shivaji Nagar (Line 3)', active: false, isInterchange: true },
  { name: 'District Court (Civil Court)', active: true, isInterchange: true },
];

const stations = [
  ...PURPLE_NAMES.map((s, idx) => ({
    id: `purple-${String(idx + 1).padStart(2, '0')}`,
    name: s.name,
    line: 'Purple',
    operator: 'Maha-Metro',
    active: true,
    isInterchange: s.isInterchange,
    order: idx,
    kmFromStart: Number((idx * 1.35).toFixed(2)),
  })),
  ...AQUA_NAMES.map((s, idx) => ({
    id: `aqua-${String(idx + 1).padStart(2, '0')}`,
    name: s.name,
    line: 'Aqua',
    operator: 'Maha-Metro',
    active: true,
    isInterchange: s.isInterchange,
    order: idx,
    kmFromStart: Number((idx * 1.05).toFixed(2)),
  })),
  ...PINK_NAMES.map((s, idx) => ({
    id: `pink-${String(idx + 1).padStart(2, '0')}`,
    name: s.name,
    line: 'Pink',
    operator: 'PITCMRL',
    active: s.active,
    isInterchange: s.isInterchange,
    order: idx,
    kmFromStart: Number((idx * 1.05).toFixed(2)),
  })),
];

const purpleStations = stations.filter((s) => s.line === 'Purple' && s.active);
const aquaStations = stations.filter((s) => s.line === 'Aqua' && s.active);
const pinkStations = stations.filter((s) => s.line === 'Pink' && s.active);

// Pink Line Hinjewadi IT park end vs City end
const pinkCitySide = pinkStations.filter((s) => s.order >= 12); // Balewadi High St -> District Court
const pinkHinjewadiSide = pinkStations.filter((s) => s.order <= 8); // Maan -> Wakad Chowk

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Akshay', 'Amruta', 'Ananya', 'Aniket', 'Apurva', 'Atharva',
  'Bhakti', 'Chaitanya', 'Chinmay', 'Devika', 'Gaurav', 'Harshad', 'Isha', 'Jayesh',
  'Kalyani', 'Kedar', 'Krutika', 'Mandar', 'Manasi', 'Mayur', 'Mihir', 'Mrunal',
  'Neha', 'Nikhil', 'Omkar', 'Pallavi', 'Pranav', 'Pranjal', 'Priya', 'Rahul',
  'Rajeshwari', 'Rohan', 'Rutuja', 'Sagar', 'Sahil', 'Sakshi', 'Sameer', 'Sanika',
  'Saurabh', 'Shraddha', 'Shreya', 'Siddharth', 'Sneha', 'Soham', 'Supriya', 'Tanvi',
  'Tejas', 'Vaishnavi', 'Varun', 'Vedant', 'Vikram', 'Yash', 'Yogesh',
];

const LAST_NAMES = [
  'Kulkarni', 'Deshmukh', 'Joshi', 'Patil', 'Gokhale', 'Pawar', 'Bhosale', 'Chavan',
  'Kamble', 'Shinde', 'Apte', 'Bhat', 'Phadke', 'Oak', 'Kelkar', 'Marathe',
  'Dixit', 'Sathe', 'Ranade', 'Tambe', 'More', 'Jadhav', 'Sawant', 'Ghadge',
  'Kothari', 'Mehta', 'Sharma', 'Nair', 'Iyer', 'Verma',
];

const RIDER_COUNT = 152;
const riders = [];
const trips = [];
let tripSeq = 1;

function formatIstIso(dateObj) {
  return dateObj.toISOString();
}

function makeTimestamp(daysAgo, hour, minute) {
  const d = new Date(NOW.getTime() - daysAgo * DAY_MS);
  // Set local IST-equivalent time via UTC offset adjustment (+05:30)
  d.setUTCHours(hour - 5, minute - 30, randInt(0, 59), 0);
  return d;
}

function isPeakHour(hour) {
  return (hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 20);
}

function computeDistanceKm(fromSt, toSt) {
  if (fromSt.line === toSt.line) {
    return Number(Math.max(1.4, Math.abs(toSt.kmFromStart - fromSt.kmFromStart)).toFixed(2));
  }
  const fromInterchange = stations.find(
    (s) => s.line === fromSt.line && s.name === 'District Court (Civil Court)'
  );
  const toInterchange = stations.find(
    (s) => s.line === toSt.line && s.name === 'District Court (Civil Court)'
  );
  const d1 = fromInterchange ? Math.abs(fromSt.kmFromStart - fromInterchange.kmFromStart) : 5;
  const d2 = toInterchange ? Math.abs(toSt.kmFromStart - toInterchange.kmFromStart) : 5;
  return Number(Math.max(2.5, d1 + d2).toFixed(2));
}

function pushTrip({ riderId, fromSt, toSt, dateObj, direction }) {
  const istHour = (dateObj.getUTCHours() + 5 + Math.floor((dateObj.getUTCMinutes() + 30) / 60)) % 24;
  const peak = isPeakHour(istHour);
  const distanceKm = computeDistanceKm(fromSt, toSt);
  trips.push({
    id: `trip-${String(tripSeq++).padStart(5, '0')}`,
    riderId,
    from: fromSt.id,
    to: toSt.id,
    line: fromSt.line,
    operator: fromSt.operator,
    distanceKm,
    timestamp: formatIstIso(dateObj),
    peak,
    direction,
  });
}

const usedNames = new Set();
function uniqueName() {
  for (let i = 0; i < 40; i++) {
    const n = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
  }
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} ${randInt(2, 99)}`;
}

// Build 152 riders matching persona distribution:
// 35% Hinjewadi IT commuter (53), 30% PCMC-Swargate office-goer (46),
// 20% Student (30), 15% Occasional rider (23)
// ~20% lapsed overall (no trip in last 14+ days)
const personaPool = [
  ...Array(53).fill('Hinjewadi IT commuter'),
  ...Array(46).fill('PCMC-Swargate office-goer'),
  ...Array(30).fill('Student'),
  ...Array(23).fill('Occasional rider'),
];

for (let i = 0; i < RIDER_COUNT; i++) {
  const riderId = `rider-${String(i + 1).padStart(3, '0')}`;
  const persona = personaPool[i];
  // ~20% lapsed across personas (slightly higher for occasional, realistic for others)
  const isLapsed = rng() < (persona === 'Occasional rider' ? 0.28 : 0.20);

  let modeBefore;
  if (persona === 'Hinjewadi IT commuter') {
    modeBefore = weightedPick([
      { value: 'car', weight: 40 },
      { value: 'two-wheeler', weight: 40 },
      { value: 'bus', weight: 12 },
      { value: 'auto', weight: 8 },
    ]);
  } else if (persona === 'PCMC-Swargate office-goer') {
    modeBefore = weightedPick([
      { value: 'two-wheeler', weight: 52 },
      { value: 'bus', weight: 22 },
      { value: 'car', weight: 14 },
      { value: 'auto', weight: 12 },
    ]);
  } else if (persona === 'Student') {
    modeBefore = weightedPick([
      { value: 'two-wheeler', weight: 48 },
      { value: 'bus', weight: 34 },
      { value: 'auto', weight: 14 },
      { value: 'car', weight: 4 },
    ]);
  } else {
    modeBefore = weightedPick([
      { value: 'auto', weight: 35 },
      { value: 'two-wheeler', weight: 35 },
      { value: 'car', weight: 20 },
      { value: 'bus', weight: 10 },
    ]);
  }

  const windowDays = randInt(60, 88);
  const joinedAt = new Date(NOW.getTime() - windowDays * DAY_MS);
  const minDaysAgo = isLapsed ? randInt(15, 28) : 0;

  let riderTripCount = 0;

  if (persona === 'Hinjewadi IT commuter') {
    const homeSt = pick(pinkCitySide);
    const workSt = pick(pinkHinjewadiSide);
    const alsoRidesPurpleOrAqua = rng() < 0.65;
    const feederSt = alsoRidesPurpleOrAqua
      ? pick([...purpleStations.slice(7, 13), ...aquaStations.slice(3, 12)])
      : null;

    for (let d = windowDays; d >= minDaysAgo; d--) {
      const dateCheck = makeTimestamp(d, 9, 0);
      const dow = dateCheck.getUTCDay();
      const isWeekend = dow === 0 || dow === 6;

      if (isWeekend) {
        // Occasional weekend Purple/Aqua ride
        if (rng() < 0.14) {
          const s1 = pick(aquaStations);
          let s2 = pick(aquaStations);
          if (s2.id === s1.id) s2 = aquaStations[8];
          const hr = randInt(11, 19);
          pushTrip({
            riderId,
            fromSt: s1,
            toSt: s2,
            dateObj: makeTimestamp(d, hr, randInt(0, 55)),
            direction: s2.order > s1.order ? 'towards-ramwadi' : 'towards-vanaz',
          });
          riderTripCount++;
        }
        continue;
      }

      // Weekday commute: before Pink Launch (Nov 4, 2026), rode Purple/Aqua if feeder exists
      if (dateCheck < PINK_LAUNCH) {
        if (feederSt && rng() < 0.55) {
          const interchange = feederSt.line === 'Purple' ? purpleStations[10] : aquaStations[8];
          if (feederSt.id !== interchange.id) {
            pushTrip({
              riderId,
              fromSt: feederSt,
              toSt: interchange,
              dateObj: makeTimestamp(d, randInt(8, 10), randInt(0, 55)),
              direction: 'inbound',
            });
            pushTrip({
              riderId,
              fromSt: interchange,
              toSt: feederSt,
              dateObj: makeTimestamp(d, randInt(18, 20), randInt(0, 55)),
              direction: 'outbound',
            });
            riderTripCount += 2;
          }
        }
      } else {
        // Post Pink Line opening: strong weekday peak towards Hinjewadi in morning, back in evening
        if (rng() < 0.84) {
          const isReverseMorning = rng() < 0.12; // small fraction does reverse-direction
          const morningFrom = isReverseMorning ? workSt : homeSt;
          const morningTo = isReverseMorning ? homeSt : workSt;
          const morningDir = isReverseMorning ? 'away-from-hinjewadi' : 'towards-hinjewadi';
          const eveningDir = isReverseMorning ? 'towards-hinjewadi' : 'away-from-hinjewadi';

          // Morning towards Hinjewadi (8:00 - 10:30)
          const amHour = rng() < 0.85 ? randInt(8, 10) : randInt(11, 12);
          pushTrip({
            riderId,
            fromSt: morningFrom,
            toSt: morningTo,
            dateObj: makeTimestamp(d, amHour, randInt(0, 55)),
            direction: morningDir,
          });
          riderTripCount++;

          // Evening back from Hinjewadi (17:30 - 20:30)
          if (rng() < 0.92) {
            const pmHour = rng() < 0.82 ? randInt(17, 20) : randInt(14, 16);
            pushTrip({
              riderId,
              fromSt: morningTo,
              toSt: morningFrom,
              dateObj: makeTimestamp(d, pmHour, randInt(0, 55)),
              direction: eveningDir,
            });
            riderTripCount++;
          }
        }
      }
    }
  } else if (persona === 'PCMC-Swargate office-goer') {
    const homeSt = pick(purpleStations.slice(0, 6)); // PCMC -> Dapodi
    const workSt = pick(purpleStations.slice(9, 14)); // Shivajinagar -> Swargate
    const triedPink = rng() < 0.22;

    for (let d = windowDays; d >= minDaysAgo; d--) {
      const dateCheck = makeTimestamp(d, 9, 0);
      const dow = dateCheck.getUTCDay();
      if (dow === 0 || dow === 6) {
        if (rng() < 0.12) {
          const s1 = pick(purpleStations);
          let s2 = pick(purpleStations);
          if (s1.id === s2.id) s2 = purpleStations[10];
          pushTrip({
            riderId,
            fromSt: s1,
            toSt: s2,
            dateObj: makeTimestamp(d, randInt(12, 18), randInt(0, 55)),
            direction: s2.order > s1.order ? 'southbound' : 'northbound',
          });
          riderTripCount++;
        }
        continue;
      }

      if (rng() < 0.80) {
        pushTrip({
          riderId,
          fromSt: homeSt,
          toSt: workSt,
          dateObj: makeTimestamp(d, randInt(8, 10), randInt(0, 55)),
          direction: 'southbound',
        });
        pushTrip({
          riderId,
          fromSt: workSt,
          toSt: homeSt,
          dateObj: makeTimestamp(d, randInt(17, 20), randInt(0, 55)),
          direction: 'northbound',
        });
        riderTripCount += 2;
      }

      // Occasional Pink Line exploration after Nov 4
      if (triedPink && dateCheck >= PINK_LAUNCH && rng() < 0.08) {
        const p1 = pinkStations[pinkStations.length - 1]; // District Court
        const p2 = pick(pinkStations.slice(8, 17));
        pushTrip({
          riderId,
          fromSt: p1,
          toSt: p2,
          dateObj: makeTimestamp(d, randInt(13, 15), randInt(0, 55)),
          direction: 'towards-hinjewadi',
        });
        riderTripCount++;
      }
    }
  } else if (persona === 'Student') {
    const collegeStations = aquaStations.slice(2, 8); // Ideal Colony -> PMC Bhavan (near Deccan & Garware)
    const homeAqua = pick(aquaStations);
    const triedAllThree = rng() < 0.30;

    for (let d = windowDays; d >= minDaysAgo; d--) {
      const dateCheck = makeTimestamp(d, 12, 0);
      if (rng() < 0.42) {
        const s1 = homeAqua;
        let s2 = pick(collegeStations);
        if (s1.id === s2.id) s2 = aquaStations[5]; // Deccan Gymkhana
        const offPeakHour = pick([11, 12, 13, 14, 15, 16, 21]);
        pushTrip({
          riderId,
          fromSt: s1,
          toSt: s2,
          dateObj: makeTimestamp(d, offPeakHour, randInt(0, 55)),
          direction: s2.order > s1.order ? 'towards-ramwadi' : 'towards-vanaz',
        });
        riderTripCount++;
      }

      if (triedAllThree && rng() < 0.07) {
        const p1 = purpleStations[10];
        const p2 = pick(purpleStations.slice(11, 14));
        pushTrip({
          riderId,
          fromSt: p1,
          toSt: p2,
          dateObj: makeTimestamp(d, randInt(13, 16), randInt(0, 55)),
          direction: 'southbound',
        });
        riderTripCount++;
      }
      if (triedAllThree && dateCheck >= PINK_LAUNCH && rng() < 0.09) {
        const pk1 = pinkStations[pinkStations.length - 1];
        const pk2 = pick(pinkStations.slice(12, 17)); // Balewadi / Aundh / SPPU
        pushTrip({
          riderId,
          fromSt: pk1,
          toSt: pk2,
          dateObj: makeTimestamp(d, randInt(12, 16), randInt(0, 55)),
          direction: 'towards-hinjewadi',
        });
        riderTripCount++;
      }
    }
  } else {
    // Occasional rider: weekends, Pune Railway Station and Bund Garden
    const hubStations = [aquaStations[10], aquaStations[12], aquaStations[14], purpleStations[13]];
    for (let d = windowDays; d >= minDaysAgo; d--) {
      const dateCheck = makeTimestamp(d, 14, 0);
      const dow = dateCheck.getUTCDay();
      const prob = dow === 0 || dow === 6 ? 0.38 : 0.06;
      if (rng() < prob) {
        const s1 = pick(hubStations);
        const sameLinePool = s1.line === 'Aqua' ? aquaStations : purpleStations;
        let s2 = pick(sameLinePool);
        if (s1.id === s2.id) s2 = sameLinePool[8];
        pushTrip({
          riderId,
          fromSt: s1,
          toSt: s2,
          dateObj: makeTimestamp(d, randInt(11, 20), randInt(0, 55)),
          direction: s2.order > s1.order ? 'outbound' : 'inbound',
        });
        riderTripCount++;
      }
    }
  }

  // Ensure every rider has at least 3 trips for meaningful stats
  if (riderTripCount < 3) {
    const fallbackPool = persona === 'Hinjewadi IT commuter' ? pinkStations : aquaStations;
    for (let k = 0; k < 3; k++) {
      const d = Math.max(minDaysAgo, randInt(16, 40));
      pushTrip({
        riderId,
        fromSt: fallbackPool[0],
        toSt: fallbackPool[5],
        dateObj: makeTimestamp(d, 13, randInt(0, 55)),
        direction: fallbackPool[0].line === 'Pink' ? 'towards-hinjewadi' : 'outbound',
      });
      riderTripCount++;
    }
  }

  const basePoints = riderTripCount * 15 + randInt(40, 280);
  riders.push({
    id: riderId,
    name: uniqueName(),
    persona,
    modeBefore,
    points: basePoints,
    joinedAt: joinedAt.toISOString().slice(0, 10),
  });
}

// Guarantee Rider #1 (demo default) has rich data across all 3 lines + enough points to redeem
const demoRider = riders[0];
demoRider.name = 'Aarav Kulkarni';
demoRider.persona = 'Hinjewadi IT commuter';
demoRider.modeBefore = 'car';
demoRider.points = 980;
// Ensure Aarav has at least one Purple and one Aqua trip in addition to Pink
pushTrip({
  riderId: demoRider.id,
  fromSt: purpleStations[9], // Shivaji Nagar
  toSt: purpleStations[13], // Swargate
  dateObj: makeTimestamp(3, 14, 15),
  direction: 'southbound',
});
pushTrip({
  riderId: demoRider.id,
  fromSt: aquaStations[5], // Deccan Gymkhana
  toSt: aquaStations[10], // Pune Railway Station
  dateObj: makeTimestamp(5, 16, 10),
  direction: 'towards-ramwadi',
});

// Fictional brand offers near real Pune Metro station areas
const offers = [
  {
    id: 'offer-001',
    brand: 'Deccan Brew House (Fictional)',
    description: '20% off filter coffee & bun maska near Deccan Gymkhana Metro',
    station: 'Deccan Gymkhana',
    line: 'Aqua',
    operator: 'Maha-Metro',
    discountPct: 20,
    createdBy: 'brand',
    validFrom: '2026-11-01',
    validTo: '2026-12-31',
    target: 'all',
    pointsCost: 120,
    campaignId: null,
  },
  {
    id: 'offer-002',
    brand: 'Hinjewadi Spice Court (Fictional)',
    description: '25% off weekday lunch combos at Phase 1 Food Court',
    station: 'Hinjewadi Phase I',
    line: 'Pink',
    operator: 'PITCMRL',
    discountPct: 25,
    createdBy: 'operator',
    validFrom: '2026-11-04',
    validTo: '2026-12-31',
    target: 'reverse-direction',
    pointsCost: 150,
    campaignId: 'camp-001',
  },
  {
    id: 'offer-003',
    brand: 'Mandai Fresh Mart (Fictional)',
    description: '15% off organic produce & snacks outside Mahatma Phule Mandai',
    station: 'Mahatma Phule Mandai',
    line: 'Purple',
    operator: 'Maha-Metro',
    discountPct: 15,
    createdBy: 'brand',
    validFrom: '2026-11-10',
    validTo: '2026-12-31',
    target: 'off-peak',
    pointsCost: 100,
    campaignId: null,
  },
  {
    id: 'offer-004',
    brand: 'Balewadi Bakehouse (Fictional)',
    description: '30% off sourdough & cold brew for Pink Line explorers',
    station: 'Balewadi High Street',
    line: 'Pink',
    operator: 'PITCMRL',
    discountPct: 30,
    createdBy: 'operator',
    validFrom: '2026-11-25',
    validTo: '2026-12-31',
    target: 'new-pink',
    pointsCost: 140,
    campaignId: 'camp-002',
  },
  {
    id: 'offer-005',
    brand: 'Swargate Chai & Bhakarwadi (Fictional)',
    description: '20% off evening snack box near Swargate multimodal hub',
    station: 'Swargate',
    line: 'Purple',
    operator: 'Maha-Metro',
    discountPct: 20,
    createdBy: 'brand',
    validFrom: '2026-11-01',
    validTo: '2026-12-31',
    target: 'all',
    pointsCost: 90,
    campaignId: null,
  },
  {
    id: 'offer-006',
    brand: 'FC Road Book Nook (Fictional)',
    description: '15% off stationery & paperbacks near Garware College',
    station: 'Garware College',
    line: 'Aqua',
    operator: 'Maha-Metro',
    discountPct: 15,
    createdBy: 'brand',
    validFrom: '2026-11-01',
    validTo: '2026-12-31',
    target: 'off-peak',
    pointsCost: 80,
    campaignId: null,
  },
  {
    id: 'offer-007',
    brand: 'Kalyani Roasters & Bowls (Fictional)',
    description: '25% off welcome-back smoothie bowls near Kalyani Nagar',
    station: 'Kalyani Nagar',
    line: 'Aqua',
    operator: 'Maha-Metro',
    discountPct: 25,
    createdBy: 'operator',
    validFrom: '2026-11-15',
    validTo: '2026-12-31',
    target: 'lapsed',
    pointsCost: 100,
    campaignId: 'camp-003',
  },
];

const campaigns = [
  {
    id: 'camp-001',
    name: 'Hinjewadi Reverse-Commute Boost',
    operator: 'PITCMRL',
    line: 'Pink',
    station: 'Hinjewadi Phase I',
    discountPct: 25,
    window: '11:00–16:30 & Reverse Peak',
    target: 'reverse-direction',
    status: 'active',
    createdAt: '2026-11-05',
  },
  {
    id: 'camp-002',
    name: 'Line 3 Balewadi Explorer Pass',
    operator: 'PITCMRL',
    line: 'Pink',
    station: 'Balewadi High Street',
    discountPct: 30,
    window: 'All Day',
    target: 'new-pink',
    status: 'active',
    createdAt: '2026-11-25',
  },
  {
    id: 'camp-003',
    name: 'Win-Back Off-Peak Aqua Offer',
    operator: 'Maha-Metro',
    line: 'Aqua',
    station: 'Kalyani Nagar',
    discountPct: 25,
    window: '11:00–16:30',
    target: 'lapsed',
    status: 'active',
    createdAt: '2026-11-15',
  },
];

// Generate a realistic handful of past redemptions
const redemptions = [
  {
    id: 'red-001',
    riderId: 'rider-002',
    offerId: 'offer-001',
    code: 'PMR-DEC-4812',
    timestamp: makeTimestamp(2, 15, 20).toISOString(),
  },
  {
    id: 'red-002',
    riderId: 'rider-004',
    offerId: 'offer-002',
    code: 'PMR-HNJ-7390',
    timestamp: makeTimestamp(4, 13, 45).toISOString(),
  },
  {
    id: 'red-003',
    riderId: 'rider-007',
    offerId: 'offer-004',
    code: 'PMR-BLW-2156',
    timestamp: makeTimestamp(1, 12, 10).toISOString(),
  },
  {
    id: 'red-004',
    riderId: 'rider-015',
    offerId: 'offer-005',
    code: 'PMR-SWG-6044',
    timestamp: makeTimestamp(6, 17, 50).toISOString(),
  },
  {
    id: 'red-005',
    riderId: 'rider-022',
    offerId: 'offer-006',
    code: 'PMR-GRW-9918',
    timestamp: makeTimestamp(3, 14, 5).toISOString(),
  },
  {
    id: 'red-006',
    riderId: 'rider-031',
    offerId: 'offer-002',
    code: 'PMR-HNJ-3109',
    timestamp: makeTimestamp(1, 15, 35).toISOString(),
  },
];

// Sort trips newest first
trips.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

const seedData = {
  generatedAt: NOW.toISOString(),
  stations,
  riders,
  trips,
  offers,
  redemptions,
  campaigns,
};

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(seedData, null, 2), 'utf8');

// Print summary
const tripsPerLine = trips.reduce((acc, t) => {
  acc[t.line] = (acc[t.line] || 0) + 1;
  return acc;
}, {});
const pinkTrips = trips.filter((t) => t.line === 'Pink');
const pinkPeak = pinkTrips.filter((t) => t.peak).length;
const pinkTowardsHinjewadi = pinkTrips.filter((t) => t.direction === 'towards-hinjewadi').length;

const lapsedRiders = riders.filter((r) => {
  const riderTrips = trips.filter((t) => t.riderId === r.id);
  if (!riderTrips.length) return true;
  const latest = new Date(riderTrips[0].timestamp);
  return (NOW - latest) / DAY_MS >= 14;
});

console.log('=== Pune Metro Seed Summary ===');
console.log(`Stations: ${stations.length} (Active: ${stations.filter((s) => s.active).length}, Pending Pink: ${stations.filter((s) => !s.active).length})`);
console.log(`Riders: ${riders.length} (Lapsed 14+ days: ${lapsedRiders.length}, ~${Math.round((lapsedRiders.length / riders.length) * 100)}%)`);
console.log(`Trips: ${trips.length}`);
console.log('Trips per line:', tripsPerLine);
console.log(`Pink Line peak trips: ${pinkPeak}/${pinkTrips.length} (${Math.round((pinkPeak / pinkTrips.length) * 100)}%)`);
console.log(`Pink Line towards-hinjewadi: ${pinkTowardsHinjewadi}/${pinkTrips.length} (${Math.round((pinkTowardsHinjewadi / pinkTrips.length) * 100)}%)`);
console.log(`Offers: ${offers.length}, Campaigns: ${campaigns.length}, Redemptions: ${redemptions.length}`);
console.log(`Wrote ${OUTPUT_PATH}`);
