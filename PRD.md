# PRD — ToolMap
**Product Requirements Document**
Versão 1.1 | Junho 2026

---

## Histórico de Versões

| Versão | Data | Alterações |
|---|---|---|
| 1.0 | Jun 2026 | Versão inicial — Catálogo, Busca, Recomendador, Sugerir Ferramenta |
| 1.1 | Jun 2026 | Adição: Dashboard de Visão Geral, Página de Detalhe, Licenças, Renovações, Focal, Sobreposições, Badge Novo, Badge Em Avaliação, Documentação Interna |

---

## 1. Visão Geral do Produto

**ToolMap** é uma plataforma interna de catalogação, descoberta e governança de ferramentas digitais contratadas pela empresa. Permite que colaboradores consultem o portfólio homologado, descubram qual ferramenta atende sua necessidade, solicitem a adoção de novas ferramentas de forma estruturada e que gestores acompanhem o portfólio com visibilidade de custos, licenças e contratos.

---

## 2. Problema

Empresas em crescimento acumulam dezenas de ferramentas SaaS contratadas por diferentes áreas, sem visibilidade centralizada. Isso gera:

- **Redundância de contratos**: áreas contratam ferramentas similares sem saber que outra área já usa algo equivalente.
- **Baixa adoção**: colaboradores desconhecem ferramentas disponíveis e resolvem problemas de forma manual ou ineficiente.
- **Gastos não auditados**: compras de software acontecem sem processo formal de avaliação ou aprovação.
- **Falta de responsabilidade**: não há clareza sobre qual área é dona de cada ferramenta ou quem é o ponto de contato.
- **Renovações surpresa**: contratos vencem sem antecedência de revisão ou negociação.
- **Licenças mal dimensionadas**: não há visibilidade de quantas licenças estão disponíveis ou esgotadas.
- **Decisões desinformadas**: solicitações de novas ferramentas chegam sem contexto de custo, justificativa ou verificação do catálogo existente.

---

## 3. Objetivos do Produto

| Objetivo | Métrica de Sucesso |
|---|---|
| Centralizar o portfólio de ferramentas contratadas | 100% das ferramentas ativas catalogadas |
| Reduzir contratações redundantes | Queda de ≥ 20% em compras duplicadas em 6 meses |
| Aumentar adoção de ferramentas existentes | ≥ 30% dos acessos ao ToolMap resultam em uso de ferramenta já homologada |
| Estruturar o processo de solicitação de novas ferramentas | 100% das solicitações passam pelo formulário de sugestão |
| Reduzir tempo de resposta a pedidos de ferramenta | Triagem < 5 dias úteis com contexto completo via formulário |
| Antecipar renovações de contrato | Gestores avisados com ≥ 30 dias de antecedência via dashboard |
| Controlar utilização de licenças | Alertas visuais quando utilização ≥ 90% |

---

## 4. Público-Alvo

### 4.1 Usuários Primários

| Perfil | Necessidade Principal |
|---|---|
| **Colaborador geral** | Descobrir se já existe ferramenta que resolve seu problema |
| **Gestor de área** | Entender quais ferramentas seu time usa, quanto custam e quando renovam |
| **Novo colaborador** | Onboarding: conhecer o stack de ferramentas da empresa |

### 4.2 Usuários Secundários

| Perfil | Necessidade Principal |
|---|---|
| **TI / Compras** | Auditar contratos ativos, evitar duplicidade, monitorar licenças |
| **Focal de ferramenta** | Verificar se a ferramenta sob sua responsabilidade está bem documentada |
| **Líder de produto / PMO** | Avaliar solicitações de novas ferramentas com contexto estruturado |

---

## 5. Funcionalidades do Produto

### 5.1 Dashboard de Visão Geral

**Descrição:** Painel executivo que consolida o estado do portfólio de ferramentas em uma única tela, com métricas de saúde e alertas de ação imediata.

**Requisitos funcionais:**

