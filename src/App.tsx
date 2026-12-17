import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { isSupabaseConfigured } from '@/config/env';
import { FamilyProvider } from '@/family/FamilyProvider';
import { AppLayout } from '@/layout/AppLayout';
import { AccountPage } from '@/pages/AccountPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { LoginPage } from '@/pages/LoginPage';
import { MissionsPage } from '@/pages/MissionsPage';
import { NewMissionPage } from '@/pages/NewMissionPage';
import { NewPasswordPage } from '@/pages/NewPasswordPage';
import { NewReaderPage } from '@/pages/NewReaderPage';
import { PlanPage } from '@/pages/PlanPage';
import { ReaderPage } from '@/pages/ReaderPage';
import { ReaderSettingsPage } from '@/pages/ReaderSettingsPage';
import { ReadersPage } from '@/pages/ReadersPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SessionProvider, useSession } from '@/session/SessionProvider';
import { EmptyState, Loading } from '@/ui/States';

function AppRoutes() {
  const { session, loading, recovering } = useSession();
  if (loading) return <Loading />;

  if (recovering) {
    return (
      <Routes>
        <Route path="*" element={<NewPasswordPage />} />
      </Routes>
    );
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/ingresar" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/recuperar" element={<ForgotPasswordPage />} />
        <Route path="/nueva-contrasena" element={<NewPasswordPage />} />
        <Route path="*" element={<Navigate to="/ingresar" replace />} />
      </Routes>
    );
  }

  return (
    <FamilyProvider key={session.user.id}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="hijos" element={<ReadersPage />} />
          <Route path="hijos/nuevo" element={<NewReaderPage />} />
          <Route path="hijos/:id" element={<ReaderPage />} />
          <Route path="hijos/:id/ajustes" element={<ReaderSettingsPage />} />
          <Route path="misiones" element={<MissionsPage />} />
          <Route path="misiones/nueva" element={<NewMissionPage />} />
          <Route path="plan" element={<PlanPage />} />
          <Route path="cuenta" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FamilyProvider>
  );
}

export default function App() {
  if (!isSupabaseConfigured) {
    return (
      <EmptyState title="Falta conectar Supabase">
        Agrega VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en las variables de entorno y vuelve a publicar.
      </EmptyState>
    );
  }
  return (
    <SessionProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SessionProvider>
  );
}
