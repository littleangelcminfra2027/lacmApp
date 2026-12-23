import {
  fetchNotifications,
  markRead,
  resetDemoNotifications,
} from '../api/notificationsApi';

const unreadIds = async () =>
  (await fetchNotifications('user-1'))
    .filter(item => item.readAt === null)
    .map(item => item.id);

describe('notifications demo API', () => {
  beforeEach(resetDemoNotifications);

  it('marks one notification as read', async () => {
    expect(await unreadIds()).toEqual(['nt-1', 'nt-2', 'nt-3', 'nt-6']);
    await markRead('user-1', ['nt-2']);
    expect(await unreadIds()).toEqual(['nt-1', 'nt-3', 'nt-6']);
  });

  it('marks everything as read', async () => {
    await markRead('user-1');
    expect(await unreadIds()).toEqual([]);
  });
});
