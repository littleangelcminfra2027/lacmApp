import { matchesWords } from '../matchesWords';

describe('matchesWords', () => {
  it('finds words in any order and any case', () => {
    expect(matchesWords('jcb', ['JCB 3DX Super backhoe loader'])).toBe(true);
    expect(matchesWords('gurjar JCB', ['JCB 3DX', 'Prakash Gurjar'])).toBe(true);
  });

  it('needs every word', () => {
    expect(matchesWords('jcb crane', ['JCB 3DX'])).toBe(false);
  });

  it('matches nothing until something is typed', () => {
    expect(matchesWords('', ['JCB 3DX'])).toBe(false);
    expect(matchesWords('   ', ['JCB 3DX'])).toBe(false);
  });
});