- RF01 — Exibir 5 cards de métricas: total de ferramentas catalogadas, gasto mensal estimado, contratos vencendo em 30 dias, licenças críticas (≥ 90% utilizadas) e ferramentas em avaliação
- RF02 — Card "Vencendo em 30 dias" exibe cor vermelha quando há contratos urgentes, slate quando nenhum
- RF03 — Card "Licenças críticas" exibe cor âmbar quando há ferramentas críticas, slate quando nenhuma
- RF04 — Card "Em avaliação" exibe ferramentas com status `is_evaluating` ativo com sub-rótulo "Avaliação times responsáveis"
- RF05 — Painel "Contratos vencendo em 60 dias" lista ferramentas com renovação iminente, ordenadas por data crescente, com destaque vermelho para ≤ 30 dias e âmbar para ≤ 60 dias
- RF06 — Painel "Licenças no limite" lista ferramentas com utilização ≥ 90%, com barra de progresso e percentual
- RF07 — Painel "Sobreposições detectadas" lista pares de ferramentas com funcionalidades similares
- RF08 — Painel "Ferramentas sem focal (pagas)" lista ferramentas pagas sem responsável designado
- RF09 — Painel "Por categoria" exibe distribuição proporcional de ferramentas por categoria com barras horizontais
- RF10 — Estimativa de gasto mensal considera apenas ferramentas com preço fixo por usuário ou licença; exclui preço variável, por transação e a consultar; nota explicativa exibida abaixo do dashboard
- RF11 — Estados vazios exibem ícone de verificação verde com mensagem positiva quando não há alertas

---

### 5.2 Catálogo de Ferramentas Contratadas

**Descrição:** Listagem paginada de todas as ferramentas homologadas e ativas na empresa.

**Requisitos funcionais:**

- RF12 — Exibir todas as ferramentas em grid responsivo (1→2→3→4 colunas)
- RF13 — Cada card exibe: nome, categoria, preço/licença, área responsável, descrição, complexidade de uso e link para a ferramenta
- RF14 — Cada categoria possui cor visual exclusiva na barra superior do card e no badge
- RF15 — Paginação de 20 ferramentas por página com navegação numérica e ellipsis para conjuntos grandes
- RF16 — Contador total de ferramentas catalogadas no cabeçalho do catálogo
- RF17 — Card exibe badge "Novo" (emerald) para ferramentas marcadas como `is_new`
- RF18 — Card exibe badge "Sobreposição" (âmbar) para ferramentas com funcionalidades similares a outras
- RF19 — Clique no card navega para a Página de Detalhe da ferramenta; link "Abrir" abre a URL da ferramenta sem navegar para o detalhe

**Atributos de cada ferramenta:**

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| Nome | Texto | Sim | Nome comercial da ferramenta |
| Categoria | Enum (13 opções) | Sim | Área funcional principal |
| Descrição | Texto | Sim | Resumo do que a ferramenta faz |
| URL | Link | Sim | Endereço de acesso à ferramenta |
| Orçamento | free / freemium / paid | Sim | Modelo de cobrança |
| Complexidade | beginner / intermediate / advanced | Sim | Curva de aprendizado |
| Valor da licença | Texto livre | Não | Ex: R$ 68/editor/mês |
| Área responsável | Texto | Não | Departamento dono da ferramenta |
| Logo | URL de imagem | Não | Logotipo para exibição no card e detalhe |
| Tags | Lista de palavras-chave | Não | Para busca textual |
| Focal (nome) | Texto | Não | Pessoa responsável pela gestão da ferramenta |
| Focal (e-mail) | E-mail | Não | Contato direto do focal |
| Licenças (total) | Inteiro | Não | Total de licenças contratadas |
| Licenças (usadas) | Inteiro | Não | Licenças atualmente em uso |
| Data de renovação | Data (YYYY-MM-DD) | Não | Vencimento do contrato |
| Sobreposições | Lista de nomes | Não | Ferramentas com funcionalidade similar |
| É nova | Booleano | Não | Exibe badge "Novo" no card |
| Em avaliação | Booleano | Não | Ferramenta em período de trial/avaliação |
| Documentação interna | URL | Não | Link para guia interno (Notion, Confluence, etc.) |

