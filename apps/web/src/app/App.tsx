import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/app/AuthProvider';
import { AppLayout } from '@/components/layout/AppLayout';
import { canAccess } from '@/lib/access';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ProgramasPage } from '@/features/programas/ProgramasPage';
import { ProgramaDetallePage } from '@/features/programas/ProgramaDetallePage';
import { BuscadorPage } from '@/features/buscador/BuscadorPage';
import { NecesidadesPage } from '@/features/necesidades/NecesidadesPage';
import { ReportesPage } from '@/features/reportes/ReportesPage';
import { ExpedientesPage } from '@/features/expedientes/ExpedientesPage';
import { ExpedienteDetallePage } from '@/features/expedientes/ExpedienteDetallePage';
import { SeguimientoPage } from '@/features/seguimiento/SeguimientoPage';
import { MapaPage } from '@/features/mapa/MapaPage';
import { AsistentePage } from '@/features/asistente/AsistentePage';
import { AdministracionPage } from '@/features/administracion/AdministracionPage';
import { LoginPage } from '@/routes/LoginPage';

function ProtectedRoute({ children, path }: { children: React.ReactNode; path: string }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground" role="status">
        Cargando...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!canAccess(user.role, path)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground" role="status">
        Cargando SIGEREM...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={user ? <AppLayout /> : <Navigate to="/login" replace />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute path="/dashboard">
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="programas"
          element={
            <ProtectedRoute path="/programas">
              <ProgramasPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="programas/:id"
          element={
            <ProtectedRoute path="/programas">
              <ProgramaDetallePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="buscador"
          element={
            <ProtectedRoute path="/buscador">
              <BuscadorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="necesidades"
          element={
            <ProtectedRoute path="/necesidades">
              <NecesidadesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="reportes"
          element={
            <ProtectedRoute path="/reportes">
              <ReportesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="expedientes"
          element={
            <ProtectedRoute path="/expedientes">
              <ExpedientesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="expedientes/:id"
          element={
            <ProtectedRoute path="/expedientes">
              <ExpedienteDetallePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="seguimiento"
          element={
            <ProtectedRoute path="/seguimiento">
              <SeguimientoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="mapa"
          element={
            <ProtectedRoute path="/mapa">
              <MapaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="asistente"
          element={
            <ProtectedRoute path="/asistente">
              <AsistentePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="administracion"
          element={
            <ProtectedRoute path="/administracion">
              <AdministracionPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
