export interface LegalBranch {
  id: string;
  slug: string;
  name: string;
  description: string;
  display_order: number;
  articles_count: number;
}

export interface NormHierarchy {
  id: string;
  level_order: number;
  name: string;
  description: string;
}

export interface LegalNorm {
  id: string;
  hierarchy_id: string;
  hierarchy_name?: string;
  hierarchy_level?: number;
  title: string;
  short_code: string;
  official_reference: string;
  publication_year: number;
  scope: string;
  summary: string;
  status: string;
}

export interface LegalArticle {
  id: string;
  norm_id: string;
  norm_title: string;
  norm_short_code: string;
  hierarchy_name: string;
  hierarchy_level: number;
  branch_id: string;
  branch_name: string;
  article_number: string;
  title: string;
  legal_text: string;
  plain_explanation: string;
  keywords: string;
  principles: string;
  status: string;
  updated_at: string;
}

export interface GuideCase {
  id: string;
  branch_id: string;
  branch_name?: string;
  slug: string;
  title: string;
  citizen_question: string;
  plain_answer: string;
  legal_basis: string;
  recommended_steps: string[];
}

export interface CitedArticle extends Omit<LegalArticle, 'norm_id' | 'branch_id' | 'keywords' | 'status' | 'updated_at'> {
  relevance_score: number;
}

export interface RelatedCase {
  id: string;
  title: string;
  citizen_question: string;
  plain_answer: string;
  recommended_steps: string[];
}

export interface ConsultationAnalysis {
  question: string;
  primary_branch: string;
  secondary_branches: string[];
  applicable_hierarchies: string[];
  plain_summary: string;
  legal_arguments: string[];
  cited_articles: CitedArticle[];
  related_cases: RelatedCase[];
  recommended_actions: string[];
  transparency_notice: string;
}

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'curator' | string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_email?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  created_at: string;
}