**Categorias suportadas (13):**

Analytics, Comunicação, Design, Desenvolvimento, Financeiro, Gestão de Projetos, IA & Automação, Jurídico, Marketing, Produtividade, Produto, Recursos Humanos, Outro

---

### 5.3 Busca e Filtros

**Descrição:** Mecanismo de busca em tempo real combinado com filtros por dimensão.

**Requisitos funcionais:**

- RF20 — Busca textual por nome, descrição e tags simultaneamente
- RF21 — Filtro por Orçamento (Gratuito / Pago / Todos)
- RF22 — Filtro por Categoria/Área
- RF23 — Filtro por Complexidade (Iniciante / Intermediário / Avançado / Todos)
- RF24 — Filtros combinados (AND entre dimensões)
- RF25 — Contador de resultados atualizado em tempo real
- RF26 — Botão "Limpar" visível apenas quando há filtro ativo
- RF27 — Qualquer alteração de filtro reseta a paginação para a página 1

---

### 5.4 Página de Detalhe da Ferramenta

**Descrição:** Visão completa de uma ferramenta específica, acessada a partir do card no catálogo. Consolida todas as informações operacionais e de governança em uma única tela.

**Requisitos funcionais:**

- RF28 — Cabeçalho com logo (ou inicial com cor da categoria), nome, badge "Novo" se aplicável, badges de categoria/orçamento/complexidade e botão "Acessar ferramenta"
- RF29 — Botão "Documentação interna" exibido abaixo de "Acessar ferramenta" quando `docs_url` está preenchido; abre em nova aba
- RF30 — Linha de metadados: preço/licença e área responsável
- RF31 — Descrição completa e lista de tags com ícone
- RF32 — Card "Quem contactar" com avatar (inicial), nome, cargo "Focal da ferramenta" e link mailto
- RF33 — Card "Licenças" com contador usado/total, barra de progresso colorida (verde < 70%, âmbar 70–89%, vermelho ≥ 90%) e texto de disponibilidade
- RF34 — Card "Renovação do Contrato" com data formatada em pt-BR, contagem de dias remanescentes e fundo colorido por urgência (≤ 30 dias vermelho, ≤ 60 dias âmbar, > 60 dias slate)
- RF35 — Alerta de sobreposição (fundo âmbar) com lista de ferramentas funcionalmente similares e recomendação de revisão antes de novas licenças
- RF36 — Botão "Voltar ao Catálogo" retorna à listagem preservando o contexto de navegação

---

### 5.5 Recomendador de Ferramentas

**Descrição:** Motor de recomendação que sugere até 3 ferramentas do catálogo com base no contexto declarado pelo usuário.

**Requisitos funcionais:**

- RF37 — Formulário com 4 campos: descrição do problema, tamanho do time, presença de focal e disponibilidade de orçamento
- RF38 — Campo de orçamento em R$/mês visível condicionalmente quando "Sim" é selecionado
- RF39 — Botão de submissão desabilitado enquanto formulário está incompleto
- RF40 — Retornar ranking de até 3 ferramentas com posição, justificativas e link
- RF41 — Filtro duro: sem orçamento → apenas ferramentas gratuitas
- RF42 — Filtro duro: sem focal dedicado → excluir ferramentas de complexidade avançada
- RF43 — Cada resultado exibe: posição (1ª/2ª/3ª), nome, categoria, descrição, badges e razões da indicação
- RF44 — Estado vazio quando nenhuma ferramenta atende os critérios
- RF45 — Botão "Nova busca" reseta o formulário e os resultados

**Critérios do algoritmo de scoring:**

