/**
 * Pune Metro route, slab fare, and nearest landmarks helper for Metro Mitra.
 */

const LINE_INTERCHANGE_NAME = 'District Court (Civil Court)';

const SPECIFIC_LANDMARKS = {
  'PCMC Bhavan': ['Pimpri-Chinchwad Municipal HQ', 'Auto Cluster Exhibition Center', 'Finolex Chowk'],
  'Sant Tukaram Nagar': ['YCM Hospital', 'Vallabhnagar MSRTC Bus Stand', 'Dr. D. Y. Patil Medical College'],
  'Bhosari (Nashik Phata)': ['Nashik Phata Flyover', 'Bhosari MIDC Entrance', 'Science Park Chinchwad'],
  'Kasarwadi': ['Kasarwadi Railway Station', 'Maxcare Hospital', 'Pimpri Industrial Belt'],
  'Phugewadi': ['Sandvik Asia Campus', 'Kasarwadi-Dapodi Link', 'Harris Bridge'],
  'Dapodi': ['College of Military Engineering (CME) Gate', 'Dapodi Railway Station', 'Bopodi Bridge'],
  'Bopodi': ['Aundh-Khadki Link Road', 'Botanical Garden Khadki', 'Bopodi Market'],
  'Khadki': ['Khadki Cantonment Board', 'Ammunition Factory Khadki', 'Khadki Railway Station'],
  'Range Hills': ['Range Hills Market', 'Pune University Gate (East)', 'Savitribai Phule Colony'],
  'Shivaji Nagar': ['Shivajinagar Railway Station', 'MSRTC Bus Stand', 'COEP Technological University'],
  'District Court (Civil Court)': ['District & Sessions Court', 'PMC Bhavan Bridge', '3-Line Metro Interchange Hub'],
  'Kasba Peth (Budhwar Peth)': ['Shaniwar Wada (600m)', 'Kasba Ganpati Mandir', 'Dagdusheth Halwai Ganpati'],
  'Mahatma Phule Mandai': ['Mahatma Phule Mandai Market', 'Tulshibaug Shopping Lane', 'Vishrambaug Wada'],
  'Swargate': ['Swargate ST Bus Stand', 'Sarasbaug & Parvati Hill', 'Seven Loves Chowk'],
  'Vanaz': ['Kothrud Depot', 'Paud Road Commercial Hub', 'MIT-WPU Campus Access'],
  'Anand Nagar': ['Paud Road Restaurants', 'Rambaug Colony', 'Kothrud Stand'],
  'Ideal Colony': ['Ideal Colony Ground', 'Karve Statue Kothrud', 'Cummins / Karve Nagar Link'],
  'Nal Stop': ['Nal Stop Chowk', 'Law College Road', 'SNDT Women’s University'],
  'Garware College': ['MES Garware College', 'Karve Road Cafes', 'Prabhat Road'],
  'Deccan Gymkhana': ['Fergusson College (FC) Road', 'Goodluck Chowk', 'Jangli Maharaj (JM) Road'],
  'Chhatrapati Sambhaji Udyan': ['Sambhaji Park', 'Bal Gandharva Rang Mandir', 'JM Road'],
  'PMC Bhavan': ['Pune Municipal Corporation HQ', 'Mangala Theatre', 'Mutha Riverfront'],
  'Mangalwar Peth': ['Sassoon General Hospital', 'RTO Pune', 'Malakka Spice / Koregaon Link'],
  'Pune Railway Station': ['Pune Junction Railway Station', 'Tadiwala Road', 'Ruby Hall Front Gate'],
  'Ruby Hall Clinic': ['Ruby Hall Clinic Hospital', 'Dhole Patil Road', 'Boat Club Road'],
  'Bund Garden': ['Bund Garden Bridge', 'Wadia College', 'Osho Ashram / Koregaon Park'],
  'Yerawada': ['Yerawada Golf Course', 'Shastri Nagar Chowk', 'Commerzone IT Park Link'],
  'Kalyani Nagar': ['Kalyani Nagar Joggers Park', 'Aga Khan Palace', 'Trump Towers / Business Bay'],
  'Ramwadi': ['Viman Nagar Junction', 'Phoenix Marketcity (1.5 km)', 'Pune Airport Feeder'],
  'Maan (Megapolis Circle)': ['Megapolis Township', 'Hinjewadi Phase III SEZ', 'TCS Sahyadri Park'],
  'Maan - MIDC Circle Phase II': ['Quadron Business Park', 'Embassy TechZone', 'Cognizant Phase II'],
  'Maan Bus Depot (Infosys Ph II)': ['Infosys Phase II Campus', 'Maan PMPML Depot', 'Wipro Circle Link'],
  'Hinjewadi Phase II - Circle II': ['Dohler India', 'Persistent Phase II', 'Mezza 9 / Phase II Hub'],
  'Hinjewadi Phase II - Circle I': ['Wipro Technologies Phase II', 'Geometric / HCL Campus', 'Blue Ridge Town'],
  'Padmabhushan Chowk': ['Pall India', 'Hinjewadi Phase I-II Connector', 'Xion Mall Link'],
  'Shivaji Maharaj Chowk, Hinjewadi': ['Hinjewadi Shivaji Chowk', 'Marunji Road Junction', 'Grand Highstreet'],
  'Hinjewadi Phase I': ['NH-48 Wakad-Hinjewadi Flyover', 'Infosys Phase I Gate', 'Persistent Systems'],
  'Wakad Chowk': ['Wakad Bridge / NH-48', 'Bhujbal Chowk', 'Phoenix Mall of the Millennium'],
  'Mahalunge Sports Complex (Balewadi)': ['Shree Shiv Chhatrapati Sports Complex', 'Balewadi Stadium', 'Mahalunge Chowk'],
  'MITCON Balewadi': ['MITCON Institute', 'NICMAR University', 'Balewadi Residential Hub'],
  'R. K. Laxman Museum Balewadi': ['R. K. Laxman Museum', 'Balewadi Gaon', 'Dasara Chowk'],
  'Balewadi High Street': ['Balewadi High Street Dining', 'Panchshil Business Park', 'Cummins India'],
  'Balewadi Phata': ['Baner-Balewadi Phata', 'Mumbai-Pune Bypass Access', 'Baner High Street Link'],
  'Baner Gaon': ['Baner Village Main Road', 'Pancard Club Road', 'Baner Hill Trail'],
  'Baner-Pashan Link Road': ['Baner-Pashan Link Junction', 'IISER / NCL Back Gate', 'Sus Road Connector'],
  'Aundh': ['Bremen Chowk Aundh', 'Westend Mall', 'ITI Road Cafes'],
  'Sakal Nagar': ['Sakal Nagar Gate', 'Chaturshringi Temple Link', 'Abhimanshree Society'],
  'Savitribai Phule Pune University': ['SPPU Main Gate', 'IUCAA & NCRA', 'Chaturshringi Chowk'],
  'Bhosale Nagar': ['Bhosale Nagar Avenue', 'Range Hills Link', 'Senapati Bapat Road'],
  'Agriculture College': ['College of Agriculture Pune', 'Mhasoba Gate', 'S. B. Road Junction'],
  'Shivaji Nagar (Line 3)': ['Shivajinagar Multimodal Hub', 'Simla Office Chowk', 'COEP Ground'],
};

