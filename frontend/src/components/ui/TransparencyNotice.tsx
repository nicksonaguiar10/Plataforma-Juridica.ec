import { Info } from 'lucide-react';

interface TransparencyNoticeProps {
  compact?: boolean;
}

export function TransparencyNotice({ compact = false }: TransparencyNoticeProps) {
  return (
    <aside
      role="note"
      aria-label="Aviso de transparencia jurídica"
      className={`rounded-lg border border-amber-200 bg-amber-50/70 text-slate-800 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'p-4 text-sm'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
        <div>
          <span className="font-semibold text-amber-950">
            Orientación jurídica pública y gratuita:
          </span>{' '}
          Esta herramienta difunde normativa ecuatoriana de acceso público con fines informativos y
          orientadores.{' '}
          <strong className="font-medium">
            No sustituye el patrocinio ni la defensa técnica de un abogado
          </strong>{' '}
          ante autoridades administrativas o judiciales.
        </div>
      </div>
    </aside>
  );
}
