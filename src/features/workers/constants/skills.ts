export const SKILL_GROUPS = {
  labour: [
    'mason',
    'helper',
    'carpenter',
    'shutteringCarpenter',
    'barBender',
    'plumber',
    'electrician',
    'painter',
    'tileMason',
    'welder',
  ],
  machines: ['jcb', 'crane', 'transitMixer', 'tractorTrolley', 'waterTanker'],
  contractors: ['civil', 'houseBuilding', 'road', 'interior', 'waterproofing'],
  professionals: ['architect', 'siteEngineer', 'supervisor', 'surveyor'],
} as const;

export type SkillGroup = keyof typeof SKILL_GROUPS;
export type SkillId = (typeof SKILL_GROUPS)[SkillGroup][number];

export const SKILL_IDS = Object.values(SKILL_GROUPS).flat() as SkillId[];

/** Most skills a worker can list, as in the design ("2/5 selected"). */
export const MAX_SKILLS = 5;

/** Choices for "I can travel up to". */
export const WORK_RADIUS_OPTIONS_KM = [5, 10, 15, 25, 50] as const;
export type WorkRadiusKm = (typeof WORK_RADIUS_OPTIONS_KM)[number];
