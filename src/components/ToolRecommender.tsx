import { useState } from 'react'
import { Sparkles, Users, UserCheck, Wallet, ChevronRight, ExternalLink, RotateCcw, Trophy } from 'lucide-react'
import type { Tool, Budget, Complexity } from '../types/tool'
import { BUDGET_LABELS, COMPLEXITY_LABELS } from '../types/tool'

// ── Mapeamento de palavras-chave por categoria ────────────────────────────────
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'Design':              ['design', 'interface', 'visual', 'layout', 'ux', 'ui', 'prototipagem', 'wireframe', 'identidade', 'marca', 'logo', 'figma', 'imagem', 'criação', 'arte'],
  'Desenvolvimento':     ['código', 'sistema', 'desenvolvimento', 'api', 'banco', 'deploy', 'bug', 'programação', 'front', 'back', 'software', 'aplicativo', 'site', 'integração', 'tech', 'tecnologia'],
  'Gestão de Projetos':  ['projeto', 'tarefa', 'prazo', 'entrega', 'sprint', 'kanban', 'gestão', 'cronograma', 'timeline', 'organização', 'planejamento', 'equipe', 'processo', 'fluxo'],
  'Produto':             ['produto', 'funcionalidade', 'roadmap', 'feedback', 'usuário', 'discovery', 'priorização', 'comportamento', 'jornada', 'métrica', 'retenção', 'conversão'],
  'Recursos Humanos':    ['rh', 'pessoas', 'contratação', 'onboarding', 'desempenho', 'recrutamento', 'colaborador', 'admissão', 'férias', 'avaliação', 'clima', 'engajamento', 'cultura', 'salário', 'benefício'],
  'Jurídico':            ['contrato', 'jurídico', 'legal', 'assinatura', 'compliance', 'lei', 'processo', 'documento', 'cláusula', 'termo', 'acordo', 'regulatório'],
  'Financeiro':          ['financeiro', 'pagamento', 'nota fiscal', 'cobrança', 'receita', 'despesa', 'fluxo de caixa', 'contabilidade', 'boleto', 'faturamento', 'orçamento', 'custo'],
  'IA & Automação':      ['automação', 'ia', 'inteligência', 'robô', 'automático', 'artificial', 'geração', 'gpt', 'chatbot', 'fluxo automático', 'integração automática', 'repetitivo'],
  'Comunicação':         ['comunicação', 'mensagem', 'reunião', 'conversa', 'chat', 'videoconferência', 'alinhamento', 'notificação', 'time', 'remoto'],
  'Analytics':           ['dados', 'métricas', 'dashboard', 'relatório', 'análise', 'indicador', 'kpi', 'tráfego', 'desempenho', 'resultado', 'número', 'acompanhamento'],
  'Marketing':           ['marketing', 'leads', 'email', 'redes sociais', 'campanha', 'conteúdo', 'anúncio', 'funil', 'inbound', 'seo', 'mídia', 'cliente'],
  'Produtividade':       ['produtividade', 'organização pessoal', 'anotação', 'nota', 'foco', 'tempo', 'rotina', 'agenda', 'wiki', 'conhecimento', 'documentação'],
}

// ── Tipos do formulário ───────────────────────────────────────────────────────
type TeamSize = '1-50' | '51-100' | '101-300' | '301+'
type YesNo    = 'yes' | 'no'

interface RecommenderForm {
  pain:        string
  teamSize:    TeamSize | ''
  hasFocal:    YesNo | ''
  hasBudget:   YesNo | ''
  budgetValue: string
}

interface RecommendedTool {
  tool:    Tool
  score:   number
  reasons: string[]
  rank:    number
}

// ── Extrai valor numérico do price_label ──────────────────────────────────────
function extractPrice(label?: string): number {
  if (!label || label === 'Gratuito' || label.startsWith('Gratuito')) return 0
  if (label === 'Consultar') return -1
  const match = label.match(/R\$\s*([\d.,]+)/)
  if (!match) return -1
  return parseFloat(match[1].replace('.', '').replace(',', '.'))
}

