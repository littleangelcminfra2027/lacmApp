export const MACHINE_TYPES = [
  'jcb',
  'excavator',
  'crane',
  'transitMixer',
  'tractorTrolley',
  'tipperDumper',
  'waterTanker',
  'roadRoller',
  'concretePump',
] as const;

export type MachineType = (typeof MACHINE_TYPES)[number];

/** Choices for "Machine can go up to". */
export const SERVICE_RADIUS_OPTIONS_KM = [10, 25, 50, 100] as const;
