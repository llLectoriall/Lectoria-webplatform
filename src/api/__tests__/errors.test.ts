import { friendlyError, unwrap } from '../errors';

describe('friendlyError', () => {
  it('translates common auth errors', () => {
    expect(friendlyError(new Error('Invalid login credentials'))).toBe('El correo o la contraseña no coinciden.');
    expect(friendlyError({ message: 'Email not confirmed' })).toMatch(/Confirma tu correo/);
  });

  it('keeps the plan limit message from the database', () => {
    const message = 'Tu plan permite hasta 1 lector(es). Mejora tu plan para agregar más.';
    expect(friendlyError({ message })).toBe(message);
  });

  it('falls back to a generic message', () => {
    expect(friendlyError(undefined)).toBe('Algo salió mal. Inténtalo de nuevo.');
  });
});

describe('unwrap', () => {
  it('returns data or throws the error', () => {
    expect(unwrap({ data: 3, error: null })).toBe(3);
    expect(() => unwrap({ data: null, error: new Error('x') })).toThrow('x');
  });
});