// ── Algoritmo de scoring ──────────────────────────────────────────────────────
function scoreTool(tool: Tool, form: Required<RecommenderForm>): { score: number; reasons: string[] } {
  let score    = 0
  const reasons: string[] = []
  const pain   = form.pain.toLowerCase()
  const words  = pain.split(/\s+/).filter(w => w.length > 2)

  // 1. Filtro duro: sem orçamento → apenas ferramentas gratuitas
  if (form.hasBudget === 'no' && tool.budget !== 'free') return { score: -1, reasons: [] }

  // 2. Filtro duro: sem focal → excluir ferramentas avançadas
  if (form.hasFocal === 'no' && tool.complexity === 'advanced') return { score: -1, reasons: [] }

  // 3. Match por palavras da dor → nome da ferramenta (peso alto)
  if (words.some(w => tool.name.toLowerCase().includes(w))) {
    score += 10
    reasons.push(`O nome da ferramenta é diretamente relacionado ao problema`)
  }

  // 4. Match por palavras da dor → descrição
  const descMatches = words.filter(w => tool.description.toLowerCase().includes(w))
  if (descMatches.length > 0) {
    score += descMatches.length * 3
    reasons.push(`A descrição cobre aspectos do problema mencionado`)
  }

  // 5. Match por palavras da dor → tags
  const tagMatches = words.filter(w => tool.tags.some(tag => tag.includes(w)))
  if (tagMatches.length > 0) {
    score += tagMatches.length * 4
    reasons.push(`Tags da ferramenta coincidem com o contexto da dor`)
  }

  // 6. Match por palavras-chave de categoria
  const catKeywords = CATEGORY_KEYWORDS[tool.category] ?? []
  const catMatches  = words.filter(w => catKeywords.some(kw => kw.includes(w) || w.includes(kw)))
  if (catMatches.length > 0) {
    score += catMatches.length * 2
    reasons.push(`Pertence à categoria "${tool.category}", alinhada ao contexto da dor`)
  }

  // 7. Bônus por tipo de orçamento
  if (form.hasBudget === 'yes' && tool.budget === 'paid') score += 1
  if (tool.budget === 'free') {
    score += 2
    reasons.push(`Ferramenta gratuita, sem impacto no orçamento`)
  }
  if (tool.budget === 'freemium') score += 1

  // 8. Bônus por complexidade × focal
  if (form.hasFocal === 'yes' && tool.complexity === 'advanced') {
    score += 3
    reasons.push(`Complexidade avançada é viável com um responsável dedicado`)
  }
  if (form.hasFocal === 'no' && tool.complexity === 'beginner') {
    score += 3
    reasons.push(`Fácil adoção mesmo sem um responsável dedicado`)
  }

  // 9. Bônus por tamanho de time
  const sizeNum = form.teamSize === '1-50' ? 50 : form.teamSize === '51-100' ? 100 : form.teamSize === '101-300' ? 300 : 500
  if (sizeNum <= 50  && tool.complexity === 'beginner') score += 2
  if (sizeNum >= 300 && tool.complexity !== 'advanced') score += 2

  // 10. Bônus/penalidade por valor de orçamento informado
  if (form.hasBudget === 'yes' && form.budgetValue) {
    const budget = parseFloat(form.budgetValue)
    if (!isNaN(budget) && budget > 0) {
      const toolPrice = extractPrice(tool.price_label)
      if (toolPrice === 0) {
        score += 2
        reasons.push('Gratuita — sem custo para o orçamento da área')
      } else if (toolPrice > 0 && toolPrice <= budget) {
        score += 2
        reasons.push(`Preço dentro do orçamento disponível`)
      } else if (toolPrice > budget) {
        score -= 1
      }
    }
  }

  if (score > 0 && reasons.length === 0) {
    reasons.push(`Alinhada ao perfil de uso da equipe`)
  }

  return { score, reasons }
}

