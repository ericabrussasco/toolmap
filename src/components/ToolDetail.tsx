import { ArrowLeft, ExternalLink, DollarSign, Briefcase, Mail, Calendar, AlertTriangle, Users, Tag, BookOpen } from 'lucide-react'
import type { Tool, Budget, Complexity } from '../types/tool'
import { BUDGET_LABELS, COMPLEXITY_LABELS } from '../types/tool'

interface ToolDetailProps {
  tool: Tool
  allTools: Tool[]
  onBack: () => void
}

const CATEGORY_COLORS: Record<string, { badge: string; bar: string }> = {
  'Design':             { badge: 'bg-purple-100 text-purple-700', bar: 'bg-purple-500' },
  'Desenvolvimento':    { badge: 'bg-violet-100 text-violet-700', bar: 'bg-violet-400' },
  'Gestão de Projetos': { badge: 'bg-blue-100 text-blue-700',     bar: 'bg-blue-400' },
  'Produto':            { badge: 'bg-cyan-100 text-cyan-700',     bar: 'bg-cyan-400' },
  'Recursos Humanos':   { badge: 'bg-green-100 text-green-700',   bar: 'bg-green-400' },
  'Jurídico':           { badge: 'bg-amber-100 text-amber-700',   bar: 'bg-amber-400' },
  'Financeiro':         { badge: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-400' },
  'IA & Automação':     { badge: 'bg-indigo-100 text-indigo-700', bar: 'bg-indigo-400' },
  'Comunicação':        { badge: 'bg-sky-100 text-sky-700',       bar: 'bg-sky-400' },
  'Analytics':          { badge: 'bg-orange-100 text-orange-700', bar: 'bg-orange-400' },
  'Marketing':          { badge: 'bg-red-100 text-red-700',       bar: 'bg-red-400' },
  'Produtividade':      { badge: 'bg-teal-100 text-teal-700',     bar: 'bg-teal-400' },
  'Outro':              { badge: 'bg-slate-100 text-slate-600',   bar: 'bg-slate-400' },
}

const BUDGET_COLORS: Record<Budget, string> = {
  free:     'bg-emerald-100 text-emerald-700',
  freemium: 'bg-amber-100 text-amber-700',
  paid:     'bg-amber-100 text-amber-700',
}

const COMPLEXITY_COLORS: Record<Complexity, string> = {
  beginner:     'bg-sky-100 text-sky-700',
  intermediate: 'bg-orange-100 text-orange-700',
  advanced:     'bg-rose-100 text-rose-700',
}

function getCatStyle(cat: string) {
  return CATEGORY_COLORS[cat] ?? CATEGORY_COLORS['Outro']
}

function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
}

function licenseColor(used: number, total: number): string {
  const pct = used / total
  if (pct >= 0.9) return 'bg-red-500'
  if (pct >= 0.7) return 'bg-amber-400'
  return 'bg-emerald-500'
}

function renewalStyle(days: number): { wrapper: string; text: string } {
  if (days <= 30) return { wrapper: 'bg-red-50 border-red-200',   text: 'text-red-700' }
  if (days <= 60) return { wrapper: 'bg-amber-50 border-amber-200', text: 'text-amber-700' }
  return { wrapper: 'bg-slate-50 border-slate-200', text: 'text-slate-700' }
}

