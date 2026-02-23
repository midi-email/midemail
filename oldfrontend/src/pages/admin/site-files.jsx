import { useState, useEffect, useRef } from 'react'
import { useParams, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  ArrowLeft,
  Upload,
  Trash2,
  Copy,
  Check,
  Loader2,
  Search,
  X,
  FileImage,
  ExternalLink,
  Grid3X3,
  List,
  Pencil,
  Lock,
  Globe,
  FolderOpen,
  ChevronRight,
  ArrowUpFromLine,
  Eye,
  File,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export default function SiteFiles() {
  const { siteId } = useParams()
  const { user, session } = useAuth()

  const [site, setSite] = useState(null)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')
  const [visibility, setVisibility] = useState('public')
  const [currentFolder, setCurrentFolder] = useState('/')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [editingAlt, setEditingAlt] = useState(null)
  const [altValue, setAltValue] = useState('')
  const [publishingId, setPublishingId] = useState(null)

  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!siteId || !user) return
    loadSiteAndFiles()
  }, [siteId, user])

  useEffect(() => {
    if (site) loadFiles()
  }, [visibility, currentFolder])

  async function loadSiteAndFiles() {
    setLoading(true)
    try {
      const siteData = await api(`/sites/${siteId}`, { token: session?.access_token })

      if (siteData) {
        setSite(siteData)
        await loadFiles()
      }
    } catch (err) {
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function loadFiles() {
    if (!siteId) return

    const data = await api(`/sites/${siteId}/files`, {
      token: session?.access_token,
      params: { visibility },
    })
    setFiles(Array.isArray(data) ? data : (data?.files ?? []))
  }

  async function handleUpload(e) {
    const uploadFiles = Array.from(e.target.files || [])
    if (!uploadFiles.length || !session?.access_token) return

    setUploading(true)
    try {
      for (const file of uploadFiles) {
        const formData = new FormData()
        formData.append('file', file)

        const params = new URLSearchParams({
          site_id: siteId,
          visibility,
          folder: currentFolder,
        })

        const res = await fetch(`${API_URL}/storage/upload?${params}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: formData,
        })

        if (!res.ok) {
          console.error('Upload failed:', await res.text())
          continue
        }
      }
      await loadFiles()
    } catch (err) {
      console.error('Upload error:', err)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`${API_URL}/storage/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (!res.ok) {
        console.error('Delete failed:', await res.text())
        return
      }
      setFiles((prev) => prev.filter((f) => f.id !== deleteTarget.id))
    } catch (err) {
      console.error('Delete error:', err)
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  async function handlePublish(file) {
    setPublishingId(file.id)
    try {
      const res = await fetch(`${API_URL}/storage/${file.id}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (res.ok) {
        await loadFiles()
      } else {
        console.error('Publish failed:', await res.text())
      }
    } catch (err) {
      console.error('Publish error:', err)
    } finally {
      setPublishingId(null)
    }
  }

  async function handleOpenPrivate(file) {
    try {
      const res = await fetch(`${API_URL}/storage/${file.id}/url`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (!res.ok) return
      const { url } = await res.json()
      window.open(url, '_blank')
    } catch (err) {
      console.error('Signed URL error:', err)
    }
  }

  function handleCopy(url, id) {
    if (!url) return
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  async function handleCopyPrivateUrl(file) {
    try {
      const res = await fetch(`${API_URL}/storage/${file.id}/url`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      if (!res.ok) return
      const { url } = await res.json()
      navigator.clipboard.writeText(url)
      setCopiedId(file.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Signed URL error:', err)
    }
  }

  async function handleAltSave(fileId) {
    try {
      await api(`/storage/${fileId}/alt`, {
        method: 'PUT',
        token: session?.access_token,
        body: { alt_text: altValue.trim() || null },
      })

      setFiles((prev) =>
        prev.map((f) => (f.id === fileId ? { ...f, alt_text: altValue.trim() || null } : f))
      )
    } catch (err) {
      console.error('Alt text error:', err)
    }
    setEditingAlt(null)
  }

  function formatBytes(bytes) {
    if (!bytes) return '\u2014'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const filtered = files.filter(
    (f) =>
      !search ||
      f.filename.toLowerCase().includes(search.toLowerCase()) ||
      f.alt_text?.toLowerCase().includes(search.toLowerCase())
  )

  const folders = [...new Set(files.map((f) => f.folder).filter((f) => f && f !== '/'))]

  const isImage = (f) => f.mime_type?.startsWith('image/')

  function getPreviewUrl(file) {
    if (file.visibility === 'public' && file.public_url) return file.public_url
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <NavLink
            to={`/admin/sites/${siteId}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </NavLink>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-white truncate">Files</h1>
            <p className="text-xs text-slate-500 truncate">{site?.name} &middot; {filtered.length} files</p>
          </div>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 sm:px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 shrink-0"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span className="hidden sm:inline">Upload</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {/* Visibility Tabs */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/5 p-0.5">
          <button
            onClick={() => setVisibility('public')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              visibility === 'public' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Public
          </button>
          <button
            onClick={() => setVisibility('private')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              visibility === 'private' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Private
          </button>
        </div>

        {visibility === 'private' && (
          <span className="text-xs text-amber-400/80">Private files use signed URLs with 1-hour expiry</span>
        )}
      </div>

      {/* Folder Breadcrumbs */}
      {folders.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <button
            onClick={() => setCurrentFolder('/')}
            className={`rounded px-2 py-1 transition ${
              currentFolder === '/' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5 inline mr-1" />
            All
          </button>
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => setCurrentFolder(f)}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 transition ${
                currentFolder === f ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ChevronRight className="h-3 w-3" />
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Search + View Toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-lg border border-white/10 bg-white/[0.03] pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/5 p-0.5">
          <button
            onClick={() => setView('grid')}
            className={`rounded-md p-1.5 transition ${view === 'grid' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`rounded-md p-1.5 transition ${view === 'list' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-16 text-center">
          <FileImage className="h-10 w-10 text-slate-600 mb-3" />
          <p className="text-sm font-medium text-slate-400 mb-1">
            {search ? 'No files match your search' : `No ${visibility} files yet`}
          </p>
          <p className="text-xs text-slate-600 mb-4">
            {visibility === 'public'
              ? 'Public files are served via CDN for fast delivery'
              : 'Private files are stored securely with signed URL access'}
          </p>
          {!search && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Upload className="h-4 w-4" />
              Upload Files
            </button>
          )}
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((file) => {
            const preview = getPreviewUrl(file)
            return (
              <div
                key={file.id}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-white/20"
              >
                <div className="aspect-square overflow-hidden bg-black/20">
                  {isImage(file) && preview ? (
                    <img
                      src={preview}
                      alt={file.alt_text || file.filename}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2">
                      {file.visibility === 'private' ? (
                        <Lock className="h-8 w-8 text-slate-600" />
                      ) : (
                        <File className="h-8 w-8 text-slate-600" />
                      )}
                      <span className="text-[10px] text-slate-600 px-2 text-center truncate max-w-full">
                        {file.mime_type?.split('/')[1] || 'file'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Visibility badge */}
                <div className="absolute top-2 left-2">
                  {file.visibility === 'private' ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-400 backdrop-blur-sm">
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400 backdrop-blur-sm">
                      <Globe className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                {/* Overlay actions */}
                <div className="absolute inset-0 flex items-start justify-end gap-1 bg-gradient-to-t from-black/60 via-transparent to-transparent p-2 opacity-0 group-hover:opacity-100 transition">
                  {file.visibility === 'public' && file.public_url ? (
                    <>
                      <button
                        onClick={() => handleCopy(file.public_url, file.id)}
                        className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/70"
                        title="Copy URL"
                      >
                        {copiedId === file.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                      <a
                        href={file.public_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/70"
                        title="Open"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleCopyPrivateUrl(file)}
                        className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/70"
                        title="Copy signed URL"
                      >
                        {copiedId === file.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        onClick={() => handleOpenPrivate(file)}
                        className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/70"
                        title="Open (signed URL)"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handlePublish(file)}
                        disabled={publishingId === file.id}
                        className="rounded-lg bg-black/50 p-1.5 text-emerald-400 backdrop-blur-sm transition hover:bg-emerald-600/30"
                        title="Publish to CDN"
                      >
                        {publishingId === file.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUpFromLine className="h-3.5 w-3.5" />}
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setDeleteTarget(file)}
                    className="rounded-lg bg-black/50 p-1.5 text-red-400 backdrop-blur-sm transition hover:bg-red-600/30"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Info */}
                <div className="p-2.5">
                  <p className="text-xs font-medium text-white truncate">{file.filename}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-slate-500">{formatBytes(file.size_bytes)}</span>
                    {isImage(file) && (
                      <button
                        onClick={() => { setEditingAlt(file.id); setAltValue(file.alt_text || '') }}
                        className="text-[10px] text-slate-500 hover:text-blue-400 transition"
                        title="Edit alt text"
                      >
                        {file.alt_text ? 'alt: ' + file.alt_text.slice(0, 15) : '+ alt text'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && filtered.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[400px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-left text-xs text-slate-500">
                <th className="px-4 py-3 font-medium">File</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Type</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Size</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Backend</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((file) => (
                <tr key={file.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-black/20">
                        {isImage(file) && file.public_url ? (
                          <img src={file.public_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            {file.visibility === 'private' ? (
                              <Lock className="h-4 w-4 text-amber-500/60" />
                            ) : (
                              <FileImage className="h-4 w-4 text-slate-600" />
                            )}
                          </div>
                        )}
                      </div>
                      <span className="text-sm font-medium text-white truncate max-w-[200px]">{file.filename}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs text-slate-400">{file.mime_type || '\u2014'}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs text-slate-400">{formatBytes(file.size_bytes)}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                      file.backend === 'gcp'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {file.backend === 'gcp' ? <Lock className="h-2.5 w-2.5" /> : <Globe className="h-2.5 w-2.5" />}
                      {file.backend === 'gcp' ? 'GCP' : 'CDN'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {file.visibility === 'public' && file.public_url ? (
                        <button
                          onClick={() => handleCopy(file.public_url, file.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
                          title="Copy URL"
                        >
                          {copiedId === file.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleCopyPrivateUrl(file)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
                            title="Copy signed URL"
                          >
                            {copiedId === file.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => handlePublish(file)}
                            disabled={publishingId === file.id}
                            className="rounded-lg p-1.5 text-emerald-400 transition hover:bg-emerald-500/10"
                            title="Publish to CDN"
                          >
                            {publishingId === file.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpFromLine className="h-4 w-4" />}
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => setDeleteTarget(file)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Alt Text Modal (for grid) */}
      {editingAlt && view === 'grid' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setEditingAlt(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold text-white mb-3">Edit Alt Text</h3>
            <input
              value={altValue}
              onChange={(e) => setAltValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAltSave(editingAlt) }}
              placeholder="Describe this image..."
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setEditingAlt(null)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAltSave(editingAlt)}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Delete file?</h3>
                <p className="text-xs text-slate-400">This cannot be undone</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 mb-5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-black/20">
                {isImage(deleteTarget) && deleteTarget.public_url ? (
                  <img src={deleteTarget.public_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <FileImage className="h-4 w-4 text-slate-600" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{deleteTarget.filename}</p>
                <p className="text-[11px] text-slate-500">
                  {formatBytes(deleteTarget.size_bytes)}
                  {deleteTarget.visibility === 'private' && ' \u00B7 Private'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
