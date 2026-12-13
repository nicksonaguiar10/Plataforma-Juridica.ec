import React, { useEffect, useState } from 'react';
import { LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { ApiError, legalApi } from '../../services/api';
import type { AuditLog, LegalArticle, LegalBranch, LegalNorm } from '../../types/legal';

export function CuraduriaPage() {
  const { user, loading: authLoading, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [articles, setArticles] = useState<LegalArticle[]>([]);
  const [branches, setBranches] = useState<LegalBranch[]>([]);
  const [norms, setNorms] = useState<LegalNorm[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<LegalArticle | null>(null);
  const [archiving, setArchiving] = useState(false);

  const [form, setForm] = useState({
    norm_id: '',
    branch_id: '',
    article_number: '',
    title: '',
    legal_text: '',
    plain_explanation: '',
    keywords: '',
    principles: '',
  });

  const loadData = async () => {
    const [arts, brs, nms] = await Promise.all([
      legalApi.getArticles(),
      legalApi.getBranches(),
      legalApi.getNorms(),
    ]);
    setArticles(arts);
    setBranches(brs);
    setNorms(nms);
    if (user?.role === 'admin') {
      legalApi.getAuditLogs().then(setAuditLogs).catch(() => {});
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      await login(email, password);
      toast.success('Sesión iniciada en el panel de curaduría.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await legalApi.createArticle(form);
      toast.success('Artículo registrado y publicado correctamente.');
      setShowCreate(false);
      setForm({
        norm_id: '',
        branch_id: '',
        article_number: '',
        title: '',
        legal_text: '',
        plain_explanation: '',
        keywords: '',
        principles: '',
      });
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Revisa los campos del formulario.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await legalApi.archiveArticle(archiveTarget.id);
      toast.success(`Artículo ${archiveTarget.article_number} archivado.`);
      setArchiveTarget(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo archivar el artículo.');
    } finally {
      setArchiving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-surface p-8 text-center text-sm text-ink-muted">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-2 text-primary">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <h1 className="text-xl font-bold text-slate-900">Acceso a Curaduría Normativa</h1>
        </div>
        <p className="mt-1.5 text-sm text-ink-muted">
          Área restringida para docentes y curadores jurídicos autorizados.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
              Correo institucional
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="curador@lexlibre.ec"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loginLoading}
            className="w-full rounded-md bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {loginLoading ? 'Verificando...' : 'Ingresar al panel'}
          </button>
        </form>

        <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Credenciales DEMO para pruebas locales:</p>
          <p className="mt-1">Curador: curador@lexlibre.ec / DemoCurador2026!</p>
          <p>Admin: admin@lexlibre.ec / DemoAdmin2026!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel de Curaduría Normativa</h1>
          <p className="text-sm text-ink-muted">
            Sesión activa: <strong>{user.full_name}</strong> ({user.role})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            {showCreate ? 'Ocultar formulario' : 'Registrar artículo'}
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      </header>

      {showCreate && (
        <form
          onSubmit={handleCreateArticle}
          className="space-y-4 rounded-lg border border-slate-200 bg-surface p-6"
        >
          <h2 className="text-lg font-bold text-slate-900">Nuevo artículo normativo</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="art-norm" className="block text-xs font-medium text-slate-700">
                Cuerpo normativo *
              </label>
              <select
                id="art-norm"
                required
                value={form.norm_id}
                onChange={(e) => setForm({ ...form, norm_id: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Selecciona una norma</option>
                {norms.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.short_code} — {n.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="art-branch" className="block text-xs font-medium text-slate-700">
                Rama del derecho *
              </label>
              <select
                id="art-branch"
                required
                value={form.branch_id}
                onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Selecciona una rama</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="art-num" className="block text-xs font-medium text-slate-700">
                Número de artículo *
              </label>
              <input
                id="art-num"
                required
                value={form.article_number}
                onChange={(e) => setForm({ ...form, article_number: e.target.value })}
                placeholder="Ej. Art. 52"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="art-title" className="block text-xs font-medium text-slate-700">
                Título breve *
              </label>
              <input
                id="art-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ej. Derecho a bienes y servicios de óptima calidad"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="art-legal" className="block text-xs font-medium text-slate-700">
              Texto normativo de referencia *
            </label>
            <textarea
              id="art-legal"
              required
              rows={3}
              value={form.legal_text}
              onChange={(e) => setForm({ ...form, legal_text: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="art-plain" className="block text-xs font-medium text-slate-700">
              Explicación en lenguaje ciudadano *
            </label>
            <textarea
              id="art-plain"
              required
              rows={2}
              value={form.plain_explanation}
              onChange={(e) => setForm({ ...form, plain_explanation: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="art-kw" className="block text-xs font-medium text-slate-700">
                Palabras clave cotidianas (separadas por coma) *
              </label>
              <input
                id="art-kw"
                required
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                placeholder="consumidor, garantia, reclamo, factura"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="art-prin" className="block text-xs font-medium text-slate-700">
                Principios jurídicos *
              </label>
              <input
                id="art-prin"
                required
                value={form.principles}
                onChange={(e) => setForm({ ...form, principles: e.target.value })}
                placeholder="Pro consumidor, buena fe"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Guardar artículo'}
            </button>
          </div>
        </form>
      )}

      {/* Listado administrativo */}
      <section className="rounded-lg border border-slate-200 bg-surface p-5">
        <h2 className="text-lg font-bold text-slate-900">
          Artículos activos en la base ({articles.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-200">
          {articles.map((art) => (
            <div key={art.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <span className="text-xs font-semibold text-secondary">
                  {art.norm_short_code} · {art.article_number}
                </span>
                <p className="font-medium text-slate-900">{art.title}</p>
                <p className="text-xs text-ink-muted">{art.branch_name}</p>
              </div>
              <button
                type="button"
                onClick={() => setArchiveTarget(art)}
                title={`Archivar ${art.article_number}`}
                className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Archivar
              </button>
            </div>
          ))}
        </div>
      </section>

      {user.role === 'admin' && auditLogs.length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-surface p-5">
          <h2 className="text-lg font-bold text-slate-900">Bitácora de auditoría reciente</h2>
          <div className="mt-3 space-y-2 text-xs text-slate-700">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap justify-between gap-2 border-b pb-2">
                <span>
                  <strong>{log.action}</strong> · {log.summary} ({log.user_email || log.user_id})
                </span>
                <span className="text-ink-muted">{new Date(log.created_at).toLocaleString('es-EC')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        open={Boolean(archiveTarget)}
        title={`Archivar ${archiveTarget?.article_number || 'artículo'}`}
        description="Esta acción ocultará el artículo de las consultas públicas conservando su registro en la bitácora (soft delete)."
        confirmLabel="Archivar artículo"
        loading={archiving}
        onConfirm={handleArchive}
        onCancel={() => setArchiveTarget(null)}
      />
    </div>
  );
}
