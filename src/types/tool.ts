export type Budget = 'free' | 'freemium' | 'paid'
export type Complexity = 'beginner' | 'intermediate' | 'advanced'

export interface Tool {
  id: string
  name: string
  description: string
  category: string
  budget: Budget
  complexity: Complexity
  url: string
  tags: string[]
  logo_url?: string
  price_label?: string
  responsible_team?: string
  focal_name?: string
  focal_email?: string
  licenses_total?: number
  licenses_used?: number
  renewal_date?: string
  overlaps_with?: string[]
  is_new?: boolean
  is_evaluating?: boolean
  docs_url?: string
  created_at: string
}

export interface ToolFilters {
  search: string
  budget: Budget | 'all'
  category: string
  complexity: Complexity | 'all'
}

export const CATEGORIES = [
  'Design',
  'Desenvolvimento',
  'Gestão de Projetos',
  'Produto',
  'Recursos Humanos',
  'Jurídico',
  'Financeiro',
  'Marketing',
  'Analytics',
  'IA & Automação',
  'Comunicação',
  'Produtividade',
  'Outro',
] as const

export const BUDGET_LABELS: Record<Budget | 'all', string> = {
  all: 'Todos',
  free: 'Gratuito',
  freemium: 'Pago',
  paid: 'Pago',
}

export const COMPLEXITY_LABELS: Record<Complexity | 'all', string> = {
  all: 'Todos',
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
}