function recommend(tools: Tool[], form: Required<RecommenderForm>): RecommendedTool[] {
  return tools
    .map(tool => {
      const { score, reasons } = scoreTool(tool, form)
      return { tool, score, reasons, rank: 0 }
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r, i) => ({ ...r, rank: i + 1 }))
}

// ── Sub-componentes ───────────────────────────────────────────────────────────
const RANK_STYLES = [
  { bg: 'bg-amber-50 border-amber-300',   badge: 'bg-amber-400 text-white',  label: '1ª Escolha' },
  { bg: 'bg-slate-50 border-slate-300',   badge: 'bg-slate-400 text-white',  label: '2ª Escolha' },
  { bg: 'bg-orange-50 border-orange-300', badge: 'bg-orange-400 text-white', label: '3ª Escolha' },
]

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

function ResultCard({ rec }: { rec: RecommendedTool }) {
  const style = RANK_STYLES[rec.rank - 1]
  return (
    <div className={`rounded-xl border-2 p-5 ${style.bg} transition-all`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold">
            {rec.tool.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-800">{rec.tool.name}</h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
                {style.label}
              </span>
            </div>
            <span className="text-xs text-slate-500">{rec.tool.category}</span>
          </div>
        </div>
        <a
          href={rec.tool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 transition-colors shrink-0"
        >
          <ExternalLink size={12} /> Conhecer
        </a>
      </div>

      <p className="text-sm text-slate-600 mb-3">{rec.tool.description}</p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${BUDGET_COLORS[rec.tool.budget]}`}>
          {BUDGET_LABELS[rec.tool.budget]}
        </span>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${COMPLEXITY_COLORS[rec.tool.complexity]}`}>
          {COMPLEXITY_LABELS[rec.tool.complexity]}
        </span>
      </div>

      {rec.reasons.length > 0 && (
        <div className="border-t border-slate-200 pt-3 mt-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Por que foi indicada</p>
          <ul className="space-y-1">
            {rec.reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
                <ChevronRight size={12} className="mt-0.5 text-brand-500 shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────
interface ToolRecommenderProps {
  tools: Tool[]
}

const TEAM_SIZES: { value: TeamSize; label: string; sub: string }[] = [
  { value: '1-50',   label: '1 – 50',    sub: 'Pequeno'   },
  { value: '51-100', label: '51 – 100',  sub: 'Médio'     },
  { value: '101-300',label: '101 – 300', sub: 'Grande'    },
  { value: '301+',   label: '301+',      sub: 'Enterprise'},
]

export function ToolRecommender({ tools }: ToolRecommenderProps) {
  const [form, setForm]           = useState<RecommenderForm>({ pain: '', teamSize: '', hasFocal: '', hasBudget: '', budgetValue: '' })
  const [results, setResults]     = useState<RecommendedTool[] | null>(null)
  const [noResults, setNoResults] = useState(false)

  function isComplete() {
    return form.pain.trim().length >= 10 && form.teamSize !== '' && form.hasFocal !== '' && form.hasBudget !== ''
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isComplete()) return
    const recs = recommend(tools, form as Required<RecommenderForm>)
    setResults(recs)
    setNoResults(recs.length === 0)
  }

  function handleReset() {
    setForm({ pain: '', teamSize: '', hasFocal: '', hasBudget: '', budgetValue: '' })
    setResults(null)
    setNoResults(false)
  }

  return (
    <div className="max-w-2xl">
      <header className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={20} className="text-brand-500" />
          <h1 className="text-2xl font-bold text-slate-800">Recomendador de Ferramentas</h1>
        </div>
        <p className="text-sm text-slate-500">Preencha os critérios abaixo e o sistema indicará as ferramentas mais adequadas para o seu contexto.</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">

        {/* Dor / Problema */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Qual dor ou problema você precisa resolver?
            <span className="text-red-400 ml-0.5">*</span>
          </label>
          <p className="text-xs text-slate-400 mb-2">Descreva com suas palavras. Ex: "Precisamos assinar contratos digitalmente sem imprimir papel" ou "Queremos acompanhar o desempenho dos colaboradores".</p>
          <textarea
            value={form.pain}
            onChange={e => setForm(f => ({ ...f, pain: e.target.value }))}
            rows={4}
            placeholder="Descreva o problema ou necessidade da área..."
            className="input resize-none"
            required
          />
          <p className={`text-xs mt-1 ${form.pain.length < 10 && form.pain.length > 0 ? 'text-red-400' : 'text-slate-400'}`}>
            {form.pain.length < 10 ? `Mínimo 10 caracteres (${form.pain.length}/10)` : `${form.pain.length} caracteres`}
          </p>
        </div>

        {/* Tamanho do time */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            <Users size={14} className="inline mr-1.5 text-brand-500" />
            Quantas pessoas usariam a ferramenta?
            <span className="text-red-400 ml-0.5">*</span>
          </label>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {TEAM_SIZES.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, teamSize: opt.value }))}
                className={`flex flex-col items-center py-3 px-2 rounded-lg border-2 text-sm font-medium transition-colors
                  ${form.teamSize === opt.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <span className="font-bold">{opt.label}</span>
                <span className="text-xs text-slate-400">{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Focal point */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            <UserCheck size={14} className="inline mr-1.5 text-brand-500" />
            A área terá um responsável (focal) pela ferramenta?
            <span className="text-red-400 ml-0.5">*</span>
          </label>
          <p className="text-xs text-slate-400 mb-2">O focal é quem cuida da implantação, treina o time e é ponto de contato para melhorias.</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'yes', label: 'Sim', desc: 'Teremos alguém responsável' },
              { value: 'no',  label: 'Não', desc: 'Uso autônomo pelo time' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, hasFocal: opt.value as YesNo }))}
                className={`flex flex-col items-start px-4 py-3 rounded-lg border-2 text-sm transition-colors
                  ${form.hasFocal === opt.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <span className="font-bold">{opt.label}</span>
                <span className="text-xs text-slate-400">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Orçamento */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            <Wallet size={14} className="inline mr-1.5 text-brand-500" />
            A área tem orçamento disponível para contratar a ferramenta?
            <span className="text-red-400 ml-0.5">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'yes', label: 'Sim', desc: 'Temos budget aprovado' },
              { value: 'no',  label: 'Não', desc: 'Precisamos de opção gratuita' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, hasBudget: opt.value as YesNo, budgetValue: '' }))}
                className={`flex flex-col items-start px-4 py-3 rounded-lg border-2 text-sm transition-colors
                  ${form.hasBudget === opt.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <span className="font-bold">{opt.label}</span>
                <span className="text-xs text-slate-400">{opt.desc}</span>
              </button>
            ))}
          </div>

          {form.hasBudget === 'yes' && (
            <div className="mt-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Qual é o valor do orçamento disponível? (R$/mês)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.budgetValue}
                onChange={e => setForm(f => ({ ...f, budgetValue: e.target.value }))}
                placeholder="Ex: 500"
                className="input"
              />
              <p className="text-xs text-slate-400 mt-1">Valor total mensal disponível. Usado para recomendar ferramentas dentro do orçamento.</p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!isComplete()}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3"
        >
          <Sparkles size={16} />
          Encontrar ferramentas ideais
        </button>
      </form>

      {/* Resultados */}
      {results !== null && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-amber-500" />
              <h2 className="text-lg font-bold text-slate-800">
                {noResults ? 'Nenhuma ferramenta encontrada' : `${results.length} ferramenta${results.length > 1 ? 's' : ''} recomendada${results.length > 1 ? 's' : ''}`}
              </h2>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              <RotateCcw size={14} /> Nova busca
            </button>
          </div>

          {noResults ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400">
              <Sparkles size={28} className="mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-600">Nenhuma ferramenta atende todos os critérios</p>
              <p className="text-sm mt-1">Tente revisar os critérios ou adicionar novas ferramentas ao catálogo.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map(rec => <ResultCard key={rec.tool.id} rec={rec} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
