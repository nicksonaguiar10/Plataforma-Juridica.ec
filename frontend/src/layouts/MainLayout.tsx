import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BookMarked, Menu, Scale, ShieldCheck, X } from 'lucide-react';
import { LawyerFoxChatbot } from '../components/ui/LawyerFoxChatbot';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Consultorio' },
  { to: '/ramas', label: 'Ramas y Jerarquía' },
  { to: '/normativa', label: 'Explorador Normativo' },
  { to: '/casos-guia', label: 'Casos Guía' },
  { to: '/transparencia', label: 'Transparencia' },
];

export function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background text-ink">
      {/* Barra superior institucional vibrante */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-800 to-teal-700 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-xs">
          <span>República del Ecuador · Acceso ciudadano libre y gratuito</span>
          <span className="hidden sm:inline">Dominio público informativo · Sin cobros ocultos</span>
        </div>
      </div>

      {/* Header principal */}
      <header className="sticky top-0 z-30 border-b border-indigo-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5 text-primary">
            <Scale className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <span className="block font-serif text-lg font-bold leading-tight">
                LexLibre Ecuador
              </span>
              <span className="block text-[11px] font-medium text-ink-muted">
                Orientación Jurídica y Normativa Pública
              </span>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/curaduria"
              className={({ isActive }) =>
                `ml-2 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {user ? 'Curaduría' : 'Acceso Curador'}
            </NavLink>
          </nav>

          {/* Botón móvil */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center rounded-md border border-slate-300 p-2 text-slate-700 md:hidden"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Drawer móvil */}
        {mobileOpen && (
          <nav
            aria-label="Navegación móvil"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-primary-soft text-primary' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/curaduria"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-800"
              >
                {user ? 'Panel de Curaduría' : 'Acceso Curador'}
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      {/* Contenido principal */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Footer institucional */}
      <footer className="border-t border-slate-200 bg-surface py-6 text-sm text-ink-muted">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>
              <strong>LexLibre Ecuador</strong> — Orientación jurídica gratuita y difusión de
              normativa pública ecuatoriana.
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link to="/privacidad" className="underline hover:text-primary">
              Privacidad y LOPDP
            </Link>
            <Link to="/transparencia" className="underline hover:text-primary">
              Transparencia
            </Link>
            <Link to="/ramas" className="underline hover:text-primary">
              15 Ramas del Derecho
            </Link>
            <Link to="/casos-guia" className="underline hover:text-primary">
              Casos Guía
            </Link>
          </div>
        </div>
      </footer>

      <LawyerFoxChatbot />
    </div>
  );
}
