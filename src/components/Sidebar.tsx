import { useState } from 'react'
import { LayoutGrid, PlusCircle, Menu, X, Sparkles, LayoutDashboard } from 'lucide-react'

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
}

interface SidebarProps {
  activeView: string
  onNavigate: (view: string) => void
}

const navItems: NavItem[] = [
  { id: 'dashboard',   label: 'Visão Geral',             icon: <LayoutDashboard size={18} /> },
  { id: 'catalog',     label: 'Catálogo',                icon: <LayoutGrid size={18} /> },
  { id: 'recommender', label: 'Recomendador',            icon: <Sparkles size={18} /> },
  { id: 'add',         label: 'Sugerir Nova Ferramenta', icon: <PlusCircle size={18} /> },
]

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const NavLinks = () => (
    <nav className="flex flex-col gap-1 mt-2">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => { onNavigate(item.id); setMobileOpen(false) }}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left
            ${activeView === item.id
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen overflow-y-auto px-3 py-5">
        <div className="flex items-center gap-2 px-2 mb-6">
          <img src="/logo.svg" alt="ToolMap" className="w-7 h-7 rounded-md shrink-0" />
          <span className="font-bold text-slate-800 tracking-tight">
            Tool<span className="text-brand-600">Map</span>
          </span>
        </div>
        <NavLinks />
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="ToolMap" className="w-6 h-6 rounded-md shrink-0" />
          <span className="font-bold text-sm">
            Tool<span className="text-brand-600">Map</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
          aria-label="Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/20"
            onClick={() => setMobileOpen(false)}
          />
          <div className="md:hidden fixed top-14 left-0 right-0 z-50 bg-white border-b border-slate-200 px-4 py-3 shadow-xl">
            <NavLinks />
          </div>
        </>
      )}
    </>
  )
}
