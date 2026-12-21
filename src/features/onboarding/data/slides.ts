import {
  ClipboardList,
  ConciergeBell,
  Package,
  Paperclip,
  Truck,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';

export type OnboardingSlideKey = 'workers' | 'machines' | 'sites';

export interface OnboardingSlide {
  key: OnboardingSlideKey;
  /** Big gold tile in the illustration. */
  primaryIcon: LucideIcon;
  /** Smaller green tile that overlaps it. */
  secondaryIcon: LucideIcon;
}

export const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  { key: 'workers', primaryIcon: ConciergeBell, secondaryIcon: UserRound },
  { key: 'machines', primaryIcon: Truck, secondaryIcon: Package },
  { key: 'sites', primaryIcon: ClipboardList, secondaryIcon: Paperclip },
];
