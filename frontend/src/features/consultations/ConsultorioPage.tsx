import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Loader2, Search, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { ConsultorioHeroIllustration } from '../../components/ui/LegalIllustrations';
import { TransparencyNotice } from '../../components/ui/TransparencyNotice';
import { ApiError, legalApi } from '../../services/api';
import type { ConsultationAnalysis, LegalBranch } from '../../types/legal';

const QUICK_EXAMPLES = [
  '¿Puede mi empleador bajarme el sueldo a la mitad porque bajaron las ventas?',
  'El dueño del departamento quiere sacarme en 48 horas aunque mi contrato sigue vigente',
  'Me llegó una multa tributaria del SRI con la que no estoy de acuerdo',
  'El municipio me clausuró el local sin notificación previa ni orden de patente',
  'Quiero constituir una empresa SAS de un solo socio para facturar formalmente',
];

export function ConsultorioPage() {
  const [question, setQuestion] = useState('');
  const [branchHint, setBranchHint] = useState('');
  const [branches, setBranches] = useState<LegalBranch[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ConsultationAnalysis | null>(null);

  useEffect(() => {
    legalApi
      .getBranches()
      .then(setBranches)
      .catch(() => {
        // Silencioso: el filtro opcional puede permanecer vacío si el backend aún inicia
      });
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 8) {
      setErrorMsg('Describe tu consulta con al menos 8 caracteres para poder orientarte.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      const analysis = await legalApi.analyzeConsultation(trimmed, branchHint || undefined);
      setResult(analysis);
      toast.success('Orientación jurídica generada.');
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'No pudimos conectar con el servicio de análisis. Verifica que el backend esté activo.';
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="animate-fade-up rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/50 to-orange-50/40 p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-teal-50 to-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              Consulta Ciudadana Gratuita · Ecuador
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              Describe tu duda jurídica en lenguaje cotidiano
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
              Identificamos la rama del derecho involucrada, la jerarquía normativa aplicable (desde la
              Constitución hasta ordenanzas locales) y los artículos pertinentes en palabras claras.
            </p>
          </div>
          <div className="animate-drift hidden shrink-0 md:block">
            <ConsultorioHeroIllustration />
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="citizen-question" className="block text-sm font-medium text-slate-800">
              ¿Qué situación o consulta deseas analizar?
            </label>
            <textarea
              id="citizen-question"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ejemplo: Mi empleador quiere reducirme el sueldo sin mi consentimiento..."
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary"
              aria-describedby="question-help"
            />
            <p id="question-help" className="mt-1 text-xs text-ink-muted">
              Por tu privacidad (LOPDP), evita ingresar nombres completos, cédulas o números de cuenta.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="branch-hint" className="block text-xs font-medium text-slate-700">
                Rama del derecho (opcional)
              </label>
              <select
                id="branch-hint"
                value={branchHint}
                onChange={(e) => setBranchHint(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="">Detectar automáticamente (recomendado)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Analizando normativa...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Consultar orientación jurídica
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}
        </form>

        {/* Ejemplos rápidos */}
        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Ejemplos frecuentes para probar:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuestion(ex);
                  setErrorMsg(null);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft hover:text-primary hover:shadow-sm"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      <TransparencyNotice />

      {/* Resultado del análisis */}
      {result && (
        <section aria-live="polite" className="animate-fade-up space-y-5">
          <div className="rounded-lg border border-slate-200 bg-surface p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-white">
                Rama principal: {result.primary_branch}
              </span>
              {result.secondary_branches.map((sb) => (
                <span
                  key={sb}
                  className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  Cruce conexo: {sb}
                </span>
              ))}
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Orientación en lenguaje claro
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-800 sm:text-base">
              {result.plain_summary}
            </p>

            {result.applicable_hierarchies.length > 0 && (
              <div className="mt-4 rounded-md bg-secondary-soft p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                  Jerarquía normativa aplicable (Art. 425 CRE)
                </p>
                <ul className="mt-1.5 list-inside list-disc text-sm text-slate-800">
                  {result.applicable_hierarchies.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Argumentos y Artículos citados */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-surface p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
                Artículos y fundamento legal citado
              </h3>
              <div className="mt-4 space-y-4">
                {result.cited_articles.map((art) => (
                  <article key={art.id} className="card-interactive rounded-xl border border-indigo-100 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary">
                        {art.norm_short_code} · {art.article_number}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        Nivel {art.hierarchy_level}
                      </span>
                    </div>
                    <h4 className="mt-1 font-sans text-sm font-semibold text-slate-900">
                      {art.title}
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-700">{art.plain_explanation}</p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs font-medium text-primary hover:underline">
                        Ver texto normativo de referencia
                      </summary>
                      <p className="mt-1.5 border-l-2 border-slate-300 pl-3 text-xs italic text-slate-600">
                        {art.legal_text}
                      </p>
                    </details>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-lg border border-slate-200 bg-surface p-5">
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  Pasos prácticos sugeridos
                </h3>
                <ol className="mt-3 space-y-2.5 text-sm text-slate-800">
                  {result.recommended_actions.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {result.related_cases.length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-surface p-5">
                  <h3 className="text-lg font-bold text-slate-900">Casos guía relacionados</h3>
                  <div className="mt-3 space-y-3">
                    {result.related_cases.map((c) => (
                      <div key={c.id} className="rounded-md bg-slate-50 p-3.5">
                        <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                        <p className="mt-1 text-xs text-slate-600">{c.plain_answer}</p>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/casos-guia"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Ver todos los casos guía <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          <TransparencyNotice compact />
        </section>
      )}
    </div>
  );
}
