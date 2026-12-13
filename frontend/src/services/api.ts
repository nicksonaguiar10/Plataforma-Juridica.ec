import type {
  AuditLog,
  AuthUser,
  ConsultationAnalysis,
  GuideCase,
  LegalArticle,
  LegalBranch,
  LegalNorm,
  NormHierarchy,
} from '../types/legal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('lexlibre_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = 'No se pudo completar la solicitud. Intenta nuevamente.';
    try {
      const data = await response.json();
      if (data?.detail) {
        message = data.detail;
      }
    } catch {
      // mantener mensaje amigable
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export const legalApi = {
  getBranches: () => request<LegalBranch[]>('/branches'),
  getHierarchies: () => request<NormHierarchy[]>('/hierarchies'),
  getNorms: (params?: { hierarchy_id?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.hierarchy_id) qs.set('hierarchy_id', params.hierarchy_id);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString();
    return request<LegalNorm[]>(`/norms${query ? `?${query}` : ''}`);
  },
  getArticles: (params?: {
    branch_id?: string;
    hierarchy_id?: string;
    norm_id?: string;
    search?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params?.branch_id) qs.set('branch_id', params.branch_id);
    if (params?.hierarchy_id) qs.set('hierarchy_id', params.hierarchy_id);
    if (params?.norm_id) qs.set('norm_id', params.norm_id);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString();
    return request<LegalArticle[]>(`/articles${query ? `?${query}` : ''}`);
  },
  getGuideCases: (branchId?: string) =>
    request<GuideCase[]>(`/cases${branchId ? `?branch_id=${encodeURIComponent(branchId)}` : ''}`),
  analyzeConsultation: (question: string, branchHint?: string) =>
    request<ConsultationAnalysis>('/consultations/analyze', {
      method: 'POST',
      body: JSON.stringify({ question, branch_hint: branchHint || null }),
    }),
  login: (email: string, password: string) =>
    request<{ access_token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<AuthUser>('/auth/me'),
  createArticle: (payload: {
    norm_id: string;
    branch_id: string;
    article_number: string;
    title: string;
    legal_text: string;
    plain_explanation: string;
    keywords: string;
    principles: string;
  }) =>
    request<LegalArticle>('/admin/articles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  archiveArticle: (articleId: string) =>
    request<{ message: string }>(`/admin/articles/${encodeURIComponent(articleId)}`, {
      method: 'DELETE',
    }),
  getAuditLogs: () => request<AuditLog[]>('/admin/audit-logs'),
};
