import { SAMPLE_MACHINES } from '../api/sampleMachines';
import { bookingEstimate, headlineRate } from '../utils/estimate';

const [jcb, mixer] = SAMPLE_MACHINES;

describe('rental estimate', () => {
  it('adds transport to hours times the rate', () => {
    if (!jcb) {
      throw new Error('Expected the sample JCB');
    }
    expect(bookingEstimate(jcb, 'hour', 6)).toEqual({
      rate: 1100,
      hire: 6600,
      transport: 500,
      total: 7100,
    });
  });

  it('gives nothing for a rate the owner does not offer', () => {
    if (!jcb) {
      throw new Error('Expected the sample JCB');
    }
    expect(bookingEstimate(jcb, 'trip', 2)).toBeNull();
  });

  it('leads with the first rate a machine is offered at', () => {
    if (!jcb || !mixer) {
      throw new Error('Expected sample machines');
    }
    expect(headlineRate(jcb)).toEqual({ unit: 'hour', rate: 1100 });
    expect(headlineRate(mixer)).toEqual({ unit: 'trip', rate: 4500 });
  });
});
