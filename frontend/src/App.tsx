import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { ConsultorioPage } from './features/consultations/ConsultorioPage';
import { BranchesPage } from './features/norms/BranchesPage';
import { NormsExplorerPage } from './features/norms/NormsExplorerPage';
import { GuideCasesPage } from './features/cases/GuideCasesPage';
import { TransparencyPage } from './features/transparency/TransparencyPage';
import { CuraduriaPage } from './features/admin/CuraduriaPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<ConsultorioPage />} />
            <Route path="/ramas" element={<BranchesPage />} />
            <Route path="/normativa" element={<NormsExplorerPage />} />
            <Route path="/casos-guia" element={<GuideCasesPage />} />
            <Route path="/transparencia" element={<TransparencyPage />} />
            <Route path="/privacidad" element={<TransparencyPage />} />
            <Route path="/curaduria" element={<CuraduriaPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
