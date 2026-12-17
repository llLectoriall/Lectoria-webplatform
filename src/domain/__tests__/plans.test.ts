import { canAddReader, formatPrice, planInfo } from '../plans';

describe('plans', () => {
  it('limits readers per plan', () => {
    expect(canAddReader('explorador', 0)).toBe(true);
    expect(canAddReader('explorador', 1)).toBe(false);
    expect(canAddReader('familiar', 1)).toBe(false);
    expect(canAddReader('familiar_plus', 3)).toBe(true);
    expect(canAddReader('familiar_plus', 4)).toBe(false);
  });

  it('formats prices in soles', () => {
    expect(formatPrice(0)).toBe('Gratis');
    expect(formatPrice(9.9)).toBe('S/ 9.90');
    expect(planInfo('familiar_plus').name).toBe('Familiar Plus');
  });
});
