import type { HomeFeed } from './types';

/**
 * Sample listings matching the design. Names are placeholders, not real people
 * or businesses. Worker ids match the features/workers sample data, so a tap
 * opens the right profile. Replace with Supabase queries once the listings
 * tables exist.
 */
export const SAMPLE_HOME_FEED: HomeFeed = {
  liveRequirements: [
    {
      id: 'req-1',
      title: '10 dumpers needed',
      siteName: 'Jaisalmer Solar Park',
      postedMinutesAgo: 5,
    },
    {
      id: 'req-2',
      title: '120 helpers needed',
      siteName: 'Jaisalmer Solar Park',
      postedMinutesAgo: 12,
    },
    {
      id: 'req-3',
      title: '4 hydra cranes',
      siteName: 'Bikaner Block C',
      postedMinutesAgo: 26,
    },
  ],
  workers: [
    {
      id: 'w-1',
      name: 'Ramesh Kumawat',
      skills: ['Mason', 'Tile Mason'],
      rating: 4.8,
      distanceKm: 2.1,
      dailyRate: 900,
      verified: true,
    },
    {
      id: 'w-2',
      name: 'Suresh Meena',
      skills: ['Plumber'],
      rating: 4.6,
      distanceKm: 3.4,
      dailyRate: 750,
      verified: true,
    },
    {
      id: 'w-3',
      name: 'Kailash Saini',
      skills: ['Electrician'],
      rating: 4.7,
      distanceKm: 4.0,
      dailyRate: 800,
      verified: false,
    },
  ],
  machines: [
    {
      id: 'm-1',
      title: 'JCB 3DX · with operator',
      ownerName: 'Prakash Gurjar',
      area: 'Vaishali Nagar',
      rate: 1100,
      rateUnit: 'hour',
      distanceKm: 3.4,
      availableToday: true,
    },
    {
      id: 'm-2',
      title: 'Transit Mixer 6 m³',
      ownerName: 'Jai Mata Di Transport',
      area: 'Sanganer',
      rate: 4500,
      rateUnit: 'trip',
      distanceKm: 6.2,
      availableToday: false,
    },
  ],
  suppliers: [
    {
      id: 's-1',
      name: 'Shree Balaji Building Material',
      phone: '+910000000501',
      products: ['Cement', 'Steel', 'Sand'],
      rating: 4.7,
      distanceKm: 1.8,
    },
    {
      id: 's-2',
      name: 'Mahaveer Traders',
      phone: '+910000000503',
      products: ['Tiles', 'Paint', 'Sanitary'],
      rating: 4.5,
      distanceKm: 2.9,
    },
  ],
};
