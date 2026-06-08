import { LayoutGrid, DollarSign, AlertTriangle, Users, Calendar, GitMerge, BookOpen, CheckCircle, ClipboardList } from 'lucide-react'
import type { Tool } from '../types/tool'

interface DashboardProps {
  tools: Tool[]
}

// Extrai valor numérico mensal de price_label (R$ X/usuário/mês ou similar)
function extractMonthlyPrice(label?: string): number {
  if (!label) return 0
  const lower = label.toLowerCase()
  if (lower.includes('gratuito') || lower.includes('grátis')) return 0
  if (lower.includes('consultar') || lower.includes('%') || lower.includes('transação')) return 0
  const m = label.match(/R\$\s*([\d.]+(?:,\d+)?)/)
  if (!m) return 0
  return parseFloat(m[1].replace('.', '').replace(',', '.'))
}

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

const CATEGORY_COLORS: Record<string, string> = {
  'Design':             'bg-purple-500',
  'Desenvolvimento':    'bg-violet-400',
  'Gestão de Projetos': 'bg-blue-400',
  'Produto':            'bg-cyan-400',
  'Recursos Humanos':   'bg-green-400',
  'Jurídico':           'bg-amber-400',
  'Financeiro':         'bg-emerald-400',
  'IA & Automação':     'bg-indigo-400',
  'Comunicação':        'bg-sky-400',
  'Analytics':          'bg-orange-400',
  'Marketing':          'bg-red-400',
  'Produtividade':      'bg-teal-400',
  'Outro':              'bg-slate-400',
}

