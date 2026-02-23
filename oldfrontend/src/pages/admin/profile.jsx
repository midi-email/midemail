import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import {
  Loader2,
  Save,
  Check,
  Mail,
  Key,
  Shield,
} from 'lucide-react'

export default function Profile() {
  const { user, profile, profileLoading, updateProfile, updatePassword: authUpdatePassword } = useAuth()

  const [displayName, setDisplayName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [changingPassword, setChangingPassword] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.full_name || '')
      setAvatarUrl(profile.avatar_url || '')
    }
  }, [profile])

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      const { error } = await updateProfile({
        full_name: displayName.trim() || null,
        avatar_url: avatarUrl.trim() || null,
      })
      if (error) throw error
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Save error:', err)
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    if (!newPassword || newPassword.length < 6) return

    setPasswordSaving(true)
    setPasswordSaved(false)
    try {
      const { error } = await authUpdatePassword(newPassword)
      if (error) throw error
      setPasswordSaved(true)
      setNewPassword('')
      setTimeout(() => {
        setPasswordSaved(false)
        setChangingPassword(false)
      }, 2000)
    } catch (err) {
      console.error('Password error:', err)
    } finally {
      setPasswordSaving(false)
    }
  }

  const email = user?.email || ''
  const shownName = displayName || profile?.display_name || email.split('@')[0]
  const initials = shownName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-white">Profile</h1>
        <p className="text-xs text-slate-500 mt-1">Manage your account</p>
      </div>

      {/* Avatar + Name section */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-5">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="h-16 w-16 rounded-full object-cover border-2 border-white/10" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-bold text-white">
                {initials}
              </div>
            )}
            <div>
              <p className="text-base font-semibold text-white">{shownName}</p>
              <p className="text-xs text-slate-400">{email}</p>
            </div>
          </div>

          <div className="border-t border-white/5 pt-5">
            <h2 className="text-sm font-semibold text-white mb-4">Personal Info</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Display Name</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={email.split('@')[0] || 'Your name'}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
                />
                <p className="mt-1 text-[11px] text-slate-600">Shown in greetings and the sidebar</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                  <Mail className="h-4 w-4 text-slate-500" />
                  <span className="text-sm text-slate-400">{email}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">Email cannot be changed here</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Avatar URL</label>
                <input
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : saved ? (
              <Check className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Password section */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-white">Security</h2>
          </div>
        </div>

        {changingPassword ? (
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                minLength={6}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
                required
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={passwordSaving || newPassword.length < 6}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {passwordSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : passwordSaved ? <Check className="h-3.5 w-3.5" /> : <Key className="h-3.5 w-3.5" />}
                {passwordSaving ? 'Updating...' : passwordSaved ? 'Updated!' : 'Update Password'}
              </button>
              <button
                type="button"
                onClick={() => { setChangingPassword(false); setNewPassword('') }}
                className="rounded-lg px-4 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setChangingPassword(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Key className="h-4 w-4" />
            Change Password
          </button>
        )}
      </div>

      {/* Account Info */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-sm font-semibold text-white mb-3">Account</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">User ID</p>
            <p className="text-slate-400 font-mono text-xs truncate">{user?.id}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Joined</p>
            <p className="text-white font-medium">{new Date(user?.created_at).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Provider</p>
            <p className="text-white font-medium capitalize">email</p>
          </div>
        </div>
      </div>
    </div>
  )
}
