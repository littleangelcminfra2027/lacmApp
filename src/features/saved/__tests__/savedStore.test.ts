import type { SavedSupplier } from '../api/types';
import { useSavedStore } from '../store/savedStore';

const shop: SavedSupplier = {
  id: 's-1',
  name: 'Shree Balaji Building Material',
  products: ['Cement'],
  distanceKm: 1.8,
  rating: 4.7,
  phone: '+910000000501',
};

describe('saved store', () => {
  beforeEach(() => useSavedStore.setState({ byUser: {} }));

  it('saves and unsaves with the same tap, per account', () => {
    const { toggle } = useSavedStore.getState();
    toggle('user-1', 'suppliers', shop);
    expect(useSavedStore.getState().byUser['user-1']?.suppliers).toEqual([shop]);
    expect(useSavedStore.getState().byUser['user-2']).toBeUndefined();

    toggle('user-1', 'suppliers', shop);
    expect(useSavedStore.getState().byUser['user-1']?.suppliers).toEqual([]);
  });
});
