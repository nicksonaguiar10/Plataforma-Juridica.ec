import { useEffect, useState } from 'react';
import { BookOpenCheck } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { TransparencyNotice } from '../../components/ui/TransparencyNotice';
import { legalApi } from '../../services/api';
import type { GuideCase, LegalBranch } from '../../types/legal';

export function GuideCasesPage() {
  const [cases, setCases] = useState<GuideCase[]>([]);
  const [branches, setBranches] = useState<LegalBranch[]>([]);
  const [branchId, setBranchId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    legalApi.getBranches().then(setBranches);
  }, []);

  useEffect(() => {
    setLoading(true);
    legalApi
      .getGuideCases(branchId || undefined)
      .then(setCases)
      .finally(() => setLoading(false));
  }, [branchId]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Casos Guía Prácticos</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ejemplos reales de dudas ciudadanas en Ecuador analizados paso a paso con su fundamento legal.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <label htmlFor="case-branch" className="block text-xs font-medium text-slate-700">
            Filtrar por rama
          </label>
          <select
            id="case-branch"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Todas las ramas</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <TransparencyNotice compact />

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-surface p-8 text-center text-sm text-ink-muted">
          Cargando casos guía...
        </div>
      ) : cases.length === 0 ? (
        <EmptyState
          title="No hay casos guía en esta rama todavía"
          description="Puedes explorar todas las ramas o realizar una consulta directa en el Consultorio."
          actionLabel="Ver todos los casos"
          onAction={() => setBranchId('')}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {cases.map((c, idx) => (
            <article
              key={c.id}
              style={{ animationDelay: `${idx * 50}ms` }}
              className="animate-fade-up card-interactive flex flex-col justify-between rounded-xl border border-indigo-100 bg-surface p-5 hover:border-orange-300"
            >
              <div>
                <span className="inline-block rounded bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {c.branch_name}
                </span>
                <h2 className="mt-2.5 text-lg font-bold text-slate-900">{c.title}</h2>
                <p className="mt-2 rounded bg-slate-50 p-3 text-xs italic text-slate-700">
                  “{c.citizen_question}”
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-800">{c.plain_answer}</p>

                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                    Fundamento normativo
                  </p>
                  <p className="mt-0.5 text-xs text-slate-700">{c.legal_basis}</p>
                </div>

                <div className="mt-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                    <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    Pasos sugeridos
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                    {c.recommended_steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
