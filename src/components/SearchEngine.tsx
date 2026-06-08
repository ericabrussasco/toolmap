import { useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { ToolFilters, Budget, Complexity } from '../types/tool'
import { CATEGORIES, COMPLEXITY_LABELS } from '../types/tool'

interface SearchEngineProps {
  filters: ToolFilters
  onFiltersChange: (filters: ToolFilters) => void
  resultCount: number
}

export function SearchEngine({ filters, onFiltersChange, resultCount }: SearchEngineProps) {
  const [expanded, setExpanded] = useState(false)

  function update<K extends keyof ToolFilters>(key: K, value: ToolFilters[K]) {
    onFiltersChange({ ...filters, [key]: value })
  }

  const hasActiveFilters =
    filters.budget !== 'all' ||
    filters.complexity !== 'all' ||
    filters.category !== '' ||
    filters.search !== ''

  function clearAll() {
    onFiltersChange({ search: '', budget: 'all', category: '', complexity: 'all' })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm">
      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar ferramenta..."
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors
            ${expanded ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
        >
          <SlidersHorizontal size={15} />
          Filtros
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
          >
            <X size={14} />
            Limpar
          </button>
        )}
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
          {/* Budget */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Orçamento
            </label>
            <select
              value={filters.budget}
              onChange={(e) => update('budget', e.target.value as Budget | 'all')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">Todos</option>
              <option value="free">Gratuito</option>
              <option value="paid">Pago</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Área
            </label>
            <select
              value={filters.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Todas as áreas</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Complexity */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Complexidade
            </label>
            <select
              value={filters.complexity}
              onChange={(e) => update('complexity', e.target.value as Complexity | 'all')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {(Object.keys(COMPLEXITY_LABELS) as (Complexity | 'all')[]).map((k) => (
                <option key={k} value={k}>{COMPLEXITY_LABELS[k]}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400 mt-3">
        {resultCount} {resultCount === 1 ? 'ferramenta encontrada' : 'ferramentas encontradas'}
      </p>
    </div>
  )
}
