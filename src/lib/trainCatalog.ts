import { TrainCatalogItem, Station } from './types';

export const POPULAR_STATIONS: Record<string, Station> = {
  MMCT: { code: 'MMCT', name: 'Mumbai Central', lat: 18.9696, lng: 72.8193, elevationMeters: 8 },
  ST: { code: 'ST', name: 'Surat', lat: 21.2037, lng: 72.8412, elevationMeters: 13 },
  BRC: { code: 'BRC', name: 'Vadodara Junction', lat: 22.3107, lng: 73.1812, elevationMeters: 36 },
  RTM: { code: 'RTM', name: 'Ratlam Junction', lat: 23.3344, lng: 75.0371, elevationMeters: 480 },
  KOTA: { code: 'KOTA', name: 'Kota Junction', lat: 25.2138, lng: 75.8648, elevationMeters: 251 },
  SWM: { code: 'SWM', name: 'Sawai Madhopur', lat: 25.9926, lng: 76.3725, elevationMeters: 260 },
  MTJ: { code: 'MTJ', name: 'Mathura Junction', lat: 27.4924, lng: 77.6737, elevationMeters: 178 },
  NDLS: { code: 'NDLS', name: 'New Delhi', lat: 28.643, lng: 77.2197, elevationMeters: 216 },

  HWH: { code: 'HWH', name: 'Howrah Junction', lat: 22.5839, lng: 88.3429, elevationMeters: 9 },
  ASN: { code: 'ASN', name: 'Asansol Junction', lat: 23.6833, lng: 86.9833, elevationMeters: 126 },
  DHN: { code: 'DHN', name: 'Dhanbad Junction', lat: 23.7957, lng: 86.4304, elevationMeters: 235 },
  GAYA: { code: 'GAYA', name: 'Gaya Junction', lat: 24.7964, lng: 85.0078, elevationMeters: 115 },
  DDU: { code: 'DDU', name: 'Pt. Deen Dayal Upadhyaya (Mughalsarai)', lat: 25.2818, lng: 83.1186, elevationMeters: 78 },
  PRYJ: { code: 'PRYJ', name: 'Prayagraj Junction (Allahabad)', lat: 25.4484, lng: 81.8286, elevationMeters: 98 },
  CNB: { code: 'CNB', name: 'Kanpur Central', lat: 26.4547, lng: 80.3507, elevationMeters: 126 },

  BSB: { code: 'BSB', name: 'Varanasi Junction', lat: 25.3262, lng: 82.9876, elevationMeters: 81 },

  AGC: { code: 'AGC', name: 'Agra Cantt', lat: 27.1578, lng: 77.9904, elevationMeters: 169 },
  GWL: { code: 'GWL', name: 'Gwalior Junction', lat: 26.2183, lng: 78.1828, elevationMeters: 212 },
  VGLJ: { code: 'VGLJ', name: 'Virangana Lakshmibai Jhansi', lat: 25.4486, lng: 78.5696, elevationMeters: 214 },
  BPL: { code: 'BPL', name: 'Rani Kamlapati (Bhopal)', lat: 23.2323, lng: 77.4344, elevationMeters: 523 },

  TVC: { code: 'TVC', name: 'Thiruvananthapuram Central', lat: 8.4875, lng: 76.9525, elevationMeters: 10 },
  ERS: { code: 'ERS', name: 'Ernakulam Junction', lat: 9.9678, lng: 76.289, elevationMeters: 4 },
  CBE: { code: 'CBE', name: 'Coimbatore Junction', lat: 11.0018, lng: 76.9629, elevationMeters: 411 },
  MAS: { code: 'MAS', name: 'Chennai Central', lat: 13.0827, lng: 80.2707, elevationMeters: 7 },
  BZA: { code: 'BZA', name: 'Vijayawada Junction', lat: 16.5193, lng: 80.6305, elevationMeters: 23 },
  BPQ: { code: 'BPQ', name: 'Balharshah Junction', lat: 19.85, lng: 79.35, elevationMeters: 185 },
  NGP: { code: 'NGP', name: 'Nagpur Junction', lat: 21.1523, lng: 79.0888, elevationMeters: 312 },
};

export const TRAIN_CATALOG: TrainCatalogItem[] = [
  {
    id: 'trn_12951',
    number: '12951',
    name: 'Mumbai Central - New Delhi Tejas Rajdhani Express',
    type: 'Rajdhani',
    origin: POPULAR_STATIONS.MMCT,
    destination: POPULAR_STATIONS.NDLS,
    operatingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    totalDistanceKm: 1384,
    scheduledDurationHours: 15.5,
  },
  {
    id: 'trn_12301',
    number: '12301',
    name: 'Howrah - New Delhi Rajdhani Express (via Gaya)',
    type: 'Rajdhani',
    origin: POPULAR_STATIONS.HWH,
    destination: POPULAR_STATIONS.NDLS,
    operatingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    totalDistanceKm: 1450,
    scheduledDurationHours: 17.1,
  },
  {
    id: 'trn_22436',
    number: '22436',
    name: 'Varanasi - New Delhi Vande Bharat Express',
    type: 'Vande Bharat',
    origin: POPULAR_STATIONS.BSB,
    destination: POPULAR_STATIONS.NDLS,
    operatingDays: ['MON', 'TUE', 'WED', 'FRI', 'SAT', 'SUN'],
    totalDistanceKm: 759,
    scheduledDurationHours: 8.0,
  },
  {
    id: 'trn_12002',
    number: '12002',
    name: 'New Delhi - Rani Kamlapati Shatabdi Express',
    type: 'Shatabdi',
    origin: POPULAR_STATIONS.NDLS,
    destination: POPULAR_STATIONS.BPL,
    operatingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    totalDistanceKm: 708,
    scheduledDurationHours: 8.4,
  },
  {
    id: 'trn_12625',
    number: '12625',
    name: 'Kerala Express (Thiruvananthapuram - New Delhi)',
    type: 'Express',
    origin: POPULAR_STATIONS.TVC,
    destination: POPULAR_STATIONS.NDLS,
    operatingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    totalDistanceKm: 3031,
    scheduledDurationHours: 50.2,
  },
];

export function searchTrainCatalog(query: string): TrainCatalogItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  return TRAIN_CATALOG.filter((t) => {
    return (
      t.number.toLowerCase().includes(trimmed) ||
      t.name.toLowerCase().includes(trimmed) ||
      t.origin.name.toLowerCase().includes(trimmed) ||
      t.destination.name.toLowerCase().includes(trimmed) ||
      t.origin.code.toLowerCase().includes(trimmed) ||
      t.destination.code.toLowerCase().includes(trimmed)
    );
  }).sort((a, b) => {
    if (a.number.startsWith(trimmed)) return -1;
    if (b.number.startsWith(trimmed)) return 1;
    return 0;
  });
}
