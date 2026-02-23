import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  Users,
  UserPlus,
  Loader2,
  MoreVertical,
  Trash2,
  Mail,
  Clock,
  Shield,
  ChevronDown,
  X,
  Check,
} from 'lucide-react'

const ROLE_COLORS = {
  owner: 'bg-amber-600/20 text-amber-400 border-amber-500/30',
  admin: 'bg-blue-600/20 text-blue-400 border-blue-500/30',
  editor: 'bg-emerald-600/20 text-emerald-400 border-emerald-500/30',
  viewer: 'bg-slate-600/20 text-slate-400 border-slate-500/30',
  member: 'bg-slate-600/20 text-slate-400 border-slate-500/30',
}

const ROLE_OPTIONS = ['admin', 'editor', 'viewer']

export default function Members() {
  const { user, session } = useAuth()

  const [org, setOrg] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [members, setMembers] = useState([])
  const [invites, setInvites] = useState([])
  const [loading, setLoading] = useState(true)

  // Invite dialog
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('editor')
  const [inviting, setInviting] = useState(false)

  // Role change
  const [editingRole, setEditingRole] = useState(null)

  // Remove
  const [removeTarget, setRemoveTarget] = useState(null)
  const [removing, setRemoving] = useState(false)

  useEffect(() => {
    if (!user || !session?.access_token) return
    loadData()
  }, [user, session])

  async function loadData() {
    setLoading(true)
    const token = session?.access_token
    try {
      const orgData = await api('/org', { token })
      if (!orgData?.id) {
        setLoading(false)
        return
      }
      const { user_role, ...orgFields } = orgData
      setUserRole(user_role)
      setOrg(orgFields)

      const membersData = await api('/org/members', { token })
      setMembers(membersData ?? [])

      const invitesData = await api('/org/invites', { token })
      setInvites(invitesData ?? [])
    } catch (err) {
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  const isAdmin = ['owner', 'admin'].includes(userRole)

  async function handleInvite(e) {
    e.preventDefault()
    if (!inviteEmail.trim() || !org) return

    setInviting(true)
    try {
      const data = await api('/org/invites', {
        method: 'POST',
        body: { email: inviteEmail.trim().toLowerCase(), role: inviteRole },
        token: session?.access_token,
      })
      setInvites((prev) => [data, ...prev])
      setInviteEmail('')
      setShowInvite(false)
    } catch (err) {
      console.error('Invite error:', err)
    } finally {
      setInviting(false)
    }
  }

  async function handleRoleChange(memberId, newRole) {
    try {
      await api(`/org/members/${memberId}/role`, {
        method: 'PUT',
        body: { role: newRole },
        token: session?.access_token,
      })
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
      )
    } catch (err) {
      console.error('Role change error:', err)
    }
    setEditingRole(null)
  }

  async function handleRemoveMember() {
    if (!removeTarget) return
    setRemoving(true)
    try {
      await api(`/org/members/${removeTarget.id}`, {
        method: 'DELETE',
        token: session?.access_token,
      })
      setMembers((prev) => prev.filter((m) => m.id !== removeTarget.id))
    } catch (err) {
      console.error('Remove error:', err)
    } finally {
      setRemoving(false)
      setRemoveTarget(null)
    }
  }

  async function handleRevokeInvite(inviteId) {
    try {
      await api(`/org/invites/${inviteId}/revoke`, {
        method: 'PUT',
        token: session?.access_token,
      })
      setInvites((prev) =>
        prev.map((i) => (i.id === inviteId ? { ...i, status: 'revoked' } : i))
      )
    } catch (err) {
      console.error('Revoke error:', err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!org) {
    return (
      <div className="text-center py-20">
        <Users className="mx-auto h-10 w-10 text-slate-600 mb-3" />
        <p className="text-sm text-slate-400">No organization found</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Members</h1>
          <p className="text-xs text-slate-500 mt-1">{org.name} &middot; {members.length} members</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowInvite(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 self-start sm:self-auto"
          >
            <UserPlus className="h-4 w-4" />
            Invite
          </button>
        )}
      </div>

      {/* Members Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[480px]">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-left text-xs text-slate-500">
              <th className="px-5 py-3 font-medium">Member</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium hidden sm:table-cell">Joined</th>
              {isAdmin && <th className="px-5 py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const profile = member.profiles
              const displayName = profile?.full_name || member.user_id.slice(0, 8)
              const isCurrentUser = member.user_id === user.id
              const initials = (displayName || '?').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

              return (
                <tr key={member.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
                          {initials}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-white">
                          {displayName}
                          {isCurrentUser && <span className="ml-1.5 text-[10px] text-slate-500">(you)</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {editingRole === member.id && isAdmin && member.role !== 'owner' ? (
                      <div className="flex items-center gap-1">
                        {ROLE_OPTIONS.map((r) => (
                          <button
                            key={r}
                            onClick={() => handleRoleChange(member.id, r)}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize border transition ${
                              member.role === r ? ROLE_COLORS[r] : 'border-white/10 text-slate-500 hover:border-white/20'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                        <button onClick={() => setEditingRole(null)} className="ml-1 text-slate-500 hover:text-white">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => isAdmin && member.role !== 'owner' && setEditingRole(member.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${ROLE_COLORS[member.role] || ROLE_COLORS.member}`}
                      >
                        {member.role}
                      </button>
                    )}
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className="text-xs text-slate-500">
                      {new Date(member.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-4 text-right">
                      {member.role !== 'owner' && !isCurrentUser && (
                        <button
                          onClick={() => setRemoveTarget(member)}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                          title="Remove member"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-white mb-3">
            Invites
            <span className="ml-2 text-xs font-normal text-slate-500">
              {invites.filter((i) => i.status === 'pending').length} pending
            </span>
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[480px]">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-left text-xs text-slate-500">
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">Sent</th>
                  {isAdmin && <th className="px-5 py-3 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {invites.map((invite) => (
                  <tr key={invite.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                        <span className="text-sm text-white truncate">{invite.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${ROLE_COLORS[invite.role] || ROLE_COLORS.member}`}>
                        {invite.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium capitalize ${
                        invite.status === 'pending' ? 'text-amber-400' :
                        invite.status === 'accepted' ? 'text-emerald-400' :
                        'text-slate-500'
                      }`}>
                        <Clock className="h-3 w-3" />
                        {invite.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span className="text-xs text-slate-500">
                        {new Date(invite.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3 text-right">
                        {invite.status === 'pending' && (
                          <button
                            onClick={() => handleRevokeInvite(invite.id)}
                            className="rounded-lg px-2.5 py-1 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowInvite(false)}>
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/10 text-blue-400">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Invite Member</h3>
                <p className="text-xs text-slate-400">They'll receive an invite to join {org.name}</p>
              </div>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Role</label>
                <div className="flex gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setInviteRole(r)}
                      className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize border transition ${
                        inviteRole === r
                          ? ROLE_COLORS[r]
                          : 'border-white/10 text-slate-500 hover:border-white/20'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInvite(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting || !inviteEmail.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Member Modal */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !removing && setRemoveTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Remove member?</h3>
                <p className="text-xs text-slate-400">They'll lose access to this organization</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRemoveTarget(null)}
                disabled={removing}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRemoveMember}
                disabled={removing}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {removing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
