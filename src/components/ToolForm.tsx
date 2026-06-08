import { useState } from 'react'
import { Lightbulb, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import type { Tool, Budget, Complexity } from '../types/tool'
import { CATEGORIES } from '../types/tool'

type FormData = Omit<Tool, 'id' | 'created_at'>
type YesNo = 'yes' | 'no'

interface SuggestionState {
  requesterEmail:   string
  requesterArea:    string
  requesterManager: string
  name:             string
  url:              string
  logo_url:         string
  category:         string
  description:      string
  complexity:       Complexity
  tags:             string[]
  docs_url:         string
  hasBudget:        YesNo | ''
  budgetValue:      string
  painDescription:  string
  consultedCatalog: YesNo | ''
  whyNotExisting:   string
}

const INITIAL: SuggestionState = {
  requesterEmail:   '',
  requesterArea:    '',
  requesterManager: '',
  name:             '',
  url:              '',
  logo_url:         '',
  category:         '',
  description:      '',
  complexity:       'beginner',
  tags:             [],
  docs_url:         '',
  hasBudget:        '',
  budgetValue:      '',
  painDescription:  '',
  consultedCatalog: '',
  whyNotExisting:   '',
}

interface ToolFormProps {
  onSubmit: (tool: FormData) => Promise<void>
}

export function ToolForm({ onSubmit }: ToolFormProps) {
  const [form, setForm] = useState<SuggestionState>(INITIAL)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  function set<K extends keyof SuggestionState>(key: K, value: SuggestionState[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

function isComplete() {
    return Boolean(
      form.requesterEmail.trim() &&
      form.requesterArea.trim() &&
      form.requesterManager.trim() &&
      form.name.trim() &&
      form.url.trim() &&
      form.category &&
      form.description.trim() &&
      form.hasBudget !== '' &&
      form.painDescription.trim().length >= 10 &&
      form.consultedCatalog !== '' &&
      form.whyNotExisting.trim()
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isComplete()) return

    const budget: Budget = form.hasBudget === 'yes' ? 'paid' : 'free'
    const price_label = form.hasBudget === 'yes' && form.budgetValue
      ? `R$ ${form.budgetValue}/mês`
      : undefined

    const toolData: FormData = {
      name:             form.name.trim(),
      description:      form.description.trim(),
      category:         form.category,
      budget,
      complexity:       form.complexity,
      url:              form.url.trim(),
      tags:             form.tags,
      logo_url:         form.logo_url.trim() || undefined,
      price_label,
      responsible_team: form.requesterArea.trim() || undefined,
      docs_url:         form.docs_url.trim() || undefined,
    }

    setStatus('loading')
    setErrorMsg('')
    try {
      await onSubmit(toolData)
      setStatus('success')
      setForm(INITIAL)
      setTimeout(() => setStatus('idle'), 4000)
    } catch (err) {
      setStatus('error')
      setErrorMsg(err instanceof Error ? err.message : 'Erro desconhecido')
    }
  }

  return (
    <div className="max-w-2xl">
      <header className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb size={20} className="text-brand-500" />
          <h1 className="text-2xl font-bold text-slate-800">Sugerir Ferramenta</h1>
        </div>
        <p className="text-sm text-slate-500">Preencha o formulário para sugerir uma nova ferramenta. Sua solicitação será avaliada pela equipe responsável.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Dados do solicitante */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">Dados do solicitante</h2>

          <Field label="E-mail" required>
            <input
              type="email"
              value={form.requesterEmail}
              onChange={e => set('requesterEmail', e.target.value)}
              placeholder="seu@email.com"
              required
              className="input"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Área / Departamento" required>
              <input
                type="text"
                value={form.requesterArea}
                onChange={e => set('requesterArea', e.target.value)}
                placeholder="Ex: Marketing"
                required
                className="input"
              />
            </Field>

            <Field label="Gestor direto" required>
              <input
                type="text"
                value={form.requesterManager}
                onChange={e => set('requesterManager', e.target.value)}
                placeholder="Nome do gestor"
                required
                className="input"
              />
            </Field>
          </div>
        </div>

        {/* Sobre a ferramenta */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">Sobre a ferramenta</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nome da ferramenta" required>
              <input
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Ex: Figma"
                required
                className="input"
              />
            </Field>

            <Field label="URL da ferramenta" required>
              <input
                type="url"
                value={form.url}
                onChange={e => set('url', e.target.value)}
                placeholder="https://example.com"
                required
                className="input"
              />
            </Field>
          </div>

          <Field label="Categoria" required>
            <select
              value={form.category}
              onChange={e => set('category', e.target.value)}
              required
              className="input"
            >
              <option value="">Selecione a categoria...</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Descrição breve" required>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Descreva brevemente o que esta ferramenta faz..."
              rows={2}
              required
              className="input resize-none"
            />
          </Field>

          <Field label="Link de documentação interna (opcional)">
            <input
              type="url"
              value={form.docs_url}
              onChange={e => set('docs_url', e.target.value)}
              placeholder="https://docs.empresa.com.br/ferramentas/nome"
              className="input"
            />
            <p className="text-xs text-slate-400 mt-1">Notion, Confluence, Google Docs ou wiki interna com instruções de uso.</p>
          </Field>
        </div>

        {/* Orçamento da área */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">Orçamento da área</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              A área tem orçamento disponível para contratar esta ferramenta?
              <span className="text-red-400 ml-0.5">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {([
                { value: 'yes' as YesNo, label: 'Sim', desc: 'Temos budget aprovado' },
                { value: 'no'  as YesNo, label: 'Não', desc: 'Precisamos de opção gratuita' },
              ]).map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set('hasBudget', opt.value)}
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
                  onChange={e => set('budgetValue', e.target.value)}
                  placeholder="Ex: 500"
                  className="input"
                />
              </div>
            )}
          </div>
        </div>

        {/* Justificativa */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">Justificativa</h2>

          <Field label="Qual dor ou problema esta ferramenta vai resolver?" required>
            <textarea
              value={form.painDescription}
              onChange={e => set('painDescription', e.target.value)}
              placeholder="Descreva o problema, necessidade ou oportunidade que motivou esta solicitação..."
              rows={4}
              required
              className="input resize-none"
            />
            <p className={`text-xs mt-1 ${form.painDescription.length > 0 && form.painDescription.length < 10 ? 'text-red-400' : 'text-slate-400'}`}>
              {form.painDescription.length > 0 && form.painDescription.length < 10
                ? `Mínimo 10 caracteres (${form.painDescription.length}/10)`
                : `${form.painDescription.length} caracteres`}
            </p>
          </Field>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Você já consultou as ferramentas homologadas disponíveis no catálogo?
              <span className="text-red-400 ml-0.5">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {([
                { value: 'yes' as YesNo, label: 'Sim', desc: 'Consultei e não encontrei adequada' },
                { value: 'no'  as YesNo, label: 'Não', desc: 'Ainda não verifiquei o catálogo' },
              ]).map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set('consultedCatalog', opt.value)}
                  className={`flex flex-col items-start px-4 py-3 rounded-lg border-2 text-sm transition-colors
                    ${form.consultedCatalog === opt.value
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <span className="font-bold">{opt.label}</span>
                  <span className="text-xs text-slate-400">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Field
            label={form.consultedCatalog === 'yes'
              ? 'Por que a ferramenta disponível não atende à sua necessidade?'
              : 'Por que não optou por usar uma ferramenta já disponível?'}
            required
          >
            <textarea
              value={form.whyNotExisting}
              onChange={e => set('whyNotExisting', e.target.value)}
              placeholder="Explique o motivo..."
              rows={3}
              required
              className="input resize-none"
            />
          </Field>
        </div>


{/* Feedback */}
        {status === 'success' && (
          <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm">
            <CheckCircle size={16} className="shrink-0" />
            <span>Sugestão enviada com sucesso! Nossa equipe irá avaliar e entrar em contato.</span>
          </div>
        )}
        {status === 'error' && (
          <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded-lg p-4 text-sm">
            <AlertCircle size={16} className="shrink-0" /> {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={status === 'loading' || !isComplete()}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3"
        >
          {status === 'loading' ? (
            <><Loader2 size={16} className="animate-spin" /> Enviando sugestão...</>
          ) : (
            <><Lightbulb size={16} /> Sugerir Ferramenta</>
          )}
        </button>
      </form>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
