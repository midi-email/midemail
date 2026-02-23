import { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { LayoutProvider, useLayout } from '../context/layout-context'
import ChatDrawer from '../components/editor/chat-drawer'
import {
  Globe,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  User,
  Home,
  BarChart3,
  Users,
  CreditCard,
  Building2,
  PanelRightOpen,
  PanelRightClose,
  Mail,
  Check,
  Plus,
  LayoutGrid,
  Search,
  List,
} from 'lucide-react'

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="32" height="32" className="text-blue-500">
      <path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="currentColor" />
      <path d="M100 40 L100 160 M45 70 L155 130 M155 70 L45 130" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="100" r="20" fill="white" />
    </svg>
  )
}

const navItems = [
  { to: '/admin', label: 'Home', icon: Home, end: true },
  { to: '/admin/sites', label: 'Sites', icon: LayoutGrid },
  {
    label: 'Domains', icon: Globe, prefix: '/admin/domains',
    children: [
      { to: '/admin/domains/search', label: 'Search', icon: Search },
      { to: '/admin/domains/list', label: 'My Domains', icon: List },
      { to: '/admin/domains/contacts', label: 'Contacts', icon: Users },
      { to: '/admin/domains/settings', label: 'Settings', icon: Settings },
    ],
  },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/forms', label: 'Forms', icon: Mail },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/billing', label: 'Billing', icon: CreditCard },
]

function NavGroup({ item, onClose }) {
  const location = useLocation()
  const isActive = location.pathname.startsWith(item.prefix)
  const [expanded, setExpanded] = useState(isActive)

  useEffect(() => {
    if (isActive) setExpanded(true)
  }, [isActive])

  const Icon = item.icon

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-blue-600/10 text-blue-400'
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
      </button>

      {expanded && (
        <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/[0.06] pl-3">
          {item.children.map(({ to, label, icon: ChildIcon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive: childActive }) =>
                `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  childActive
                    ? 'text-blue-400'
                    : 'text-slate-500 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <ChildIcon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

function OrgSwitcher() {
  const { orgs, currentOrg, switchOrg } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (!currentOrg) return null

  const initials = (currentOrg.name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="relative px-3 pb-1" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/5"
      >
        {currentOrg.logo_url ? (
          <img src={currentOrg.logo_url} alt="" className="h-7 w-7 rounded-lg object-cover shrink-0" />
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-[10px] font-bold text-white shrink-0">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-white leading-tight">{currentOrg.name}</p>
          <p className="text-[10px] text-slate-500 capitalize">{currentOrg.role}</p>
        </div>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-3 right-3 bottom-full z-50 mb-1 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl">
          <div className="max-h-64 overflow-y-auto p-1.5">
            {orgs.map((org) => {
              const isActive = org.id === currentOrg.id
              const oi = (org.name || '?').split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2)
              return (
                <button
                  key={org.id}
                  onClick={() => {
                    switchOrg(org)
                    setOpen(false)
                    navigate('/admin')
                    window.location.reload()
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    isActive ? 'bg-blue-600/10 text-blue-400' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {org.logo_url ? (
                    <img src={org.logo_url} alt="" className="h-6 w-6 rounded-md object-cover shrink-0" />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.06] text-[9px] font-bold text-slate-400 shrink-0">
                      {oi}
                    </div>
                  )}
                  <span className="flex-1 truncate">{org.name}</span>
                  {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-blue-400" />}
                </button>
              )
            })}
          </div>
          <div className="border-t border-white/[0.06] p-1.5">
            <button
              onClick={() => {
                setOpen(false)
                navigate('/admin/new-org')
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <Plus className="h-4 w-4 shrink-0" />
              Create organization
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-slate-950
          transition-transform duration-200 ease-in-out
          lg:static lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo area */}
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-5">
          <NavLink to="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-lg font-bold text-white">WebCrft</span>
          </NavLink>
          <button onClick={onClose} className="text-slate-400 hover:text-white lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) =>
            item.children ? (
              <NavGroup key={item.label} item={item} onClose={onClose} />
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600/10 text-blue-400'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 py-2.5 space-y-0.5">
          <div className="px-3">
            <NavLink
              to="/admin/organization"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600/10 text-blue-400'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Building2 className="h-4.5 w-4.5 shrink-0" />
              Organization
            </NavLink>
          </div>
          <OrgSwitcher />
        </div>
      </aside>
    </>
  )
}

function UserDropdown() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'User'
  const displayEmail = user?.email || ''

  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleSignOut = async () => {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition hover:bg-white/5"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
          {initials}
        </div>
        <span className="hidden text-sm font-medium text-slate-300 md:block">{displayName}</span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-sm font-medium text-white truncate">{displayName}</p>
            <p className="text-xs text-slate-400 truncate">{displayEmail}</p>
          </div>
          <div className="p-1.5">
            <button
              onClick={() => { setOpen(false); navigate('/admin/profile') }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <User className="h-4 w-4" />
              Profile
            </button>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function InnerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const {
    chatOpen, setChatOpen,
    chatSiteId, chatSite,
    fullscreen, hideChat,
    toolbarRefCallback,
    handleCodeUpdate,
  } = useLayout()

  return (
    <div className="flex h-screen bg-slate-950 font-sans text-white antialiased">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-slate-950/80 px-4 backdrop-blur-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Toolbar portal slot — child pages (e.g. SiteEditor) inject items here */}
          <div ref={toolbarRefCallback} className="flex flex-1 items-center gap-3 min-w-0" />

          {/* Chat toggle (hidden on pages that manage their own chat) */}
          {!hideChat && (
            <>
              <button
                onClick={() => setChatOpen((o) => !o)}
                className={`rounded-lg p-1.5 transition ${
                  chatOpen
                    ? 'bg-violet-600/10 text-violet-400'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
                title={chatOpen ? 'Close AI Chat' : 'Open AI Chat'}
              >
                {chatOpen ? <PanelRightClose className="h-5 w-5" /> : <PanelRightOpen className="h-5 w-5" />}
              </button>

              <div className="h-5 w-px bg-white/10" />
            </>
          )}

          <UserDropdown />
        </header>

        {/* Main area: content + chat panel */}
        <div className="flex flex-1 overflow-hidden">
          <main className={`flex-1 ${fullscreen ? 'flex flex-col overflow-hidden' : 'overflow-y-auto p-4 sm:p-6 lg:p-8'}`}>
            <Outlet />
          </main>

          {/* Desktop chat panel — inline sidebar */}
          {!hideChat && chatOpen && (
            <div className="hidden lg:flex w-96 shrink-0 border-l border-white/10 flex-col">
              <ChatDrawer
                siteId={chatSiteId}
                site={chatSite}
                onCodeUpdate={handleCodeUpdate}
              />
            </div>
          )}

          {/* Mobile chat panel — slide-over overlay */}
          {!hideChat && chatOpen && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setChatOpen(false)} />
              <div className="absolute inset-0 flex flex-col bg-slate-950 shadow-2xl sm:left-auto sm:w-full sm:max-w-md">
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 px-3 sm:hidden">
                  <span className="text-xs font-medium text-slate-400">AI Chat</span>
                  <button
                    onClick={() => setChatOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">
                  <ChatDrawer
                    siteId={chatSiteId}
                    site={chatSite}
                    onCodeUpdate={handleCodeUpdate}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function MainLayout() {
  return (
    <LayoutProvider>
      <InnerLayout />
    </LayoutProvider>
  )
}
