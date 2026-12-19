export interface VerifiedPakistaniSociety {
  id: string;
  name: string;
  city: string;
  authorityCode: 'LDA' | 'DHA Lahore' | 'Bahria Town';
  latitude: number;
  longitude: number;
  typicalRoadFt: number;
}

/**
 * Real geographic coordinates (WGS84) of major Lahore & Pakistan residential societies
 * and verified partner landmarks.
 */
export const VERIFIED_PAKISTANI_SOCIETIES: VerifiedPakistaniSociety[] = [
  {
    id: 'soc-dha-p6',
    name: 'DHA Phase 6, Lahore',
    city: 'Lahore',
    authorityCode: 'DHA Lahore',
    latitude: 31.4739,
    longitude: 74.4485,
    typicalRoadFt: 50,
  },
  {
    id: 'soc-dha-p7',
    name: 'DHA Phase 7, Lahore',
    city: 'Lahore',
    authorityCode: 'DHA Lahore',
    latitude: 31.4608,
    longitude: 74.4852,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-dha-p5',
    name: 'DHA Phase 5, Lahore',
    city: 'Lahore',
    authorityCode: 'DHA Lahore',
    latitude: 31.4631,
    longitude: 74.4084,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-dha-p8',
    name: 'DHA Phase 8, Lahore',
    city: 'Lahore',
    authorityCode: 'DHA Lahore',
    latitude: 31.4945,
    longitude: 74.4451,
    typicalRoadFt: 50,
  },
  {
    id: 'soc-gulberg-3',
    name: 'Gulberg III, Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.5104,
    longitude: 74.3441,
    typicalRoadFt: 50,
  },
  {
    id: 'soc-bahria-town',
    name: 'Bahria Town, Lahore',
    city: 'Lahore',
    authorityCode: 'Bahria Town',
    latitude: 31.3685,
    longitude: 74.1844,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-wapda-town',
    name: 'Wapda Town, Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.4344,
    longitude: 74.2675,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-model-town',
    name: 'Model Town, Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.4838,
    longitude: 74.3257,
    typicalRoadFt: 50,
  },
  {
    id: 'soc-johar-town',
    name: 'Johar Town, Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.4697,
    longitude: 74.2728,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-lake-city',
    name: 'Lake City (Raiwind Road), Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.3638,
    longitude: 74.2485,
    typicalRoadFt: 40,
  },
  {
    id: 'soc-valencia',
    name: 'Valencia Housing Society, Lahore',
    city: 'Lahore',
    authorityCode: 'LDA',
    latitude: 31.4045,
    longitude: 74.2564,
    typicalRoadFt: 40,
  },
];

export const VERIFIED_PARTNER_PINS = [
  {
    id: 'pin-fantac-lahore',
    type: 'furniture' as const,
    name: 'Fantac Furniture Showroom (Miss Sumbal)',
    address: 'Bedian Road, Near Phase 6, DHA, Lahore Cantt.',
    latitude: 31.4612,
    longitude: 74.4377,
    contactLabel: '@w.fantacofficial',
    externalUrl: 'https://www.instagram.com/w.fantacofficial/',
  },
  {
    id: 'pin-lda-lahore',
    type: 'lda' as const,
    name: 'LDA (Lahore Development Authority) One-Window',
    address: '467-D-II, Khayaban-e-Firdousi, Johar Town, Lahore',
    latitude: 31.4697,
    longitude: 74.2728,
    contactLabel: 'WhatsApp: 03234424138',
    externalUrl:
      'https://wa.me/923234424138?text=Assalam-o-Alaikum%2C%20inquiring%20from%20AI%20Reality%20Builder%20Map%20Module.',
  },
  {
    id: 'pin-primary-architect',
    type: 'architect' as const,
    name: 'Primary Lead Architect Consultation Desk',
    address: 'DHA / Cantt Consultation Zone, Lahore',
    latitude: 31.4725,
    longitude: 74.4112,
    contactLabel: 'WhatsApp: 03054507020',
    externalUrl:
      'https://wa.me/923054507020?text=Assalam-o-Alaikum%2C%20sharing%20my%20pinned%20plot%20location%20from%20AI%20Reality%20Builder.',
  },
  {
    id: 'pin-amer-adnan',
    type: 'architect' as const,
    name: 'Amer Adnan Associates (Verified Directory Ref)',
    address: 'Gulberg III, Lahore',
    latitude: 31.5104,
    longitude: 74.3441,
    contactLabel: 'ameradnan.com',
    externalUrl: 'https://www.ameradnan.com',
  },
];

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Multiply geodesic distance by 1.24 urban road tortuosity factor for realistic Lahore driving estimate
  return Number((R * c * 1.24).toFixed(1));
}

