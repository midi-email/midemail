import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { useAuth } from '../../context/auth-context'
import { useLayout } from '../../context/layout-context'
import { api } from '../../lib/api'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { oneDark } from '@codemirror/theme-one-dark'
import {
  ArrowLeft,
  Code2,
  Eye,
  Check,
  Loader2,
  Save,
  Image as ImageIcon,
  Trash2,
  Settings,
  History,
  X,
  RotateCcw,
  FileCode2,
  FileText,
  Bot,
  Monitor,
  Tablet,
  Smartphone,
  Globe,
  RotateCw,
  MoreHorizontal,
} from 'lucide-react'

const FILE_TYPES = [
  { key: 'site', label: 'HTML', icon: FileCode2 },
  { key: 'sitemap', label: 'Sitemap', icon: FileText },
  { key: 'robots', label: 'Robots', icon: Bot },
]

const PREVIEW_SIZES = [
  { key: 'full', label: 'Desktop', icon: Monitor, width: '100%' },
  { key: 'md', label: 'Tablet', icon: Tablet, width: '768px' },
  { key: 'sm', label: 'Mobile', icon: Smartphone, width: '375px' },
]

function relativeTime(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Version History Panel ──
function VersionHistoryPanel({ versions, activeVersionId, loading, onRestore, onClose }) {
  return (
    <div className="flex h-full w-full sm:w-72 flex-col border-l border-white/10 bg-slate-950/80 absolute inset-y-0 right-0 z-10 sm:static sm:z-auto">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 px-3">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <History className="h-3.5 w-3.5 text-slate-400" />
          Versions
        </div>
        <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-white/5 hover:text-white transition">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
          </div>
        ) : versions.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-600">No versions saved yet</p>
        ) : (
          <div className="p-1.5 space-y-0.5">
            {versions.map((v) => {
              const isCurrent = v.id === activeVersionId
              return (
                <div
                  key={v.id}
                  className={`group rounded-lg px-3 py-2.5 transition ${
                    isCurrent ? 'bg-blue-600/10 border border-blue-500/20' : 'hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-white">v{v.version}</span>
                        {isCurrent && (
                          <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-blue-400 uppercase tracking-wide">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {v.label || relativeTime(v.created_at)}
                      </p>
                      {v.label && (
                        <p className="text-[10px] text-slate-600 mt-0.5">{relativeTime(v.created_at)}</p>
                      )}
                    </div>
                    {!isCurrent && (
                      <button
                        onClick={() => onRestore(v)}
                        className="shrink-0 rounded-md bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-white/10 hover:text-white"
                        title="Restore this version"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 text-[10px] text-slate-600">
                    {v.code_size > 0 ? `${(v.code_size / 1024).toFixed(1)} KB` : '—'}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default function SiteEditor() {
  const { siteId } = useParams()
  const navigate = useNavigate()
  const { user, session } = useAuth()
  const layout = useLayout()

  const [site, setSite] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [mode, setMode] = useState('code')

  // File type: site | sitemap | robots
  const [fileType, setFileType] = useState('site')

  // Per-file-type state: { site: { code, savedCode, versionId }, ... }
  const [files, setFiles] = useState({
    site: { code: '', savedCode: '', versionId: null },
    sitemap: { code: '', savedCode: '', versionId: null },
    robots: { code: '', savedCode: '', versionId: null },
  })

  // Preview breakpoint
  const [previewSize, setPreviewSize] = useState('full')

  // Preview routing
  const iframeRef = useRef(null)
  const [previewRoute, setPreviewRoute] = useState('/')
  const [previewRouteInput, setPreviewRouteInput] = useState('/')

  // Inline name editing
  const [editingName, setEditingName] = useState(false)
  const [nameValue, setNameValue] = useState('')
  const nameInputRef = useRef(null)

  // Inline slug editing
  const [editingSlug, setEditingSlug] = useState(false)
  const [slugValue, setSlugValue] = useState('')
  const slugInputRef = useRef(null)

  // Delete confirmation
  const [showDelete, setShowDelete] = useState(false)
  const [deleteConfirming, setDeleteConfirming] = useState(false)

  // Version history
  const [showVersions, setShowVersions] = useState(false)
  const [versions, setVersions] = useState([])
  const [versionsLoading, setVersionsLoading] = useState(false)

  // Current file's state
  const currentFile = files[fileType]
  const code = currentFile.code
  const savedCode = currentFile.savedCode
  const versionId = currentFile.versionId
  const hasUnsaved = code !== savedCode

  function updateFile(type, updates) {
    setFiles((prev) => ({ ...prev, [type]: { ...prev[type], ...updates } }))
  }

  // ── Set layout context ──
  useEffect(() => {
    layout.setFullscreen(true)
    layout.setChatSiteId(siteId)
    return () => {
      layout.setFullscreen(false)
      layout.setChatSiteId(null)
      layout.setChatSite(null)
    }
  }, [siteId])

  useEffect(() => {
    return layout.registerCodeUpdate((newCode) => {
      updateFile('site', { code: newCode, savedCode: newCode })
    })
  }, [])

  useEffect(() => {
    if (site) layout.setChatSite(site)
  }, [site])

  // Listen for navigation events posted from within the preview iframe
  useEffect(() => {
    function onMessage(e) {
      if (!e.data) return
      if (e.data.type === '__wc_nav__') {
        const route = e.data.route || '/'
        setPreviewRoute(route)
        setPreviewRouteInput(route)
      } else if (e.data.type === '__wc_external__') {
        // Open external links from the parent to bypass sandbox restrictions
        window.open(e.data.url, '_blank', 'noopener,noreferrer')
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Reset route when the code changes (new page loaded)
  useEffect(() => {
    setPreviewRoute('/')
    setPreviewRouteInput('/')
  }, [files.site.savedCode])

  // Injects a comprehensive navigation interceptor as the very first script in <head>.
  // It blocks ALL link clicks and location changes, reporting them via postMessage instead:
  //   __wc_nav__      → internal route changed (relative href, pushState, hashchange)
  //   __wc_external__ → external URL the parent should open in a new tab
  // It also listens for __wc_goto__ from the parent to navigate programmatically.
  function injectRouterInterceptor(html) {
    const script = [
      '<script>;(function(){',
      'function nav(r){try{parent.postMessage({type:"__wc_nav__",route:r},"*")}catch(e){}}',
      'function ext(u){try{parent.postMessage({type:"__wc_external__",url:u},"*")}catch(e){}}',
      'function isExt(h){return h.startsWith("http:")||h.startsWith("https:")||h.startsWith("//")||h.startsWith("mailto:")||h.startsWith("tel:");}',
      'function firePopstate(p){try{window.dispatchEvent(new PopStateEvent("popstate",{state:{path:p}}))}catch(e){}}',
      'document.addEventListener("click",function(e){',
      '  var a=e.target.closest("a[href]");if(!a)return;',
      '  var h=a.getAttribute("href");if(!h)return;',
      '  e.preventDefault();e.stopPropagation();',
      '  if(isExt(h)){ext(h);}',
      '  else if(h.charAt(0)==="#"){try{location.hash=h;}catch(x){}nav(location.hash||h);}',
      '  else{firePopstate(h);nav(h);}',
      '},true);',
      'window.addEventListener("hashchange",function(){nav(location.hash||"/");});',
      'window.addEventListener("message",function(e){',
      '  if(!e.data||e.data.type!=="__wc_goto__")return;',
      '  var r=e.data.route||"/";',
      '  if(r.charAt(0)==="#"){try{location.hash=r;}catch(x){}nav(r);}',
      '  else{firePopstate(r);nav(r);}',
      '});',
      'setTimeout(function(){nav(location.hash||"/");},0);',
      '})();<' + '/script>',
    ].join('\n')
    // Use a replacer function so special $ characters in `script` are never
    // misinterpreted as regex replacement patterns.
    if (/<head[^>]*>/i.test(html)) {
      return html.replace(/<head[^>]*>/i, (tag) => tag + script)
    }
    return script + html
  }

  function navigatePreviewTo(route) {
    const r = route.trim() || '/'
    setPreviewRoute(r)
    setPreviewRouteInput(r)
    iframeRef.current?.contentWindow?.postMessage({ type: '__wc_goto__', route: r }, '*')
  }

  // ── Load site + all active versions ──
  useEffect(() => {
    if (!siteId) return
    loadSite()
  }, [siteId, session])

  async function loadSite() {
    setLoading(true)
    try {
      const siteData = await api(`/sites/${siteId}`, { token: session?.access_token })
      setSite(siteData)
      setNameValue(siteData.name)
      setSlugValue(siteData.slug)

      const activeVersions = await api(`/sites/${siteId}/versions`, {
        params: { active_only: 'true' },
        token: session?.access_token,
      })

      const newFiles = { ...files }
      for (const v of Array.isArray(activeVersions) ? activeVersions : []) {
        newFiles[v.type] = {
          code: v.code || '',
          savedCode: v.code || '',
          versionId: v.id,
        }
      }
      setFiles(newFiles)
    } catch (err) {
      console.error('Failed to load site:', err)
    } finally {
      setLoading(false)
    }
  }

  // ── Save code ──
  const handleSave = useCallback(async () => {
    if (!versionId || code === savedCode) return
    setSaving(true)
    try {
      await api(`/sites/${siteId}/versions/${versionId}`, {
        method: 'PUT',
        body: { code },
        token: session?.access_token,
      })
      updateFile(fileType, { savedCode: code })
    } catch (err) {
      console.error('Failed to save:', err)
    } finally {
      setSaving(false)
    }
  }, [siteId, versionId, code, savedCode, fileType, session])

  // Ctrl/Cmd+S
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSave])

  // ── Version history ──
  async function loadVersions() {
    setVersionsLoading(true)
    try {
      const data = await api(`/sites/${siteId}/versions`, {
        params: { type: fileType },
        token: session?.access_token,
      })
      setVersions(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load versions:', err)
    } finally {
      setVersionsLoading(false)
    }
  }

  function handleToggleVersions() {
    if (showVersions) {
      setShowVersions(false)
    } else {
      setShowVersions(true)
      loadVersions()
    }
  }

  // Reload versions when file type changes while panel is open
  useEffect(() => {
    if (showVersions) loadVersions()
  }, [fileType])

  async function handleRestoreVersion(version) {
    try {
      const data = await api(`/sites/${siteId}/versions/${version.id}`, {
        token: session?.access_token,
      })

      await api(`/sites/${siteId}/versions/${version.id}/restore`, {
        method: 'POST',
        token: session?.access_token,
      })

      updateFile(fileType, {
        code: data.code || '',
        savedCode: data.code || '',
        versionId: version.id,
      })

      loadVersions()
    } catch (err) {
      console.error('Failed to restore version:', err)
    }
  }

  // ── Name / Slug / Delete handlers ──
  async function handleNameSave() {
    if (!nameValue.trim() || nameValue.trim() === site?.name) {
      setEditingName(false)
      setNameValue(site?.name || '')
      return
    }
    try {
      await api(`/sites/${siteId}`, {
        method: 'PUT',
        body: { name: nameValue.trim() },
        token: session?.access_token,
      })
      setSite((s) => ({ ...s, name: nameValue.trim() }))
    } catch (err) {
      console.error('Failed to update name:', err)
      setNameValue(site?.name || '')
    }
    setEditingName(false)
  }

  async function handleSlugSave() {
    const clean = slugValue.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')
    if (!clean || clean === site?.slug) {
      setEditingSlug(false)
      setSlugValue(site?.slug || '')
      return
    }
    try {
      await api(`/sites/${siteId}`, {
        method: 'PUT',
        body: { slug: clean },
        token: session?.access_token,
      })
      setSite((s) => ({ ...s, slug: clean }))
      setSlugValue(clean)
    } catch (err) {
      console.error('Failed to update slug:', err)
      setSlugValue(site?.slug || '')
    }
    setEditingSlug(false)
  }

  async function handleDeleteSite() {
    setDeleteConfirming(true)
    try {
      await api(`/sites/${siteId}`, {
        method: 'DELETE',
        token: session?.access_token,
      })
      navigate('/admin/sites')
    } catch (err) {
      console.error('Failed to delete site:', err)
      setDeleteConfirming(false)
      setShowDelete(false)
    }
  }

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus()
      nameInputRef.current.select()
    }
  }, [editingName])

  useEffect(() => {
    if (editingSlug && slugInputRef.current) {
      slugInputRef.current.focus()
      slugInputRef.current.select()
    }
  }, [editingSlug])

  // ── Loading / Not found states ──
  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!site) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-white">
        <p className="text-slate-400 mb-4">Site not found</p>
        <button
          onClick={() => navigate('/admin/sites')}
          className="text-blue-400 hover:text-blue-300 text-sm"
        >
          Back to Sites
        </button>
      </div>
    )
  }

  // ── More menu for secondary toolbar actions (mobile) ──
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const moreMenuRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) setShowMoreMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // ── Toolbar (portalled into global topbar) ──
  const toolbarContent = (
    <>
      {/* Back */}
      <button
        onClick={() => navigate('/admin/sites')}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white shrink-0"
        title="Back to Sites"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="h-5 w-px bg-white/10 shrink-0 hidden sm:block" />

      {/* Site Name + Slug */}
      <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
        {editingName ? (
          <input
            ref={nameInputRef}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleNameSave()
              if (e.key === 'Escape') { setEditingName(false); setNameValue(site.name) }
            }}
            onBlur={handleNameSave}
            className="rounded-md border border-blue-500/50 bg-white/5 px-2 py-1 text-sm font-semibold text-white outline-none focus:ring-1 focus:ring-blue-500 max-w-[140px] sm:max-w-[200px]"
          />
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="group flex items-center gap-1 rounded-md px-1.5 py-1 text-sm font-semibold text-white transition hover:bg-white/5 truncate max-w-[120px] sm:max-w-[200px]"
            title="Click to rename"
          >
            <span className="truncate">{site.name}</span>
            <Check className="h-3 w-3 text-slate-600 opacity-0 group-hover:opacity-100 transition shrink-0" />
          </button>
        )}
        {editingSlug ? (
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-xs text-slate-500 font-mono">/</span>
            <input
              ref={slugInputRef}
              value={slugValue}
              onChange={(e) => setSlugValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSlugSave()
                if (e.key === 'Escape') { setEditingSlug(false); setSlugValue(site.slug) }
              }}
              onBlur={handleSlugSave}
              className="rounded border border-blue-500/50 bg-white/5 px-1.5 py-0.5 text-xs font-mono text-slate-300 outline-none focus:ring-1 focus:ring-blue-500 w-28"
            />
          </div>
        ) : (
          <button
            onClick={() => setEditingSlug(true)}
            className="hidden sm:block text-xs text-slate-500 font-mono truncate hover:text-blue-400 transition"
            title="Click to edit slug"
          >
            /{site.slug}
          </button>
        )}
      </div>

      {/* Code / Preview toggle */}
      <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/5 p-0.5 shrink-0">
        <button
          onClick={() => setMode('code')}
          className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
            mode === 'code'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Code</span>
        </button>
        <button
          onClick={() => setMode('preview')}
          className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
            mode === 'preview'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Preview</span>
        </button>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={!hasUnsaved || saving}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition shrink-0 ${
          hasUnsaved
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-white/5 text-slate-500 cursor-default'
        }`}
      >
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">{saving ? 'Saving...' : hasUnsaved ? 'Save' : 'Saved'}</span>
      </button>

      {/* Desktop-only secondary actions */}
      <div className="h-5 w-px bg-white/10 shrink-0 hidden md:block" />

      <button
        onClick={handleToggleVersions}
        className={`hidden md:flex rounded-lg p-1.5 transition ${
          showVersions
            ? 'bg-violet-600/10 text-violet-400'
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`}
        title="Version History"
      >
        <History className="h-5 w-5" />
      </button>

      <button
        onClick={() => navigate(`/admin/sites/${siteId}/files`)}
        className="hidden md:flex rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
        title="Files"
      >
        <ImageIcon className="h-5 w-5" />
      </button>

      <button
        onClick={() => navigate(`/admin/sites/${siteId}/settings`)}
        className="hidden md:flex rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
        title="Settings"
      >
        <Settings className="h-5 w-5" />
      </button>

      <button
        onClick={() => setShowDelete(true)}
        className="hidden md:flex rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        title="Delete site"
      >
        <Trash2 className="h-5 w-5" />
      </button>

      {/* Mobile: "more" menu for secondary actions */}
      <div className="relative md:hidden shrink-0" ref={moreMenuRef}>
        <button
          onClick={() => setShowMoreMenu((o) => !o)}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
          title="More actions"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
        {showMoreMenu && (
          <div className="absolute right-0 top-full z-50 mt-1.5 w-48 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl">
            <div className="p-1">
              <button
                onClick={() => { setShowMoreMenu(false); handleToggleVersions() }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <History className="h-4 w-4" /> Versions
              </button>
              <button
                onClick={() => { setShowMoreMenu(false); navigate(`/admin/sites/${siteId}/files`) }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <ImageIcon className="h-4 w-4" /> Files
              </button>
              <button
                onClick={() => { setShowMoreMenu(false); navigate(`/admin/sites/${siteId}/settings`) }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <Settings className="h-4 w-4" /> Settings
              </button>
              <button
                onClick={() => { setShowMoreMenu(false); setShowDelete(true) }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )

  return (
    <>
      {layout.toolbarNode && createPortal(toolbarContent, layout.toolbarNode)}

      {/* Delete Modal */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !deleteConfirming && setShowDelete(false)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Delete "{site.name}"?</h3>
                <p className="text-xs text-slate-400">All code, versions, and data will be permanently deleted.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDelete(false)}
                disabled={deleteConfirming}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSite}
                disabled={deleteConfirming}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleteConfirming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main editor area */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Editor / Preview */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {mode === 'code' ? (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* File type tabs */}
              <div className="shrink-0 flex items-center gap-0.5 border-b border-white/10 bg-slate-950/60 px-2 py-1">
                {FILE_TYPES.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setFileType(key)}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                      fileType === key
                        ? 'bg-white/10 text-white'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                    {files[key].code !== files[key].savedCode && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    )}
                  </button>
                ))}
              </div>

              <CodeMirror
                key={fileType}
                value={code}
                onChange={(val) => updateFile(fileType, { code: val })}
                extensions={[html()]}
                theme={oneDark}
                height="100%"
                className="flex-1 text-sm [&_.cm-editor]:!h-full [&_.cm-scroller]:!h-full"
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/50">
              {/* Preview toolbar: size controls + URL bar */}
              <div className="shrink-0 flex flex-col border-b border-white/5 bg-slate-950/50">
                <div className="flex items-center justify-center gap-1 py-1.5 px-3">
                  {PREVIEW_SIZES.map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setPreviewSize(key)}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        previewSize === key
                          ? 'bg-white/10 text-white'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={label}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                {fileType === 'site' && (
                  <div className="flex items-center gap-2 px-3 pb-2">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <form
                      className="flex flex-1 items-center gap-1.5"
                      onSubmit={(e) => {
                        e.preventDefault()
                        navigatePreviewTo(previewRouteInput)
                      }}
                    >
                      <input
                        value={previewRouteInput}
                        onChange={(e) => setPreviewRouteInput(e.target.value)}
                        onBlur={() => navigatePreviewTo(previewRouteInput)}
                        spellCheck={false}
                        className="flex-1 rounded-md bg-white/5 border border-white/8 px-2.5 py-1 text-xs text-slate-200 placeholder-slate-600 font-mono focus:outline-none focus:border-white/20 focus:bg-white/8 transition"
                        placeholder="/"
                      />
                      <button
                        type="button"
                        onClick={() => navigatePreviewTo(previewRouteInput)}
                        title="Go"
                        className="rounded-md p-1 text-slate-500 hover:text-slate-300 hover:bg-white/5 transition"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Preview iframe */}
              <div className="flex-1 flex items-start justify-center overflow-auto p-4">
                <div
                  className="h-full bg-white rounded-lg shadow-2xl shadow-black/40 transition-all duration-300 overflow-hidden"
                  style={{
                    width: PREVIEW_SIZES.find((s) => s.key === previewSize)?.width || '100%',
                    maxWidth: '100%',
                  }}
                >
                  {fileType === 'site' ? (
                    <iframe
                      ref={iframeRef}
                      srcDoc={injectRouterInterceptor(code)}
                      title="Preview"
                      className="h-full w-full"
                      sandbox="allow-scripts"
                    />
                  ) : (
                    <pre className="h-full w-full overflow-auto p-4 text-xs text-slate-800 font-mono whitespace-pre-wrap">
                      {code || (fileType === 'sitemap' ? '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>' : 'User-agent: *\nAllow: /')}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Version history panel */}
        {showVersions && (
          <VersionHistoryPanel
            versions={versions}
            activeVersionId={versionId}
            loading={versionsLoading}
            onRestore={handleRestoreVersion}
            onClose={() => setShowVersions(false)}
          />
        )}
      </div>
    </>
  )
}
