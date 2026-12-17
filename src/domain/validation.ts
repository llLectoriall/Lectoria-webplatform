const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | undefined {
  return EMAIL_PATTERN.test(email.trim()) ? undefined : 'Escribe un correo válido.';
}

export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return 'Usa al menos 8 caracteres.';
  if (!/\d/.test(password) || !/[A-Za-z]/.test(password)) return 'Combina letras y números.';
  return undefined;
}

export function validateName(name: string): string | undefined {
  const trimmed = name.trim();
  if (trimmed.length < 2) return 'Escribe un nombre.';
  if (trimmed.length > 40) return 'Usa un nombre más corto.';
  return undefined;
}

export function validatePin(pin: string): string | undefined {
  return /^\d{4}$/.test(pin) ? undefined : 'El PIN tiene 4 números.';
}