export function ToolDetail({ tool, onBack }: ToolDetailProps) {
  const cat = getCatStyle(tool.category)
  const days = tool.renewal_date ? daysUntil(tool.renewal_date) : null

  return (
    <div className="max-w-3xl">
      {/* Voltar */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-6"
      >
        <ArrowLeft size={16} /> Voltar ao Catálogo
      </button>

      {/* Card principal */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-5">
        <div className={`h-2 w-full ${cat.bar}`} />

        <div className="p-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-4">
              {tool.logo_url ? (
                <img src={tool.logo_url} alt={tool.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
              ) : (
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl shrink-0 ${cat.bar}`}>
                  {tool.name.charAt(0)}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h1 className="text-2xl font-bold text-slate-800">{tool.name}</h1>
                  {tool.is_new && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">Novo</span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cat.badge}`}>
                    {tool.category}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${BUDGET_COLORS[tool.budget]}`}>
                    {BUDGET_LABELS[tool.budget]}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${COMPLEXITY_COLORS[tool.complexity]}`}>
                    {COMPLEXITY_LABELS[tool.complexity]}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                <ExternalLink size={14} /> Acessar ferramenta
              </a>
              {tool.docs_url && (
                <a
                  href={tool.docs_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  <BookOpen size={14} /> Documentação interna
                </a>
              )}
            </div>
          </div>

          {/* Preço e área */}
          <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-4 pb-4 border-b border-slate-100">
            {tool.price_label && (
              <span className="flex items-center gap-1.5">
                <DollarSign size={14} className="text-slate-400" /> {tool.price_label}
              </span>
            )}
            {tool.responsible_team && (
              <span className="flex items-center gap-1.5">
                <Briefcase size={14} className="text-slate-400" /> Área Responsável: <strong>{tool.responsible_team}</strong>
              </span>
            )}
          </div>

          {/* Descrição */}
          <p className="text-slate-600 leading-relaxed mb-4">{tool.description}</p>

          {/* Tags */}
          {tool.tags && tool.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tool.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                  <Tag size={10} /> {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">

        {/* Focal */}
        {tool.focal_name && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Quem contactar</h2>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shrink-0">
                {tool.focal_name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-sm">{tool.focal_name}</p>
                <p className="text-xs text-slate-500">Focal da ferramenta</p>
              </div>
            </div>
            <a
              href={`mailto:${tool.focal_email}`}
              className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 transition-colors"
            >
              <Mail size={14} /> {tool.focal_email}
            </a>
          </div>
        )}

        {/* Licenças */}
        {tool.licenses_total !== undefined && tool.licenses_used !== undefined && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Users size={13} /> Licenças
            </h2>
            <div className="flex items-end justify-between mb-2">
              <span className="text-2xl font-bold text-slate-800">{tool.licenses_used}</span>
              <span className="text-sm text-slate-500">de {tool.licenses_total} usadas</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2">
              <div
                className={`h-2.5 rounded-full transition-all ${licenseColor(tool.licenses_used, tool.licenses_total)}`}
                style={{ width: `${Math.min(100, (tool.licenses_used / tool.licenses_total) * 100)}%` }}
              />
            </div>
            {tool.licenses_total - tool.licenses_used > 0 ? (
              <p className="text-xs text-emerald-600 font-medium">
                {tool.licenses_total - tool.licenses_used} {tool.licenses_total - tool.licenses_used === 1 ? 'licença disponível' : 'licenças disponíveis'}
              </p>
            ) : (
              <p className="text-xs text-red-600 font-medium">Nenhuma licença disponível — solicite expansão</p>
            )}
          </div>
        )}

        {/* Renovação */}
        {tool.renewal_date && days !== null && (
          <div className={`rounded-xl border p-5 shadow-sm ${renewalStyle(days).wrapper}`}>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Calendar size={13} /> Renovação do Contrato
            </h2>
            <p className={`font-semibold text-sm mb-1 ${renewalStyle(days).text}`}>{formatDate(tool.renewal_date)}</p>
            <p className={`text-xs font-medium ${renewalStyle(days).text}`}>
              {days > 0
                ? `em ${days} ${days === 1 ? 'dia' : 'dias'}`
                : days === 0
                ? 'Vence hoje!'
                : `Vencido há ${Math.abs(days)} dias`}
            </p>
            {days <= 30 && days >= 0 && (
              <p className="text-xs text-red-600 mt-1 font-semibold">⚠ Atenção: renovação urgente</p>
            )}
          </div>
        )}
      </div>

      {/* Sobreposição */}
      {tool.overlaps_with && tool.overlaps_with.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-800 mb-1">Sobreposição de funcionalidades</h2>
              <p className="text-sm text-amber-700">
                Esta ferramenta tem funcionalidades similares a:{' '}
                <strong>{tool.overlaps_with.join(', ')}</strong>.
                Considere se ambas são necessárias antes de solicitar novas licenças.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
