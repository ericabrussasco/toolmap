import { ExternalLink, Tag, DollarSign, Briefcase, AlertTriangle } from 'lucide-react'
import type { Tool, Budget, Complexity } from '../types/tool'
import { BUDGET_LABELS, COMPLEXITY_LABELS } from '../types/tool'

interface ToolListProps {
  tools: Tool[]
  loading: boolean
  onViewDetail: (tool: Tool) => void
}

// ── Cores por categoria ──────────────────────────────────────────────────────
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

function getCategoryStyle(category: string) {
  return CATEGORY_COLORS[category] ?? CATEGORY_COLORS['Outro']
}

// ── Card ─────────────────────────────────────────────────────────────────────
function ToolCard({ tool, onViewDetail }: { tool: Tool; onViewDetail: (tool: Tool) => void }) {
  const catStyle = getCategoryStyle(tool.category)

  return (
    <article
      onClick={() => onViewDetail(tool)}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col cursor-pointer"
    >
      {/* Barra colorida por categoria */}
      <div className={`h-1 w-full ${catStyle.bar}`} />

      <div className="p-4 flex flex-col gap-3 flex-1">

        {/* Categoria + badges de status */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${catStyle.badge}`}>
            {tool.category}
          </span>
          {tool.is_new && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
              Novo
            </span>
          )}
          {tool.overlaps_with && tool.overlaps_with.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
              <AlertTriangle size={10} /> Sobreposição
            </span>
          )}
        </div>

        {/* Ícone + Nome */}
        <div className="flex items-center gap-3">
          {tool.logo_url ? (
            <img src={tool.logo_url} alt={tool.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
          ) : (
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0 ${catStyle.bar}`}>
              {tool.name.charAt(0).toUpperCase()}
            </div>
          )}
          <h3 className="font-bold text-slate-800 leading-tight">{tool.name}</h3>
        </div>

        {/* Preço */}
        {tool.price_label && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <DollarSign size={12} className="text-slate-400 shrink-0" />
            <span>{tool.price_label}</span>
          </div>
        )}

        {/* Equipe responsável */}
        {tool.responsible_team && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Briefcase size={12} className="text-slate-400 shrink-0" />
            <span>Área Responsável: <span className="font-medium text-slate-700">{tool.responsible_team}</span></span>
          </div>
        )}

        {/* Descrição — sem truncamento */}
        <p className="text-sm text-slate-500 leading-relaxed">{tool.description}</p>

        {/* Rodapé: badges + link */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-wrap gap-1.5">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${BUDGET_COLORS[tool.budget]}`}>
              {BUDGET_LABELS[tool.budget]}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${COMPLEXITY_COLORS[tool.complexity]}`}>
              {COMPLEXITY_LABELS[tool.complexity]}
            </span>
          </div>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors shrink-0"
            title="Abrir ferramenta"
          >
            <ExternalLink size={12} /> Abrir
          </a>
        </div>

      </div>
    </article>
  )
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="h-1 bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-24 bg-slate-200 rounded-full" />
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-200 shrink-0" />
          <div className="h-4 bg-slate-200 rounded w-2/3" />
        </div>
        <div className="h-3 bg-slate-100 rounded w-1/3" />
        <div className="space-y-1.5">
          <div className="h-3 bg-slate-100 rounded" />
          <div className="h-3 bg-slate-100 rounded w-4/5" />
        </div>
        <div className="flex gap-1.5 pt-2 border-t border-slate-100">
          <div className="h-5 w-14 bg-slate-100 rounded-full" />
          <div className="h-5 w-20 bg-slate-100 rounded-full" />
        </div>
      </div>
    </div>
  )
}

// ── Lista ─────────────────────────────────────────────────────────────────────
export function ToolList({ tools, loading, onViewDetail }: ToolListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (tools.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
          <Tag size={24} className="text-slate-300" />
        </div>
        <p className="font-medium">Nenhuma ferramenta encontrada</p>
        <p className="text-sm mt-1">Tente ajustar os filtros ou adicione uma nova ferramenta.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {tools.map(tool => <ToolCard key={tool.id} tool={tool} onViewDetail={onViewDetail} />)}
    </div>
  )
}