export function getLandmarksForStation(stationName) {
  if (!stationName) return [];
  return (
    SPECIFIC_LANDMARKS[stationName] || [
      `${stationName} Station Plaza`,
      `PMPML Feeder Bus Stop (${stationName})`,
      `Local Commercial Market`,
    ]
  );
}

/**
 * Computes fare (Pune Metro slab ₹10–₹35), stops, distance, transfer, and estimated travel time.
 */
export function computeJourneyPlan(fromStation, toStation, allStations) {
  if (!fromStation || !toStation || fromStation.id === toStation.id) {
    return null;
  }

  let distanceKm = 0;
  let stopsCount = 0;
  let interchangeStation = null;
  const linesUsed = [];

  if (fromStation.line === toStation.line) {
    distanceKm = Math.max(1.2, Math.abs(toStation.kmFromStart - fromStation.kmFromStart));
    stopsCount = Math.max(1, Math.abs(toStation.order - fromStation.order));
    linesUsed.push(fromStation.line);
  } else {
    const leg1Interchange = allStations.find(
      (s) => s.line === fromStation.line && s.name === LINE_INTERCHANGE_NAME
    );
    const leg2Interchange = allStations.find(
      (s) => s.line === toStation.line && s.name === LINE_INTERCHANGE_NAME
    );
    const d1 = leg1Interchange
      ? Math.abs(fromStation.kmFromStart - leg1Interchange.kmFromStart)
      : 5.0;
    const d2 = leg2Interchange
      ? Math.abs(toStation.kmFromStart - leg2Interchange.kmFromStart)
      : 5.0;
    const s1 = leg1Interchange ? Math.abs(fromStation.order - leg1Interchange.order) : 5;
    const s2 = leg2Interchange ? Math.abs(toStation.order - leg2Interchange.order) : 5;

    distanceKm = Math.max(2.2, d1 + d2);
    stopsCount = Math.max(2, s1 + s2);
    interchangeStation = LINE_INTERCHANGE_NAME;
    linesUsed.push(fromStation.line, toStation.line);
  }

  distanceKm = Number(distanceKm.toFixed(1));

  // Pune Metro slab fare (₹10 up to 2 km, ₹15 up to 4 km, ₹20 up to 8 km, ₹25 up to 12 km, ₹30 up to 18 km, ₹35 above)
  let fareInr = 10;
  if (distanceKm > 18) fareInr = 35;
  else if (distanceKm > 12) fareInr = 30;
  else if (distanceKm > 8) fareInr = 25;
  else if (distanceKm > 4) fareInr = 20;
  else if (distanceKm > 2) fareInr = 15;

  const estimatedMinutes = Math.max(4, Math.round(distanceKm * 2.1 + (interchangeStation ? 5 : 2)));

  // Loyalty points: +15 base, +10 bonus if riding Pink Line (Line 3)
  const pointsEarned = linesUsed.includes('Pink') ? 25 : 15;

  return {
    fromStation,
    toStation,
    distanceKm,
    stopsCount,
    fareInr,
    estimatedMinutes,
    interchangeStation,
    linesUsed,
    pointsEarned,
  };
}
