import { CompanionFeature } from './types';

export function getCompanionFeaturesForRoute(trainId: string): CompanionFeature[] {
  if (trainId === 'trn_12951') {
    return [
      {
        id: 'comp_1',
        name: 'Narmada River Bridge',
        category: 'river',
        distanceFromRouteKm: 0.2,
        lat: 21.7051,
        lng: 72.9959,
        description: 'Iconic Golden Bridge crossing the holy Narmada River near Bharuch.',
      },
      {
        id: 'comp_2',
        name: 'Vindhyachal Mountain Range',
        category: 'mountain',
        distanceFromRouteKm: 4.5,
        lat: 23.456,
        lng: 75.234,
        description: 'Historic plateau dividing northern and southern India with lush forest valleys.',
      },
      {
        id: 'comp_3',
        name: 'Chambal River Valley & Gorge',
        category: 'river',
        distanceFromRouteKm: 0.1,
        lat: 25.18,
        lng: 75.83,
        description: 'Scenic high-altitude river bridge near Kota with dramatic ravine landscape.',
      },
      {
        id: 'comp_4',
        name: 'Ranthambore National Park Corridor',
        category: 'attraction',
        distanceFromRouteKm: 12.0,
        lat: 26.0173,
        lng: 76.5026,
        description: 'Famous tiger sanctuary and historic 10th-century Ranthambore Fort.',
      },
      {
        id: 'comp_5',
        name: 'Yamuna River Expressway Parallel',
        category: 'bridge',
        distanceFromRouteKm: 1.2,
        lat: 27.5,
        lng: 77.68,
        description: 'Rail-highway parallel corridor crossing sacred Yamuna river plains.',
      },
    ];
  }

  // Eastern corridor (12301 Howrah Rajdhani)
  return [
    {
      id: 'comp_east_1',
      name: 'Hooghly River & Howrah Bridge',
      category: 'bridge',
      distanceFromRouteKm: 0.5,
      lat: 22.5851,
      lng: 88.3468,
      description: 'World famous cantilever bridge across the Hooghly river.',
    },
    {
      id: 'comp_east_2',
      name: 'Parasnath Hill (Shikharji)',
      category: 'mountain',
      distanceFromRouteKm: 8.0,
      lat: 23.9625,
      lng: 86.155,
      description: 'Highest peak in Jharkhand (1365m) and holy Jain pilgrimage mountain.',
    },
    {
      id: 'comp_east_3',
      name: 'Sone River Long Railway Bridge',
      category: 'bridge',
      distanceFromRouteKm: 0.1,
      lat: 24.91,
      lng: 84.18,
      description: 'One of Asia longest railway bridges stretching 3.06 km near Dehri-on-Sone.',
    },
    {
      id: 'comp_east_4',
      name: 'Triveni Sangam (Prayagraj)',
      category: 'river',
      distanceFromRouteKm: 5.2,
      lat: 25.4358,
      lng: 81.8814,
      description: 'Sacred confluence of Ganges, Yamuna, and mythical Saraswati rivers.',
    },
  ];
}
