import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { legalApi } from '../../services/api';
import type { LegalArticle, LegalBranch, NormHierarchy } from '../../types/legal';

export function NormsExplorerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [branchId, setBranchId] = useState(searchParams.get('branch') || '');
  const [hierarchyId, setHierarchyId] = useState(searchParams.get('hierarchy') || '');
  const [search, setSearch] = useState('');

  const [branches, setBranches] = useState<LegalBranch[]>([]);
  const [hierarchies, setHierarchies] = useState<NormHierarchy[]>([]);
  const [articles, setArticles] = useState<LegalArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<LegalArticle | null>(null);

  useEffect(() => {
    Promise.all([legalApi.getBranches(), legalApi.getHierarchies()]).then(([b, h]) => {
      setBranches(b);
      setHierarchies(h);
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      legalApi
        .getArticles({
          branch_id: branchId || undefined,
          hierarchy_id: hierarchyId || undefined,
          search: search.trim() || undefined,
        })
        .then(setArticles)
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [branchId, hierarchyId, search]);

  const clearFilters = () => {
    setBranchId('');
    setHierarchyId('');
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Explorador Normativo</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Busca artículos y normativa ecuatoriana por rama del derecho, nivel jerárquico o palabra clave.
        </p>
      </header>

      {/* Barra de filtros */}
      <section className="rounded-lg border border-slate-200 bg-surface p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <label htmlFor="norm-search" className="block text-xs font-medium text-slate-700">
              Buscar por tema, artículo o código
            </label>
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="norm-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ej. salario, SRI, patente, arriendo, Art. 326..."
                className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-branch" className="block text-xs font-medium text-slate-700">
              Rama del derecho
            </label>
            <select
              id="filter-branch"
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

          <div>
            <label htmlFor="filter-hierarchy" className="block text-xs font-medium text-slate-700">
              Jerarquía normativa
            </label>
            <select
              id="filter-hierarchy"
              value={hierarchyId}
              onChange={(e) => setHierarchyId(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Todos los niveles</option>
              {hierarchies.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.level_order}. {h.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(branchId || hierarchyId || search) && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-ink-muted">{articles.length} artículo(s) encontrado(s)</span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpiar filtros
            </button>
          </div>
        )}
      </section>

      {/* Tabla desktop / Cards móvil */}
      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-surface p-8 text-center text-sm text-ink-muted">
          Consultando normativa...
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          title="No existen artículos con esos filtros"
          description="Prueba limpiando los filtros o usando palabras cotidianas más amplias."
          actionLabel="Limpiar filtros"
          onAction={clearFilters}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-surface">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Norma y Artículo</th>
                  <th className="px-4 py-3 font-semibold">Rama</th>
                  <th className="px-4 py-3 font-semibold">Jerarquía</th>
                  <th className="px-4 py-3 font-semibold">Explicación ciudadana</th>
                  <th className="px-4 py-3 text-right font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="block text-xs font-semibold text-secondary">
                        {art.norm_short_code} · {art.article_number}
                      </span>
                      <span className="font-medium text-slate-900">{art.title}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{art.branch_name}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      Nivel {art.hierarchy_level}: {art.hierarchy_name}
                    </td>
                    <td className="max-w-md px-4 py-3.5 text-xs text-slate-700">
                      {art.plain_explanation}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(art)}
                        className="rounded border border-slate-300 px-3 py-1 text-xs font-medium text-primary hover:bg-primary-soft"
                      >
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista móvil en tarjetas */}
          <div className="divide-y divide-slate-200 md:hidden">
            {articles.map((art) => (
              <div key={art.id} className="p-4">
                <span className="text-xs font-semibold text-secondary">
                  {art.norm_short_code} · {art.article_number}
                </span>
                <h3 className="mt-1 font-sans text-sm font-semibold text-slate-900">{art.title}</h3>
                <p className="mt-1 text-xs text-slate-600">
                  {art.branch_name} · Nivel {art.hierarchy_level}
                </p>
                <p className="mt-2 text-sm text-slate-700">{art.plain_explanation}</p>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(art)}
                  className="mt-3 text-xs font-semibold text-primary underline"
                >
                  Ver texto legal completo
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de detalle del artículo */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
            <span className="text-xs font-semibold text-secondary">
              {selectedArticle.norm_title} · {selectedArticle.article_number}
            </span>
            <h2 id="article-modal-title" className="mt-1 text-xl font-bold text-slate-900">
              {selectedArticle.title}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {selectedArticle.branch_name} · Nivel {selectedArticle.hierarchy_level} (
              {selectedArticle.hierarchy_name})
            </p>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-md bg-primary-soft p-4">
                <h3 className="font-sans text-xs font-bold uppercase tracking-wide text-primary">
                  Explicación en lenguaje claro
                </h3>
                <p className="mt-1 text-slate-800">{selectedArticle.plain_explanation}</p>
              </div>

              <div>
                <h3 className="font-sans text-xs font-bold uppercase tracking-wide text-slate-600">
                  Texto normativo de referencia
                </h3>
                <p className="mt-1 border-l-2 border-slate-300 pl-3 italic text-slate-700">
                  {selectedArticle.legal_text}
                </p>
              </div>

              <div>
                <h3 className="font-sans text-xs font-bold uppercase tracking-wide text-slate-600">
                  Principios jurídicos aplicables
                </h3>
                <p className="mt-1 text-slate-700">{selectedArticle.principles}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
              >
                Cerrar ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