| Sinal | Pontuação |
|---|---|
| Nome da ferramenta menciona palavra da dor | +10 |
| Palavra da dor presente nas tags | +4 por match |
| Palavra da dor presente na descrição | +3 por match |
| Palavra da dor alinhada a palavras-chave da categoria | +2 por match |
| Ferramenta gratuita | +2 |
| Orçamento informado e preço dentro do limite | +2 |
| Ferramenta freemium com orçamento disponível | +1 |
| Ferramenta paga com orçamento disponível | +1 |
| Complexidade avançada com focal disponível | +3 |
| Complexidade iniciante sem focal | +3 |
| Time pequeno (≤ 50) e ferramenta iniciante | +2 |
| Time grande (≥ 300) e ferramenta não-avançada | +2 |
| Preço excede orçamento informado | -1 |
| Sem orçamento e ferramenta paga | eliminada |
| Sem focal e ferramenta avançada | eliminada |

**Tamanhos de time suportados:** 1–50 (Pequeno) / 51–100 (Médio) / 101–300 (Grande) / 301+ (Enterprise)

---

### 5.6 Sugerir Ferramenta

**Descrição:** Formulário estruturado para solicitação de novas ferramentas, garantindo que o pedido chega com contexto completo para avaliação.

**Requisitos funcionais:**

- RF46 — Formulário dividido em 4 seções: Dados do solicitante, Sobre a ferramenta, Orçamento da área, Justificativa
- RF47 — Campos obrigatórios: e-mail, área/departamento, gestor direto, nome da ferramenta, URL, categoria, descrição, disponibilidade de orçamento, descrição da dor (mín. 10 caracteres), consulta ao catálogo e justificativa
- RF48 — Campo opcional "Link de documentação interna" na seção "Sobre a ferramenta" com hint sobre Notion/Confluence/wiki
- RF49 — Campo de valor do orçamento (R$/mês) visível condicionalmente quando "Sim" selecionado em orçamento
- RF50 — Pergunta sobre justificativa muda dinamicamente: se consultou o catálogo, pergunta por que a ferramenta existente não atende; se não consultou, pergunta por que não verificou antes
- RF51 — Botão de envio desabilitado enquanto formulário está incompleto
- RF52 — Feedback de sucesso após envio com reset automático do formulário após 4 segundos
- RF53 — Feedback de erro em caso de falha no envio

---

## 6. Navegação e Estrutura

```
ToolMap
├── Visão Geral (Dashboard)      ← view padrão de gestores
│   ├── Cards de métricas (5)
│   ├── Contratos vencendo / Por categoria
│   ├── Licenças no limite
│   └── Sobreposições / Sem focal
├── Catálogo
│   ├── Busca + Filtros
│   ├── Grid de cards (20/página, paginação)
│   └── Página de Detalhe
│       ├── Cabeçalho + botões de acesso
│       ├── Focal / Licenças / Renovação
│       └── Alerta de sobreposição
├── Recomendador
│   ├── Formulário de contexto
│   └── Resultados rankeados (até 3)
└── Sugerir Ferramenta
    ├── Dados do solicitante
    ├── Sobre a ferramenta
    ├── Orçamento da área
    └── Justificativa
```

**Layout:** Sidebar fixa à esquerda (desktop) / top bar com menu drawer (mobile, breakpoint md = 768px)

---

## 7. Identidade Visual