export function computeApproximatePlotCorners(
  centerLat: number,
  centerLng: number,
  widthFt: number,
  lengthFt: number,
  orientation: string
): Array<[number, number]> {
  const widthMeters = widthFt * 0.3048;
  const lengthMeters = lengthFt * 0.3048;
  const halfW = widthMeters / 2;
  const halfL = lengthMeters / 2;

  const angleMap: Record<string, number> = {
    North: 0,
    'North-East': 45,
    East: 90,
    South: 180,
    'South-West': 225,
    West: 270,
  };
  const rad = ((angleMap[orientation] ?? 0) * Math.PI) / 180;

  const localCorners: Array<[number, number]> = [
    [-halfW, halfL],
    [halfW, halfL],
    [halfW, -halfL],
    [-halfW, -halfL],
  ];

  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.cos((centerLat * Math.PI) / 180);

  return localCorners.map(([x, y]) => {
    const rx = x * Math.cos(rad) - y * Math.sin(rad);
    const ry = x * Math.sin(rad) + y * Math.cos(rad);
    return [
      Number((centerLat + ry / metersPerDegLat).toFixed(6)),
      Number((centerLng + rx / metersPerDegLng).toFixed(6)),
    ];
  });
}

export function getOrientationSunVentilationAdvice(orientation: string): {
  sunExposure: string;
  ventilationTip: string;
  solarPanelAzimuth: string;
} {
  switch (orientation) {
    case 'North':
      return {
        sunExposure: 'North-facing front receives gentle glare-free daylight; rear South wall receives peak solar gain.',
        ventilationTip: 'Place main glazing on North facade and OTS ventilation shaft on South-East for Lahore monsoon cross-breeze.',
        solarPanelAzimuth: 'Tilt rooftop panels 31° facing True South (rear slope) for maximum kWh generation.',
      };
    case 'East':
      return {
        sunExposure: 'Cool morning sun on front elevation; shield West rear wall with utility zones/stairwell against afternoon Lahore heat.',
        ventilationTip: 'Align drawing room & lounge openings East-to-South-East to catch prevailing summer winds.',
        solarPanelAzimuth: 'Mount panels facing 180° South perpendicular to East-facing street.',
      };
    case 'South':
      return {
        sunExposure: 'High winter warmth & strong summer sun on front elevation — vertical teak louvers & 4ft slab overhangs recommended.',
        ventilationTip: 'Strong South-East summer breeze directly enters front terrace & lounge windows.',
        solarPanelAzimuth: 'Ideal front-ward South orientation at 31° tilt with zero rear shading.',
      };
    case 'West':
      return {
        sunExposure: 'Intense afternoon summer sun on front West facade — use double-glazed low-E glass, deep porch overhang & vertical louvers.',
        ventilationTip: 'Create dual rear/side OTS shafts to draw cooler East/North air through bedrooms.',
        solarPanelAzimuth: 'Orient rooftop array 180° South (90° left of West facade) at 31° tilt.',
      };
    default:
      return {
        sunExposure: 'Diagonal corner daylighting across two primary elevations; balance West-side shading with deep overhangs.',
        ventilationTip: 'Exploit dual-aspect corner windows for natural stack & cross-ventilation.',
        solarPanelAzimuth: 'Align rooftop solar racking to True South (180° azimuth, 31° tilt).',
      };
  }
}
