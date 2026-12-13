import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Scale } from 'lucide-react';
import { HierarchyPyramidIllustration } from '../../components/ui/LegalIllustrations';
import { legalApi } from '../../services/api';
import type { LegalBranch, NormHierarchy } from '../../types/legal';

export function BranchesPage() {
  const [branches, setBranches] = useState<LegalBranch[]>([]);
  const [hierarchies, setHierarchies] = useState<NormHierarchy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([legalApi.getBranches(), legalApi.getHierarchies()])
      .then(([b, h]) => {
        setBranches(b);
        setHierarchies(h);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-surface p-8 text-center text-sm text-ink-muted">
        Cargando ramas del derecho y jerarquía normativa...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Sistema Jurídico Ecuatoriano: Ramas y Jerarquía
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-muted sm:text-base">
          Explora las 15 ramas del derecho contempladas en la plataforma y la pirámide jerárquica
          del ordenamiento jurídico del Ecuador (Art. 425 de la Constitución).
        </p>
      </header>

      {/* Jerarquía Normativa */}
      <section className="animate-fade-up rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/40 to-orange-50/40 p-6 shadow-md">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-secondary" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900">
                Orden Jerárquico de las Normas en Ecuador
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Haz clic en cualquier nivel para explorar las normas y artículos de esa jerarquía.
            </p>
          </div>
          <div className="animate-drift hidden sm:block">
            <HierarchyPyramidIllustration />
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hierarchies.map((h, idx) => (
            <Link
              key={h.id}
              to={`/normativa?hierarchy=${encodeURIComponent(h.id)}`}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="animate-fade-up card-interactive group rounded-xl border border-indigo-100 bg-white p-4 hover:border-indigo-300"
            >
              <span className="text-xs font-bold uppercase tracking-wide text-secondary">
                Nivel {h.level_order}
              </span>
              <h3 className="mt-1 font-sans text-sm font-semibold text-slate-900 group-hover:text-primary">
                {h.name}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{h.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 15 Ramas del Derecho */}
      <section>
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-900">Ramas del Derecho Incluidas</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch, idx) => (
            <div
              key={branch.id}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="animate-fade-up card-interactive flex flex-col justify-between rounded-xl border border-slate-200 bg-surface p-5 hover:border-teal-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold text-slate-900">
                    {branch.name}
                  </h3>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {branch.articles_count} art.
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{branch.description}</p>
              </div>
              <Link
                to={`/normativa?branch=${encodeURIComponent(branch.id)}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Explorar artículos de esta rama <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