| Elemento | Especificação |
|---|---|
| Logo | Pino de mapa com mira de precisão, gradiente índigo→violeta |
| Cor primária (brand) | Índigo (#4f46e5) |
| Cor secundária | Violeta (#7c3aed) |
| Tipografia | Inter (400/500/600/700) |
| Bordas de card | border-slate-200, rounded-xl |

**Cores por categoria:**

| Categoria | Cor |
|---|---|
| Design | Roxo |
| Desenvolvimento | Violeta |
| Gestão de Projetos | Azul |
| Produto | Ciano |
| Recursos Humanos | Verde |
| Jurídico | Âmbar |
| Financeiro | Esmeralda |
| IA & Automação | Índigo |
| Comunicação | Sky |
| Analytics | Laranja |
| Marketing | Vermelho |
| Produtividade | Teal |

**Semântica de cores de alerta:**

| Situação | Cor |
|---|---|
| Renovação ≤ 30 dias / Licença esgotada | Vermelho |
| Renovação ≤ 60 dias / Licença ≥ 90% | Âmbar |
| Sobreposição detectada | Âmbar |
| Ferramenta nova | Esmeralda |
| Ferramenta em avaliação | Violeta |
| Estado saudável | Slate / Verde |

---

## 8. Requisitos Não-Funcionais

| Requisito | Especificação |
|---|---|
| **Performance** | Carregamento inicial < 3s; filtros, paginação e dashboard instantâneos (client-side) |
| **Responsividade** | Funcional em mobile (360px+), tablet e desktop |
| **Acessibilidade** | Contraste mínimo WCAG AA; navegação por teclado nos formulários |
| **Compatibilidade** | Chrome, Firefox, Safari, Edge — versões dos últimos 2 anos |
| **Deploy** | SPA com rewrite para `/index.html` (compatível com Vercel) |
| **Modo demo** | Funciona com dados mock quando Supabase não está configurado |

---

## 9. Stack Técnica

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Estilização | Tailwind CSS 3 |
| Banco de dados | Supabase (PostgreSQL) |
| Ícones | Lucide React |
| Deploy | Vercel |

---

## 10. Integrações e Persistência

- **Modo mock:** ativo quando `VITE_SUPABASE_URL` não está configurado; dados enriquecidos em memória via `TOOL_ENRICHMENT`
- **Modo produção:** leitura e escrita via Supabase Client com tabela `tools`
- **Variáveis de ambiente necessárias:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

---

## 11. Fora do Escopo — v1.1

- Autenticação e controle de acesso por perfil
- Workflow de aprovação de solicitações (notificações, status, SLA)
- Integração com sistemas de compras (SAP, TOTVS, etc.)
- Relatórios exportáveis (PDF, Excel) de custo por área
- Avaliações e comentários de usuários sobre ferramentas
- Comparativo side-by-side entre ferramentas
- API pública para integração com outros sistemas internos
- Alertas automáticos por e-mail para renovações

---

## 12. Roadmap Sugerido

### v1.2 — Governança e Processo
- Workflow de aprovação de sugestões (solicitante → gestor → TI/Compras)
- Status de solicitação visível ao solicitante (em análise / aprovado / recusado)
- Notificação por e-mail nas transições de status e alertas de renovação
- Campo de status da ferramenta: ativa / descontinuada / em avaliação (exibido no catálogo)

### v1.3 — Inteligência e Relatórios
- Relatório exportável de custo total por área e por categoria (CSV/PDF)
- Relatório de ferramentas sem focal designado
- Histórico de utilização de licenças ao longo do tempo
- Alerta automático (e-mail/Slack) quando utilização de licenças ≥ 80%

### v1.4 — Experiência e Integração
- Autenticação SSO (Google Workspace / Microsoft 365)
- Perfil de usuário com histórico de solicitações
- Avaliação de ferramentas (NPS interno por colaborador)
- Comparativo side-by-side entre 2 ferramentas
- Integração com Slack para notificações de renovação e aprovação

---

## 13. Premissas e Restrições

- O catálogo é gerenciado manualmente via Supabase; não há importação automática de contratos
- O recomendador opera exclusivamente sobre ferramentas já homologadas no catálogo
- A aprovação de sugestões ocorre fora da plataforma (e-mail, Slack) até implementação do v1.2
- O formulário "Sugerir Ferramenta" não cria automaticamente uma ficha no catálogo; requer aprovação prévia
- A estimativa de gasto mensal no Dashboard é aproximada: ferramentas com preço variável (por transação, percentual ou a consultar) são excluídas do cálculo

---

*Documento elaborado com base no produto desenvolvido. Última atualização: Junho 2026.*
