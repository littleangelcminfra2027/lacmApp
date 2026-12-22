import { fetchMyProfile, resetDemoProfiles, updateMyProfile } from '../api/profileApi';
import { profileSchema } from '../schemas/profileSchema';

describe('profileSchema', () => {
  it('trims the fields and allows an empty email', () => {
    expect(
      profileSchema.parse({ name: ' Anil Sharma ', area: 'Mansarovar', email: '' }),
    ).toEqual({ name: 'Anil Sharma', area: 'Mansarovar', email: '' });
  });

  it('rejects a bad email and a one-letter name', () => {
    expect(
      profileSchema.safeParse({ name: 'Anil', area: 'Jaipur', email: 'anil@' }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ name: 'A', area: 'Jaipur', email: '' }).success,
    ).toBe(false);
  });
});

describe('profileApi (demo)', () => {
  beforeEach(() => resetDemoProfiles());

  it('starts empty and keeps what was saved, per user', async () => {
    expect(await fetchMyProfile('u1')).toEqual({ name: '', area: '', email: '' });
    await updateMyProfile('u1', { name: 'Anil', area: 'Jaipur', email: '' });
    expect(await fetchMyProfile('u1')).toMatchObject({ name: 'Anil' });
    expect(await fetchMyProfile('u2')).toMatchObject({ name: '' });
  });
});
