import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import { LoginPage } from '../LoginPage';

const signInWithPassword = vi.fn();

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
      signInWithPassword: (...args: unknown[]) => signInWithPassword(...args),
    },
  },
}));

const { SessionProvider } = await import('@/session/SessionProvider');

function renderLogin() {
  return render(
    <SessionProvider>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </SessionProvider>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => signInWithPassword.mockReset());

  it('asks for a valid email before calling Supabase', async () => {
    renderLogin();
    await userEvent.type(screen.getByLabelText('Correo'), 'no-es-correo');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Escribe un correo válido.');
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it('shows a friendly message when the password is wrong', async () => {
    signInWithPassword.mockResolvedValue({ error: new Error('Invalid login credentials') });
    renderLogin();
    await userEvent.type(screen.getByLabelText('Correo'), 'mama@correo.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'secreto123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no coinciden.');
    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'mama@correo.com', password: 'secreto123' });
  });
});
