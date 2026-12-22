import type { DayStatus, Worker, WorkerAvailabilityDay } from './types';

/** Next 7 days starting today, with the given statuses. */
function week(statuses: DayStatus[]): WorkerAvailabilityDay[] {
  const today = new Date();
  return statuses.map((status, offset) => {
    const day = new Date(today);
    day.setDate(today.getDate() + offset);
    return { date: day.toISOString().slice(0, 10), status };
  });
}

/**
 * Sample workers matching the design. Names are placeholders, not real people,
 * and the phone numbers are dummies that reach nobody.
 * Replace with Supabase queries once the workers table exists.
 */
export const SAMPLE_WORKERS: readonly Worker[] = [
  {
    id: 'w-1',
    name: 'Ramesh Kumawat',
    skills: ['Mason', 'Tile Mason', 'Shuttering Carpenter', 'Plaster'],
    area: 'Jhotwara, Jaipur',
    distanceKm: 2.1,
    rating: 4.8,
    reviewCount: 126,
    experienceYears: 12,
    dailyRate: 900,
    workRadiusKm: 15,
    phone: '+910000000001',
    verified: true,
    topRated: true,
    availableToday: true,
    pastWork: ['Boundary wall', 'Floor tiles', 'Stair plaster'],
    availability: week(['free', 'busy', 'free', 'free', 'free', 'off', 'free']),
    reviews: [
      {
        id: 'r-1',
        authorName: 'Anil Sharma',
        area: 'Mansarovar',
        dateLabel: 'Dec 2026',
        rating: 5,
        text: 'Built our 120 ft boundary wall in 6 days. Neat work, came on time every day.',
      },
      {
        id: 'r-2',
        authorName: 'Pooja Jain',
        area: 'Vaishali Nagar',
        dateLabel: 'Dec 2026',
        rating: 4.5,
        text: 'बाथरूम की टाइल्स बहुत अच्छी लगाईं। काम साफ़ और समय पर।',
      },
    ],
  },
  {
    id: 'w-4',
    name: 'Bhanwar Lal Jat',
    skills: ['Mason', 'Plaster'],
    area: 'Sanganer, Jaipur',
    distanceKm: 3.0,
    rating: 4.6,
    reviewCount: 58,
    experienceYears: 9,
    dailyRate: 800,
    workRadiusKm: 10,
    phone: '+910000000002',
    verified: true,
    topRated: false,
    availableToday: true,
    pastWork: ['House plaster', 'Brick work'],
    availability: week(['free', 'free', 'busy', 'busy', 'free', 'off', 'free']),
    reviews: [],
  },
  {
    id: 'w-5',
    name: 'Hemraj Prajapat',
    skills: ['Mason', 'Brick work', 'POP'],
    area: 'Malviya Nagar, Jaipur',
    distanceKm: 4.7,
    rating: 4.5,
    reviewCount: 41,
    experienceYears: 7,
    dailyRate: 750,
    workRadiusKm: 12,
    phone: '+910000000003',
    verified: true,
    topRated: false,
    availableToday: false,
    pastWork: ['POP ceiling'],
    availability: week(['busy', 'busy', 'free', 'free', 'free', 'off', 'free']),
    reviews: [],
  },
  {
    id: 'w-2',
    name: 'Suresh Meena',
    skills: ['Plumber'],
    area: 'Mansarovar, Jaipur',
    distanceKm: 3.4,
    rating: 4.6,
    reviewCount: 73,
    experienceYears: 8,
    dailyRate: 750,
    workRadiusKm: 20,
    phone: '+910000000004',
    verified: true,
    topRated: false,
    availableToday: true,
    pastWork: ['Bathroom fitting'],
    availability: week(['free', 'free', 'free', 'busy', 'free', 'off', 'free']),
    reviews: [],
  },
  {
    id: 'w-3',
    name: 'Kailash Saini',
    skills: ['Electrician'],
    area: 'Sanganer, Jaipur',
    distanceKm: 12.5,
    rating: 4.7,
    reviewCount: 64,
    experienceYears: 10,
    dailyRate: 800,
    workRadiusKm: 25,
    phone: '+910000000005',
    verified: false,
    topRated: false,
    availableToday: true,
    pastWork: ['House wiring'],
    availability: week(['free', 'busy', 'free', 'free', 'busy', 'off', 'free']),
    reviews: [],
  },
];