export function Dashboard({ tools }: DashboardProps) {
  const now = Date.now()
  const ms30 = 30 * 24 * 60 * 60 * 1000
  const ms60 = 60 * 24 * 60 * 60 * 1000

  // ── métricas ───────────────────────────────────────────────────────────────
  const totalTools = tools.length

  const toolsWithPrice = tools.filter(t => {
    const p = extractMonthlyPrice(t.price_label)
    return p > 0
  })
  const estimatedMonthly = toolsWithPrice.reduce((sum, t) => {
    return sum + extractMonthlyPrice(t.price_label) * (t.licenses_used ?? 1)
  }, 0)

  const expiringIn30 = tools.filter(t => {
    if (!t.renewal_date) return false
    const d = new Date(t.renewal_date).getTime()
    return d >= now && d <= now + ms30
  })

  const expiringIn60 = tools.filter(t => {
    if (!t.renewal_date) return false
    const d = new Date(t.renewal_date).getTime()
    return d >= now && d <= now + ms60
  }).sort((a, b) => new Date(a.renewal_date!).getTime() - new Date(b.renewal_date!).getTime())

  const criticalLicenses = tools.filter(t =>
    t.licenses_total !== undefined &&
    t.licenses_used !== undefined &&
    t.licenses_used / t.licenses_total >= 0.9
  )

  const overlapTools = tools.filter(t => t.overlaps_with && t.overlaps_with.length > 0)
  const noFocal = tools.filter(t => !t.focal_name && t.budget !== 'free')
  const evaluatingTools = tools.filter(t => t.is_evaluating)

  // distribuição por categoria
  const byCategory = tools.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1
    return acc
  }, {})
  const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  const maxCat = Math.max(...Object.values(byCategory))

  return (
    <div className="max-w-5xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Visão Geral</h1>
        <p className="text-sm text-slate-500 mt-0.5">Resumo executivo do portfólio de ferramentas da empresa</p>
      </header>

      {/* ── Cards de Métricas ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <MetricCard
          icon={<LayoutGrid size={20} className="text-brand-600" />}
          bg="bg-brand-50"
          label="Ferramentas catalogadas"
          value={totalTools.toString()}
          sub="no portfólio ativo"
          accent="text-brand-700"
        />
        <MetricCard
          icon={<DollarSign size={20} className="text-emerald-600" />}
          bg="bg-emerald-50"
          label="Gasto mensal estimado"
          value={`R$ ${Math.round(estimatedMonthly).toLocaleString('pt-BR')}`}
          sub="*ferramentas com preço fixo"
          accent="text-emerald-700"
        />
        <MetricCard
          icon={<Calendar size={20} className={expiringIn30.length > 0 ? 'text-red-600' : 'text-slate-400'} />}
          bg={expiringIn30.length > 0 ? 'bg-red-50' : 'bg-slate-50'}
          label="Vencendo em 30 dias"
          value={expiringIn30.length.toString()}
          sub={expiringIn30.length === 0 ? 'nenhum contrato urgente' : 'renovação urgente'}
          accent={expiringIn30.length > 0 ? 'text-red-700' : 'text-slate-500'}
        />
        <MetricCard
          icon={<Users size={20} className={criticalLicenses.length > 0 ? 'text-amber-600' : 'text-slate-400'} />}
          bg={criticalLicenses.length > 0 ? 'bg-amber-50' : 'bg-slate-50'}
          label="Licenças críticas"
          value={criticalLicenses.length.toString()}
          sub={criticalLicenses.length === 0 ? 'todas em boa situação' : '≥ 90% das licenças usadas'}
          accent={criticalLicenses.length > 0 ? 'text-amber-700' : 'text-slate-500'}
        />
        <MetricCard
          icon={<ClipboardList size={20} className="text-violet-600" />}
          bg="bg-violet-50"
          label="Em avaliação"
          value={evaluatingTools.length.toString()}
          sub="Avaliação times responsáveis"
          accent="text-violet-700"
        />
      </div>

      {/* ── Linha central ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

        {/* Contratos vencendo — 2/3 */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-700 flex items-center gap-2">
              <Calendar size={15} className="text-slate-400" /> Contratos vencendo em 60 dias
            </h2>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${expiringIn60.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {expiringIn60.length}
            </span>
          </div>
          {expiringIn60.length === 0 ? (
            <div className="flex items-center gap-2 px-5 py-6 text-slate-400 text-sm">
              <CheckCircle size={16} className="text-emerald-400" />
              Nenhum contrato vencendo nos próximos 60 dias.
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {expiringIn60.map(t => {
                const days = daysUntil(t.renewal_date!)
                const urgent = days <= 30
                return (
                  <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0 ${CATEGORY_COLORS[t.category] ?? 'bg-slate-400'}`}>
                        {t.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-slate-800 truncate">{t.name}</p>
                        <p className="text-xs text-slate-400 truncate">{t.focal_name ?? t.responsible_team ?? '—'}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-xs font-semibold ${urgent ? 'text-red-600' : 'text-amber-600'}`}>
                        {formatDate(t.renewal_date!)}
                      </p>
                      <p className={`text-xs ${urgent ? 'text-red-400' : 'text-amber-400'}`}>em {days} dias</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Distribuição por categoria — 1/3 */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-700 flex items-center gap-2">
              <LayoutGrid size={15} className="text-slate-400" /> Por categoria
            </h2>
          </div>
          <div className="px-5 py-3 space-y-2.5">
            {sortedCategories.map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="text-xs text-slate-600 w-32 shrink-0 truncate">{cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${CATEGORY_COLORS[cat] ?? 'bg-slate-400'}`}
                    style={{ width: `${(count / maxCat) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500 w-4 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Linha inferior ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Licenças críticas */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-700 flex items-center gap-2">
              <Users size={15} className="text-slate-400" /> Licenças no limite (≥ 90%)
            </h2>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${criticalLicenses.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {criticalLicenses.length}
            </span>
          </div>
          {criticalLicenses.length === 0 ? (
            <div className="flex items-center gap-2 px-5 py-6 text-slate-400 text-sm">
              <CheckCircle size={16} className="text-emerald-400" /> Todas as licenças em boa situação.
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {criticalLicenses.map(t => {
                const pct = Math.round((t.licenses_used! / t.licenses_total!) * 100)
                const full = t.licenses_used! >= t.licenses_total!
                return (
                  <div key={t.id} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-slate-800">{t.name}</span>
                      <span className={`text-xs font-bold ${full ? 'text-red-600' : 'text-amber-600'}`}>
                        {t.licenses_used}/{t.licenses_total} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${full ? 'bg-red-500' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Sobreposições e sem focal */}
        <div className="space-y-4">
          {/* Sobreposições */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-700 flex items-center gap-2">
                <GitMerge size={15} className="text-slate-400" /> Sobreposições detectadas
              </h2>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${overlapTools.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {overlapTools.length}
              </span>
            </div>
            {overlapTools.length === 0 ? (
              <div className="flex items-center gap-2 px-5 py-4 text-slate-400 text-sm">
                <CheckCircle size={16} className="text-emerald-400" /> Nenhuma sobreposição identificada.
              </div>
            ) : (
              <div className="px-5 py-3 space-y-1.5">
                {overlapTools.slice(0, 5).map(t => (
                  <div key={t.id} className="flex items-center gap-2 text-sm">
                    <AlertTriangle size={12} className="text-amber-500 shrink-0" />
                    <span className="font-medium text-slate-700">{t.name}</span>
                    <span className="text-slate-400">↔ {t.overlaps_with!.join(', ')}</span>
                  </div>
                ))}
                {overlapTools.length > 5 && (
                  <p className="text-xs text-slate-400 pt-1">+ {overlapTools.length - 5} outras ferramentas</p>
                )}
              </div>
            )}
          </div>

          {/* Sem focal */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-700 flex items-center gap-2">
                <BookOpen size={15} className="text-slate-400" /> Ferramentas sem focal (pagas)
              </h2>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${noFocal.length > 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {noFocal.length}
              </span>
            </div>
            {noFocal.length === 0 ? (
              <div className="flex items-center gap-2 px-5 py-4 text-slate-400 text-sm">
                <CheckCircle size={16} className="text-emerald-400" /> Todas as ferramentas pagas têm focal.
              </div>
            ) : (
              <div className="px-5 py-3 space-y-1">
                {noFocal.slice(0, 5).map(t => (
                  <div key={t.id} className="text-sm text-slate-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                    {t.name}
                    {t.responsible_team && <span className="text-slate-400">· {t.responsible_team}</span>}
                  </div>
                ))}
                {noFocal.length > 5 && (
                  <p className="text-xs text-slate-400 pt-1">+ {noFocal.length - 5} outras ferramentas</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-5">
        * Gasto mensal estimado considera apenas ferramentas com preço fixo por usuário ou licença. Ferramentas gratuitas, por transação ou com preço a consultar não estão incluídas no total.
      </p>
    </div>
  )
}

// ── Componente auxiliar ────────────────────────────────────────────────────────
function MetricCard({
  icon, bg, label, value, sub, accent,
}: {
  icon: React.ReactNode
  bg: string
  label: string
  value: string
  sub: string
  accent: string
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
    </div>
  )
}
