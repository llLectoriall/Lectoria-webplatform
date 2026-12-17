import { validateEmail, validateName, validatePassword, validatePin } from '../validation';

describe('validation', () => {
  it('checks emails', () => {
    expect(validateEmail('ana@correo.com')).toBeUndefined();
    expect(validateEmail('ana@correo')).toBeDefined();
  });

  it('asks for letters and numbers in passwords', () => {
    expect(validatePassword('corta1')).toBeDefined();
    expect(validatePassword('solamenteletras')).toBeDefined();
    expect(validatePassword('lectoria2026')).toBeUndefined();
  });

  it('checks names and PINs', () => {
    expect(validateName(' ')).toBeDefined();
    expect(validateName('Mateo')).toBeUndefined();
    expect(validatePin('12a4')).toBeDefined();
    expect(validatePin('1234')).toBeUndefined();
  });
});
