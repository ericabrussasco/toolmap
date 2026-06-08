/**
 * Cliente Supabase para o ToolCatalog OS
 *
 * CONFIGURAÇÃO:
 * 1. Acesse https://app.supabase.com e crie um novo projeto (ou abra um existente).
 * 2. Vá em Settings → API.
 * 3. Copie a "Project URL" e a "anon/public key".
 * 4. Crie um arquivo .env na raiz do projeto (copie .env.example) e preencha:
 *      VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
 *      VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANONIMA
 *
 * SCHEMA SQL (rode no SQL Editor do Supabase):
 * ─────────────────────────────────────────────
 * create table public.tools (
 *   id          uuid primary key default gen_random_uuid(),
 *   name        text not null,
 *   description text not null,
 *   category    text not null,
 *   budget      text not null check (budget in ('free','freemium','paid')),
 *   complexity  text not null check (complexity in ('beginner','intermediate','advanced')),
 *   url         text not null,
 *   tags        text[] default '{}',
 *   logo_url    text,
 *   created_at  timestamptz default now()
 * );
 *
 * -- Row Level Security (RLS) — leitura pública, escrita autenticada
 * alter table public.tools enable row level security;
 *
 * create policy "Qualquer um pode ler ferramentas"
 *   on public.tools for select using (true);
 *
 * create policy "Usuários autenticados podem inserir"
 *   on public.tools for insert
 *   with check (auth.role() = 'authenticated');
 * ─────────────────────────────────────────────
 */

import { createClient } from '@supabase/supabase-js'
import type { Tool } from '../types/tool'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// ── Helpers de acesso ao banco ──────────────────────────────────────────────

function getClient() {
  if (!supabase) throw new Error('Supabase não configurado')
  return supabase
}

export async function fetchTools(): Promise<Tool[]> {
  const db = getClient()
  const { data, error } = await db
    .from('tools')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Tool[]
}

export async function insertTool(tool: Omit<Tool, 'id' | 'created_at'>): Promise<Tool> {
  const db = getClient()
  const { data, error } = await db
    .from('tools')
    .insert(tool)
    .select()
    .single()

  if (error) throw error
  return data as Tool
}

export async function deleteTool(id: string): Promise<void> {
  const db = getClient()
  const { error } = await db.from('tools').delete().eq('id', id)
  if (error) throw error
}
