import { useState, useEffect, useMemo } from 'react'
import { Sidebar } from './components/Sidebar'
import { SearchEngine } from './components/SearchEngine'
import { ToolList } from './components/ToolList'
import { ToolDetail } from './components/ToolDetail'
import { ToolForm } from './components/ToolForm'
import { ToolRecommender } from './components/ToolRecommender'
import { Dashboard } from './components/Dashboard'
import { fetchTools, insertTool } from './lib/supabaseClient'
import type { Tool, ToolFilters } from './types/tool'

const INITIAL_FILTERS: ToolFilters = {
  search: '',
  budget: 'all',
  category: '',
  complexity: 'all',
}

const D = new Date().toISOString()

// Dados de exemplo — ordenados alfabeticamente por nome
const MOCK_TOOLS: Tool[] = [
  { id: '22', name: 'Amplitude',         category: 'Produto',            budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 280/usuário/mês', responsible_team: 'Produto',                description: 'Analytics de produto: funis, retenção e análise de eventos.',          url: 'https://amplitude.com',                                tags: ['analytics', 'retenção', 'funil'],           created_at: D },
  { id: '14', name: 'Asana',             category: 'Gestão de Projetos', budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 63/usuário/mês', responsible_team: 'PMO',         description: 'Tarefas e projetos com timelines, dependências e automações.',         url: 'https://asana.com',                                    tags: ['tarefas', 'timeline', 'automação'],         created_at: D },
  { id: '26', name: 'BambooHR',          category: 'Recursos Humanos',   budget: 'paid',     complexity: 'intermediate', price_label: 'R$ 34/usuário/mês', responsible_team: 'RH',         description: 'RH completo: onboarding, performance e dados de colaboradores.',       url: 'https://bamboohr.com',                                 tags: ['people', 'onboarding', 'performance'],      created_at: D },
  { id: '53', name: 'Buffer',            category: 'Marketing',          budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 34/canal/mês', responsible_team: 'Marketing',           description: 'Agendamento e análise de posts em redes sociais.',                    url: 'https://buffer.com',                                   tags: ['social-media', 'agendamento', 'posts'],     created_at: D },
  { id: '2',  name: 'Canva',             category: 'Design',             budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 74/usuário/mês', responsible_team: 'Marketing',                 description: 'Criação visual sem código: posts, apresentações e logos.',             url: 'https://canva.com',                                    tags: ['visual', 'marketing', 'apresentação'],      created_at: D },
  { id: '23', name: 'Canny',             category: 'Produto',            budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 450/usuário/mês', responsible_team: 'Produto',                description: 'Coleta e priorização de feedback de usuários com roadmap.',            url: 'https://canny.io',                                     tags: ['feedback', 'roadmap', 'usuários'],          created_at: D },
  { id: '40', name: 'ChatGPT',           category: 'IA & Automação',     budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 114/usuário/mês', responsible_team: 'TI',                description: 'IA generativa para texto, código e análise de dados.',                url: 'https://chat.openai.com',                              tags: ['ia', 'llm', 'texto'],                       created_at: D },
  { id: '15', name: 'ClickUp',           category: 'Gestão de Projetos', budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 40/usuário/mês', responsible_team: 'PMO',         description: 'Tarefas, docs, metas e dashboards numa só plataforma.',               url: 'https://clickup.com',                                  tags: ['tarefas', 'docs', 'metas'],                 created_at: D },
  { id: '41', name: 'Claude',            category: 'IA & Automação',     budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 114/usuário/mês', responsible_team: 'TI',                description: 'IA para análise, escrita, código e raciocínio complexo.',              url: 'https://claude.ai',                                    tags: ['ia', 'llm', 'análise'],                     created_at: D },
  { id: '36', name: 'ContaAzul',         category: 'Financeiro',         budget: 'paid',     complexity: 'beginner',     price_label: 'R$ 69/usuário/mês', responsible_team: 'Financeiro',                 description: 'Gestão financeira e fiscal para PMEs: NF-e e fluxo de caixa.',        url: 'https://contaazul.com',                                tags: ['nfe', 'fluxo-de-caixa', 'fiscal'],          created_at: D },
  { id: '33', name: 'Contraktor',        category: 'Jurídico',           budget: 'paid',     complexity: 'beginner',     price_label: 'Consultar', responsible_team: 'Juridico',                 description: 'Ciclo de vida de contratos: criação, aprovação e arquivo.',            url: 'https://contraktor.com.br',                            tags: ['contratos', 'clm', 'compliance'],            created_at: D },
  { id: '27', name: 'Culture Amp',       category: 'Recursos Humanos',   budget: 'paid',     complexity: 'intermediate', price_label: 'Consultar', responsible_team: 'RH',                 description: 'Engajamento, clima organizacional e performance de equipes.',          url: 'https://cultureamp.com',                               tags: ['engajamento', 'clima', 'feedback'],          created_at: D },
  { id: '29', name: 'Deel',              category: 'Recursos Humanos',   budget: 'paid',     complexity: 'beginner',     price_label: 'R$ 280/contratado/mês', responsible_team: 'RH',     description: 'Folha de pagamento e compliance global para times remotos.',           url: 'https://deel.com',                                     tags: ['payroll', 'remoto', 'compliance'],           created_at: D },
  { id: '31', name: 'DocuSign',          category: 'Jurídico',           budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 85/usuário/mês', responsible_team: 'Juridico',                 description: 'Assinatura eletrônica com validade jurídica para documentos.',        url: 'https://docusign.com',                                 tags: ['assinatura', 'contrato', 'digital'],         created_at: D },
  { id: '11', name: 'Docker',            category: 'Desenvolvimento',    budget: 'free',     complexity: 'advanced',     price_label: 'Gratuito', responsible_team: 'Desenvolvimento',                  description: 'Containerização de apps para ambientes consistentes.',                url: 'https://docker.com',                                   tags: ['containers', 'devops', 'infra'],             created_at: D },
  { id: '1',  name: 'Figma',             category: 'Design',             budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 68/editor/mês', responsible_team: 'Design',          description: 'Design colaborativo de interfaces, prototipagem e handoff.',           url: 'https://figma.com',                                    tags: ['ui', 'prototipagem', 'handoff'],             created_at: D },
  { id: '3',  name: 'Framer',            category: 'Design',             budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 28/usuário/mês', responsible_team: 'Design',                 description: 'Prototipagem avançada com animações e publicação de sites.',          url: 'https://framer.com',                                   tags: ['prototipagem', 'animação', 'web'],           created_at: D },
  { id: '6',  name: 'GitHub',            category: 'Desenvolvimento',    budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 23/usuário/mês', responsible_team: 'Desenvolvimento',         description: 'Versionamento de código, CI/CD e colaboração em equipe.',              url: 'https://github.com',                                   tags: ['git', 'ci-cd', 'open-source'],               created_at: D },
  { id: '48', name: 'Google Analytics',  category: 'Analytics',          budget: 'free',     complexity: 'intermediate', price_label: 'Gratuito', responsible_team: 'Marketing',                  description: 'Análise de tráfego web e comportamento de usuários.',                 url: 'https://analytics.google.com',                         tags: ['tráfego', 'conversão', 'web'],               created_at: D },
  { id: '45', name: 'Google Chat',       category: 'Comunicação',        budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 34/usuário/mês', responsible_team: 'TI',         description: 'Mensagens e espaços integrados ao Google Workspace.',                 url: 'https://chat.google.com',                              tags: ['mensagens', 'google', 'workspace'],          created_at: D },
  { id: '25', name: 'Gupy',              category: 'Recursos Humanos',   budget: 'paid',     complexity: 'beginner',     price_label: 'Consultar', responsible_team: 'RH',                 description: 'Recrutamento, seleção e admissão digital no Brasil.',                 url: 'https://gupy.io',                                      tags: ['recrutamento', 'admissão', 'ats'],           created_at: D },
  { id: '21', name: 'Hotjar',            category: 'Produto',            budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 182/usuário/mês', responsible_team: 'Produto',                description: 'Heatmaps e gravações de sessão para entender o usuário.',             url: 'https://hotjar.com',                                   tags: ['heatmap', 'ux', 'comportamento'],            created_at: D },
  { id: '52', name: 'HubSpot',           category: 'Marketing',          budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 114/usuário/mês', responsible_team: 'Marketing',                description: 'CRM, marketing e vendas integrados numa só plataforma.',               url: 'https://hubspot.com',                                  tags: ['crm', 'inbound', 'vendas'],                  created_at: D },
  { id: '32', name: 'Jusbrasil',         category: 'Jurídico',           budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 89/usuário/mês', responsible_team: 'Juridico',                 description: 'Pesquisa jurídica e monitoramento processual no Brasil.',              url: 'https://jusbrasil.com.br',                             tags: ['jurisprudência', 'processos', 'legal'],      created_at: D },
  { id: '30', name: 'Lattice',           category: 'Recursos Humanos',   budget: 'paid',     complexity: 'intermediate', price_label: 'R$ 63/usuário/mês', responsible_team: 'RH',         description: 'OKRs, 1:1s e avaliações de desempenho de pessoas.',                  url: 'https://lattice.com',                                  tags: ['okr', 'performance', '1:1'],                 created_at: D },
  { id: '28', name: 'Lever',             category: 'Recursos Humanos',   budget: 'paid',     complexity: 'intermediate', price_label: 'Consultar', responsible_team: 'RH',                 description: 'ATS com pipeline visual e automações de recrutamento.',               url: 'https://lever.co',                                     tags: ['ats', 'recrutamento', 'pipeline'],           created_at: D },
  { id: '34', name: 'Lexio',             category: 'Jurídico',           budget: 'paid',     complexity: 'intermediate', price_label: 'Consultar', responsible_team: 'Juridico',                 description: 'Análise de contratos com IA para identificar riscos.',                url: 'https://lexion.ai',                                    tags: ['ia', 'contratos', 'risco'],                  created_at: D },
  { id: '13', name: 'Linear',            category: 'Gestão de Projetos', budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 45/usuário/mês', responsible_team: 'Desenvolvimento',         description: 'Issues, sprints e roadmap para times de engenharia.',                 url: 'https://linear.app',                                   tags: ['issues', 'roadmap', 'agile'],                created_at: D },
  { id: '50', name: 'Looker Studio',     category: 'Analytics',          budget: 'free',     complexity: 'intermediate', price_label: 'Gratuito', responsible_team: 'Analytics',                  description: 'Dashboards visuais conectados a múltiplas fontes de dados.',          url: 'https://lookerstudio.google.com',                      tags: ['dashboard', 'bi', 'relatórios'],             created_at: D },
  { id: '47', name: 'Loom',              category: 'Comunicação',        budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 71/usuário/mês', responsible_team: 'Comunicacao',                 description: 'Gravação de vídeos assíncronos para comunicação interna.',             url: 'https://loom.com',                                     tags: ['vídeo', 'async', 'interno'],                 created_at: D },
  { id: '42', name: 'Make',              category: 'IA & Automação',     budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 51/usuário/mês', responsible_team: 'TI',                 description: 'Automação visual entre apps com centenas de integrações.',             url: 'https://make.com',                                     tags: ['automação', 'integração', 'no-code'],        created_at: D },
  { id: '4',  name: 'Maze',              category: 'Design',             budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 142/usuário/mês', responsible_team: 'Design',                description: 'Testes de usabilidade diretamente nos protótipos.',                   url: 'https://maze.co',                                      tags: ['ux-research', 'testes', 'usabilidade'],      created_at: D },
  { id: '57', name: 'Microsoft Project', category: 'Gestão de Projetos', budget: 'paid',     complexity: 'advanced',     price_label: 'R$ 57/usuário/mês', responsible_team: 'PMO',         description: 'Projetos com Gantt, cronogramas e controle de recursos.',              url: 'https://www.microsoft.com/microsoft-365/project/project-management-software', tags: ['gantt', 'cronograma', 'microsoft'],     created_at: D },
  { id: '44', name: 'Midjourney',        category: 'IA & Automação',     budget: 'paid',     complexity: 'beginner',     price_label: 'R$ 57/usuário/mês', responsible_team: 'Design',                 description: 'Geração de imagens de alta qualidade por prompts de texto.',          url: 'https://midjourney.com',                               tags: ['ia', 'imagens', 'geração'],                  created_at: D },
  { id: '49', name: 'Mixpanel',          category: 'Analytics',          budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 114/usuário/mês', responsible_team: 'Analytics',                description: 'Analytics de eventos com funis e cohorts para produtos digitais.',    url: 'https://mixpanel.com',                                 tags: ['eventos', 'funil', 'cohort'],                created_at: D },
  { id: '43', name: 'n8n',               category: 'IA & Automação',     budget: 'free',     complexity: 'advanced',     price_label: 'Gratuito (self-hosted)', responsible_team: 'TI',     description: 'Automação open-source self-hosted com código customizável.',            url: 'https://n8n.io',                                       tags: ['automação', 'open-source', 'self-hosted'],   created_at: D },
  { id: '39', name: 'Nibo',              category: 'Financeiro',         budget: 'paid',     complexity: 'beginner',     price_label: 'R$ 79/usuário/mês', responsible_team: 'Financeiro',                 description: 'Financeiro para PMEs: conciliação bancária e contas a pagar.',       url: 'https://nibo.com.br',                                  tags: ['financeiro', 'conciliação', 'pme'],           created_at: D },
  { id: '54', name: 'Notion',            category: 'Produtividade',      budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 57/usuário/mês', responsible_team: 'Produto',         description: 'Notas, wikis, banco de dados e projetos num só lugar.',               url: 'https://notion.so',                                    tags: ['wiki', 'docs', 'base-de-dados'],             created_at: D },
  { id: '55', name: 'Obsidian',          category: 'Produtividade',      budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 28/usuário/mês', responsible_team: 'Produto',                 description: 'Base de conhecimento pessoal com links bidirecionais.',               url: 'https://obsidian.md',                                  tags: ['notas', 'markdown', 'conhecimento'],         created_at: D },
  { id: '35', name: 'PandaDoc',          category: 'Jurídico',           budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 108/usuário/mês', responsible_team: 'Juridico',                description: 'Propostas e contratos com assinatura eletrônica integrada.',          url: 'https://pandadoc.com',                                 tags: ['propostas', 'assinatura', 'docs'],            created_at: D },
  { id: '9',  name: 'Postman',           category: 'Desenvolvimento',    budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 80/usuário/mês', responsible_team: 'Desenvolvimento',         description: 'Criação, teste e documentação de APIs REST e GraphQL.',               url: 'https://postman.com',                                  tags: ['api', 'testes', 'documentação'],             created_at: D },
  { id: '20', name: 'ProductBoard',      category: 'Produto',            budget: 'paid',     complexity: 'intermediate', price_label: 'R$ 114/criador/mês', responsible_team: 'Produto',        description: 'Roadmap de produto orientado por feedback estratégico.',               url: 'https://productboard.com',                             tags: ['roadmap', 'priorização', 'feedback'],        created_at: D },
  { id: '37', name: 'QuickBooks',        category: 'Financeiro',         budget: 'paid',     complexity: 'intermediate', price_label: 'R$ 171/usuário/mês', responsible_team: 'Financeiro',                description: 'Contabilidade e faturamento para pequenas empresas.',                 url: 'https://quickbooks.com',                               tags: ['contabilidade', 'relatórios', 'pme'],        created_at: D },
  { id: '12', name: 'Railway',           category: 'Desenvolvimento',    budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 28/usuário/mês', responsible_team: 'Desenvolvimento',                 description: 'Deploy de apps e bancos sem configuração de infra.',                  url: 'https://railway.app',                                  tags: ['deploy', 'backend', 'infra'],                created_at: D },
  { id: '51', name: 'RD Station',        category: 'Marketing',          budget: 'paid',     complexity: 'intermediate', price_label: 'R$ 359/usuário/mês', responsible_team: 'Marketing',                description: 'Automação de marketing e geração de leads no Brasil.',                url: 'https://rdstation.com',                                tags: ['email', 'leads', 'automação'],               created_at: D },
  { id: '10', name: 'Sentry',            category: 'Desenvolvimento',    budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 148/usuário/mês', responsible_team: 'Desenvolvimento',                description: 'Monitoramento de erros em tempo real com stack traces.',               url: 'https://sentry.io',                                    tags: ['erros', 'monitoring', 'observability'],      created_at: D },
  { id: '38', name: 'Stripe',            category: 'Financeiro',         budget: 'freemium', complexity: 'intermediate', price_label: '2,9% + R$ 1,71/transação', responsible_team: 'Financeiro',  description: 'Pagamentos online, assinaturas e gestão de receita.',                 url: 'https://stripe.com',                                   tags: ['pagamentos', 'assinaturas', 'api'],           created_at: D },
  { id: '8',  name: 'Supabase',          category: 'Desenvolvimento',    budget: 'freemium', complexity: 'intermediate', price_label: 'R$ 142/usuário/mês', responsible_team: 'Desenvolvimento',                description: 'Backend open-source: Postgres, auth e storage em minutos.',           url: 'https://supabase.com',                                 tags: ['backend', 'database', 'auth'],               created_at: D },
  { id: '56', name: 'Todoist',           category: 'Produtividade',      budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 23/usuário/mês', responsible_team: 'Produto',                 description: 'Gestão de tarefas pessoais e em equipe com prioridades.',             url: 'https://todoist.com',                                  tags: ['tarefas', 'gtd', 'prioridades'],             created_at: D },
  { id: '58', name: 'ToolMap',           category: 'Produto',            budget: 'free',     complexity: 'beginner',     price_label: 'Gratuito (interno)', responsible_team: 'TI',              description: 'Plataforma interna de catalogação, descoberta e governança de ferramentas digitais da empresa.', url: 'https://dist-self-six-99.vercel.app',               tags: ['catálogo', 'governança', 'ferramentas', 'interno'], created_at: D },
  { id: '18', name: 'Trello',            category: 'Gestão de Projetos', budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 28/usuário/mês', responsible_team: 'PMO',         description: 'Kanban visual simples para organização de tarefas.',                  url: 'https://trello.com',                                   tags: ['kanban', 'visual', 'simples'],               created_at: D },
  { id: '7',  name: 'Vercel',            category: 'Desenvolvimento',    budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 114/usuário/mês', responsible_team: 'Desenvolvimento',                description: 'Deploy de front-end com CI/CD e preview automático por branch.',      url: 'https://vercel.com',                                   tags: ['deploy', 'hosting', 'ci-cd'],                created_at: D },
  { id: '5',  name: 'Zeplin',            category: 'Design',             budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 45/usuário/mês', responsible_team: 'Design',                 description: 'Handoff design→dev com specs e assets organizados.',                  url: 'https://zeplin.io',                                    tags: ['handoff', 'dev', 'specs'],                   created_at: D },
  { id: '46', name: 'Zoom',              category: 'Comunicação',        budget: 'freemium', complexity: 'beginner',     price_label: 'R$ 76/usuário/mês', responsible_team: 'TI',                 description: 'Videoconferências e reuniões online de alta qualidade.',               url: 'https://zoom.us',                                      tags: ['vídeo', 'reunião', 'webinar'],               created_at: D },
]

const TOOL_ENRICHMENT: Record<string, Partial<Tool>> = {
  // Design
  '1':  { focal_name: 'Ana Lima',         focal_email: 'ana.lima@empresa.com',          licenses_total: 20,  licenses_used: 18, renewal_date: '2026-08-15', docs_url: 'https://docs.empresa.com.br/ferramentas/figma' },
  '2':  { focal_name: 'Mariana Souza',    focal_email: 'mariana.souza@empresa.com',     licenses_total: 30,  licenses_used: 25, renewal_date: '2026-11-15' },
  '3':  { focal_name: 'Rafael Costa',     focal_email: 'rafael.costa@empresa.com',      licenses_total: 8,   licenses_used: 5,  renewal_date: '2027-04-01' },
  '4':  { focal_name: 'Priscila Mota',    focal_email: 'priscila.mota@empresa.com',     licenses_total: 10,  licenses_used: 6,  renewal_date: '2027-03-20' },
  '5':  { focal_name: 'Rafael Costa',     focal_email: 'rafael.costa@empresa.com',      licenses_total: 15,  licenses_used: 10, renewal_date: '2027-03-01' },
  // Desenvolvimento
  '6':  { focal_name: 'Pedro Alves',      focal_email: 'pedro.alves@empresa.com',       licenses_total: 50,  licenses_used: 42, renewal_date: '2027-01-15', docs_url: 'https://docs.empresa.com.br/ferramentas/github' },
  '7':  { focal_name: 'Lucas Ferreira',   focal_email: 'lucas.ferreira@empresa.com',    licenses_total: 15,  licenses_used: 10, renewal_date: '2026-11-01' },
  '8':  { focal_name: 'Lucas Ferreira',   focal_email: 'lucas.ferreira@empresa.com',    licenses_total: 5,   licenses_used: 3,  renewal_date: '2026-09-01' },
  '9':  { focal_name: 'Diego Santos',     focal_email: 'diego.santos@empresa.com',      licenses_total: 20,  licenses_used: 15, renewal_date: '2026-10-10' },
  '10': { focal_name: 'Pedro Alves',      focal_email: 'pedro.alves@empresa.com',       licenses_total: 25,  licenses_used: 18, renewal_date: '2026-11-15' },
  '11': { focal_name: 'Diego Santos',     focal_email: 'diego.santos@empresa.com',      licenses_total: 30,  licenses_used: 22, renewal_date: '2027-02-01' },
  '12': { focal_name: 'Diego Santos',     focal_email: 'diego.santos@empresa.com',      licenses_total: 10,  licenses_used: 6,  renewal_date: '2027-02-01' },
  // Gestão de Projetos
  '13': { focal_name: 'Marcos Souza',     focal_email: 'marcos.souza@empresa.com',      licenses_total: 25,  licenses_used: 20, renewal_date: '2026-10-20', overlaps_with: ['Asana', 'ClickUp'] },
  '14': { focal_name: 'Marcos Souza',     focal_email: 'marcos.souza@empresa.com',      licenses_total: 30,  licenses_used: 28, renewal_date: '2026-07-01', overlaps_with: ['ClickUp', 'Linear'], docs_url: 'https://docs.empresa.com.br/ferramentas/asana' },
  '15': { focal_name: 'Fernanda Lima',    focal_email: 'fernanda.lima@empresa.com',     licenses_total: 25,  licenses_used: 15, renewal_date: '2026-11-20', overlaps_with: ['Asana', 'Linear'] },
  '18': { focal_name: 'Roberto Mendes',   focal_email: 'roberto.mendes@empresa.com',    licenses_total: 20,  licenses_used: 16, renewal_date: '2026-08-10' },
  '57': { focal_name: 'Roberto Mendes',   focal_email: 'roberto.mendes@empresa.com',    licenses_total: 15,  licenses_used: 12, renewal_date: '2026-08-01', is_evaluating: true },
  // Produto
  '20': { focal_name: 'Renata Dias',      focal_email: 'renata.dias@empresa.com',       licenses_total: 12,  licenses_used: 8,  renewal_date: '2027-04-15', is_new: true, is_evaluating: true },
  '21': { focal_name: 'Priscila Mota',    focal_email: 'priscila.mota@empresa.com',     licenses_total: 5,   licenses_used: 3,  renewal_date: '2026-08-20' },
  '22': { focal_name: 'Paulo Siqueira',   focal_email: 'paulo.siqueira@empresa.com',    licenses_total: 8,   licenses_used: 6,  renewal_date: '2027-02-20', overlaps_with: ['Mixpanel', 'Google Analytics'] },
  '23': { focal_name: 'Caio Rodrigues',   focal_email: 'caio.rodrigues@empresa.com',    licenses_total: 8,   licenses_used: 5,  renewal_date: '2027-03-10', is_evaluating: true },
  '58': { focal_name: 'Erica Brussasco',  focal_email: 'erica.brussasco@empresa.com',   is_new: true, docs_url: 'https://notion.so/empresa/toolmap-prd-documentacao-interna' },
  // Recursos Humanos
  '25': { focal_name: 'Juliana Moreira',  focal_email: 'juliana.moreira@empresa.com',   licenses_total: 3,   licenses_used: 2,  renewal_date: '2027-02-01' },
  '26': { focal_name: 'Juliana Moreira',  focal_email: 'juliana.moreira@empresa.com',   licenses_total: 15,  licenses_used: 13, renewal_date: '2026-09-30', docs_url: 'https://docs.empresa.com.br/ferramentas/bamboohr' },
  '27': { focal_name: 'Amanda Silva',     focal_email: 'amanda.silva@empresa.com',      licenses_total: 80,  licenses_used: 72, renewal_date: '2027-01-20' },
  '28': { focal_name: 'Cristina Rocha',   focal_email: 'cristina.rocha@empresa.com',    licenses_total: 5,   licenses_used: 4,  renewal_date: '2026-10-01' },
  '29': { focal_name: 'Cristina Rocha',   focal_email: 'cristina.rocha@empresa.com',    licenses_total: 20,  licenses_used: 17, renewal_date: '2026-10-15' },
  '30': { focal_name: 'Amanda Silva',     focal_email: 'amanda.silva@empresa.com',      licenses_total: 80,  licenses_used: 68, renewal_date: '2027-01-10' },
  // Jurídico
  '31': { focal_name: 'Henrique Alves',   focal_email: 'henrique.alves@empresa.com',    licenses_total: 15,  licenses_used: 12, renewal_date: '2026-12-10', overlaps_with: ['PandaDoc'] },
  '32': { focal_name: 'Carolina Pinto',   focal_email: 'carolina.pinto@empresa.com',    licenses_total: 5,   licenses_used: 4,  renewal_date: '2026-11-01' },
  '33': { focal_name: 'Carolina Pinto',   focal_email: 'carolina.pinto@empresa.com',    licenses_total: 8,   licenses_used: 6,  renewal_date: '2026-09-01' },
  '34': { focal_name: 'Beatriz Santos',   focal_email: 'beatriz.santos@empresa.com',    licenses_total: 5,   licenses_used: 3,  renewal_date: '2027-02-15', is_new: true, is_evaluating: true },
  '35': { focal_name: 'Henrique Alves',   focal_email: 'henrique.alves@empresa.com',    licenses_total: 10,  licenses_used: 8,  renewal_date: '2026-09-20', overlaps_with: ['DocuSign'] },
  // Financeiro
  '36': { focal_name: 'Tatiana Gomes',    focal_email: 'tatiana.gomes@empresa.com',     licenses_total: 10,  licenses_used: 8,  renewal_date: '2026-07-15' },
  '37': { focal_name: 'Tatiana Gomes',    focal_email: 'tatiana.gomes@empresa.com',     licenses_total: 5,   licenses_used: 4,  renewal_date: '2026-07-20' },
  '38': { focal_name: 'Alexandre Nunes',  focal_email: 'alexandre.nunes@empresa.com',   renewal_date: '2027-01-01' },
  '39': { focal_name: 'Eduardo Vieira',   focal_email: 'eduardo.vieira@empresa.com',    licenses_total: 8,   licenses_used: 6,  renewal_date: '2026-07-01' },
  // IA & Automação
  '40': { focal_name: 'Thiago Nunes',     focal_email: 'thiago.nunes@empresa.com',      licenses_total: 100, licenses_used: 67, renewal_date: '2026-08-01', overlaps_with: ['Claude'],   docs_url: 'https://docs.empresa.com.br/ferramentas/chatgpt' },
  '41': { focal_name: 'Thiago Nunes',     focal_email: 'thiago.nunes@empresa.com',      licenses_total: 50,  licenses_used: 38, renewal_date: '2026-08-01', is_new: true, overlaps_with: ['ChatGPT'], docs_url: 'https://docs.empresa.com.br/ferramentas/claude' },
  '42': { focal_name: 'Rodrigo Camara',   focal_email: 'rodrigo.camara@empresa.com',    licenses_total: 10,  licenses_used: 7,  renewal_date: '2027-01-15', is_new: true },
  '43': { focal_name: 'Rodrigo Camara',   focal_email: 'rodrigo.camara@empresa.com',    renewal_date: '2027-01-01', is_new: true },
  '44': { focal_name: 'Mariana Souza',    focal_email: 'mariana.souza@empresa.com',     licenses_total: 10,  licenses_used: 8,  renewal_date: '2026-12-01' },
  // Comunicação
  '45': { focal_name: 'Gabriel Moura',    focal_email: 'gabriel.moura@empresa.com',     licenses_total: 120, licenses_used: 98, renewal_date: '2027-03-01' },
  '46': { focal_name: 'Luana Castro',     focal_email: 'luana.castro@empresa.com',      licenses_total: 100, licenses_used: 85, renewal_date: '2026-07-10' },
  '47': { focal_name: 'Luana Castro',     focal_email: 'luana.castro@empresa.com',      licenses_total: 40,  licenses_used: 32, renewal_date: '2026-09-15' },
  // Analytics
  '48': { focal_name: 'Daniele Costa',    focal_email: 'daniele.costa@empresa.com',     renewal_date: '2027-01-01', overlaps_with: ['Mixpanel', 'Amplitude'] },
  '49': { focal_name: 'Paulo Siqueira',   focal_email: 'paulo.siqueira@empresa.com',    licenses_total: 15,  licenses_used: 11, renewal_date: '2026-11-10', overlaps_with: ['Amplitude', 'Google Analytics'] },
  '50': { focal_name: 'Daniele Costa',    focal_email: 'daniele.costa@empresa.com',     renewal_date: '2027-01-01' },
  // Marketing
  '51': { focal_name: 'Isabela Ferreira', focal_email: 'isabela.ferreira@empresa.com',  licenses_total: 15,  licenses_used: 13, renewal_date: '2026-09-10', overlaps_with: ['HubSpot'] },
  '52': { focal_name: 'Bruno Costa',      focal_email: 'bruno.costa@empresa.com',       licenses_total: 10,  licenses_used: 8,  renewal_date: '2026-06-30', overlaps_with: ['RD Station'], docs_url: 'https://docs.empresa.com.br/ferramentas/hubspot' },
  '53': { focal_name: 'Isabela Ferreira', focal_email: 'isabela.ferreira@empresa.com',  licenses_total: 5,   licenses_used: 4,  renewal_date: '2026-10-01' },
  // Produtividade
  '54': { focal_name: 'Carla Santos',     focal_email: 'carla.santos@empresa.com',      licenses_total: 40,  licenses_used: 35, renewal_date: '2026-12-01', overlaps_with: ['Obsidian'], docs_url: 'https://docs.empresa.com.br/ferramentas/notion' },
  '55': { focal_name: 'Felipe Ramos',     focal_email: 'felipe.ramos@empresa.com',      licenses_total: 20,  licenses_used: 15, renewal_date: '2026-12-15', overlaps_with: ['Notion'] },
  '56': { focal_name: 'Felipe Ramos',     focal_email: 'felipe.ramos@empresa.com',      licenses_total: 30,  licenses_used: 22, renewal_date: '2026-10-25' },
}

const USE_MOCK = !import.meta.env.VITE_SUPABASE_URL

const ENRICHED_MOCK_TOOLS: Tool[] = MOCK_TOOLS.map(t => ({ ...t, ...(TOOL_ENRICHMENT[t.id] ?? {}) }))
const PAGE_SIZE = 20

function getPageItems(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const items: (number | string)[] = [1]
  if (current > 3) items.push('…')
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) items.push(p)
  if (current < total - 2) items.push('…')
  items.push(total)
  return items
}

export default function App() {
  const [activeView, setActiveView] = useState('catalog')
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<ToolFilters>(INITIAL_FILTERS)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

  function handleNavigate(view: string) {
    setActiveView(view)
    setSelectedTool(null)
  }

  useEffect(() => {
    if (USE_MOCK) {
      setTools(ENRICHED_MOCK_TOOLS)
      setLoading(false)
      return
    }
    fetchTools()
      .then(setTools)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filteredTools = useMemo(() => {
    return tools
      .filter((t) => {
        const q = filters.search.toLowerCase()
        if (q && !t.name.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q) && !t.tags.some(tag => tag.includes(q))) return false
        if (filters.budget === 'free' && t.budget !== 'free') return false
        if (filters.budget === 'paid' && t.budget === 'free') return false
        if (filters.category && t.category !== filters.category) return false
        if (filters.complexity !== 'all' && t.complexity !== filters.complexity) return false
        return true
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [tools, filters])

  const totalPages = Math.ceil(filteredTools.length / PAGE_SIZE)
  const pagedTools = filteredTools.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function handleFiltersChange(newFilters: ToolFilters) {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  async function handleAddTool(data: Omit<Tool, 'id' | 'created_at'>) {
    if (USE_MOCK) {
      const newTool: Tool = { ...data, id: String(Date.now()), created_at: new Date().toISOString() }
      setTools((prev) => [newTool, ...prev])
      return
    }
    const newTool = await insertTool(data)
    setTools((prev) => [newTool, ...prev])
  }


  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <Sidebar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1 min-w-0 px-4 md:px-8 py-6 md:py-8">

        {activeView === 'dashboard' && (
          <Dashboard tools={tools} />
        )}

        {activeView === 'catalog' && selectedTool && (
          <ToolDetail tool={selectedTool} allTools={tools} onBack={() => setSelectedTool(null)} />
        )}

        {activeView === 'catalog' && !selectedTool && (
          <section>
            <header className="mb-6">
              <h1 className="text-2xl font-bold text-slate-800">Catálogo de Ferramentas Contratadas</h1>
              <p className="text-sm text-slate-500 mt-1">{tools.length} ferramentas catalogadas</p>
            </header>
            <SearchEngine filters={filters} onFiltersChange={handleFiltersChange} resultCount={filteredTools.length} />
            <ToolList tools={pagedTools} loading={loading} onViewDetail={setSelectedTool} />
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                <span className="text-sm text-slate-500">
                  Página {currentPage} de {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Anterior
                  </button>
                  {getPageItems(currentPage, totalPages).map((item, idx) =>
                    typeof item === 'string'
                      ? <span key={`ell-${idx}`} className="px-1 text-slate-400 text-sm select-none">…</span>
                      : <button
                          key={item}
                          onClick={() => setCurrentPage(item)}
                          className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${
                            currentPage === item ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {item}
                        </button>
                  )}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Próxima
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {activeView === 'recommender' && (
          <section>
            <ToolRecommender tools={tools} />
          </section>
        )}

{activeView === 'add' && (
          <section>
            <ToolForm onSubmit={handleAddTool} />
          </section>
        )}

      </main>
    </div>
  )
}
