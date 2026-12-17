/** Convierte los errores de Supabase en mensajes que un padre entiende. */
export function friendlyError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error && 'message' in error
        ? String((error as { message: unknown }).message)
        : '';
  if (/invalid login credentials/i.test(message)) return 'El correo o la contraseña no coinciden.';
  if (/email not confirmed/i.test(message)) return 'Confirma tu correo con el enlace que te enviamos y vuelve a intentarlo.';
  if (/already registered|already exists/i.test(message)) return 'Ya existe una cuenta con ese correo.';
  if (/Tu plan permite/i.test(message)) return message;
  if (/rate limit/i.test(message)) return 'Hiciste muchos intentos seguidos. Espera un minuto y vuelve a probar.';
  if (/network|fetch/i.test(message)) return 'No hay conexión. Revisa tu internet.';
  return message || 'Algo salió mal. Inténtalo de nuevo.';
}

export function unwrap<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}
