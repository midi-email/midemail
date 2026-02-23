import React from 'react'
import {
  Building2,
  UserPlus,
  Shield,
  UserCog,
  Eye,
  Search,
  Settings,
  CalendarClock,
  ChevronDown,
  Ellipsis,
  Lock,
} from 'lucide-react'

const TeamManagementFeature = () => {
  const members = [
    {
      initials: 'JA',
      name: 'John Anderson',
      online: true,
      badge: 'New',
      role: 'Admin',
      RoleIcon: Shield,
      time: 'Just now',
    },
    {
      initials: 'SW',
      name: 'Sarah Wilson',
      online: true,
      badge: null,
      role: 'Editor',
      RoleIcon: UserCog,
      time: '10 mins ago',
    },
    {
      initials: 'MT',
      name: 'Mike Thompson',
      online: false,
      badge: null,
      role: 'Editor',
      RoleIcon: UserCog,
      time: '1 hour ago',
    },
    {
      initials: 'ED',
      name: 'Emma Davis',
      online: false,
      badge: null,
      role: 'Viewer',
      RoleIcon: Eye,
      time: '3 hours ago',
    },
  ]

  return (
    <section className="py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 lg:[grid-template-areas:'text_demo']">
          {/* Demo card: right on lg (grid-area demo) */}
          <div className="relative lg:[grid-area:demo]">
            <div className="absolute -inset-4 animate-pulse rounded-3xl bg-blue-500/10 blur-2xl" aria-hidden />
            <div className="absolute -right-2 top-4 rotate-3 rounded-lg border border-blue-400/30 bg-blue-500/80 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur animate-pulse">
              Secure Access
            </div>
            <div className="relative rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-200" />
                  <span className="font-semibold text-white">Team Management</span>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  4 Members
                </span>
              </div>

              <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  type="button"
                  className="border-b-2 border-white px-2 pb-1 text-sm font-medium text-white"
                >
                  Members
                </button>
                <button
                  type="button"
                  className="px-2 pb-1 text-sm font-medium text-blue-200 hover:text-white"
                >
                  Roles
                </button>
                <button
                  type="button"
                  className="px-2 pb-1 text-sm font-medium text-blue-200 hover:text-white"
                >
                  Invites
                </button>
                <button
                  type="button"
                  className="ml-auto inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/15"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Invite
                </button>
              </div>

              <div className="mb-4 flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[120px]">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/80" />
                  <input
                    type="search"
                    placeholder="Search..."
                    className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-8 pr-3 text-sm text-white placeholder-blue-200/60 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20"
                    readOnly
                    aria-label="Search members"
                  />
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-white hover:bg-white/10"
                >
                  All Roles
                  <Settings className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-white hover:bg-white/10"
                >
                  Activity
                  <CalendarClock className="h-3.5 w-3.5" />
                </button>
              </div>

              <ul className="space-y-2">
                {members.map((m, i) => (
                  <li
                    key={i}
                    className="group flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 hover:bg-white/10"
                  >
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                      {m.initials}
                      {m.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white/10 bg-green-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-white">
                          {m.name}
                        </span>
                        {m.badge && (
                          <span className="shrink-0 rounded bg-green-500/20 px-1.5 py-0.5 text-xs font-medium text-green-400">
                            {m.badge}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-blue-200">
                        <m.RoleIcon className="h-3 w-3" />
                        <span>{m.role}</span>
                        <span className="text-blue-200/70">· {m.time}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="opacity-0 shrink-0 rounded p-1 text-blue-200 hover:bg-white/10 hover:text-white group-hover:opacity-100"
                      aria-label="More options"
                    >
                      <Ellipsis className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-blue-200/80">
                  Your team can have up to 10 members on the current plan.
                </p>
                <button
                  type="button"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15 sm:w-auto"
                >
                  <Lock className="h-4 w-4" />
                  Manage Permissions
                </button>
              </div>
            </div>
          </div>

          {/* Text: left on lg (grid-area text) */}
          <div className="lg:[grid-area:text]">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-blue-200 backdrop-blur">
              <Building2 className="h-7 w-7" />
            </div>
            <h2 className="text-3xl font-bold text-white lg:text-4xl">
              Smart Team Management
            </h2>
            <p className="mt-4 text-blue-100">
              Invite collaborators, assign roles, and control access to your
              sites. Everyone works in one place with clear permissions and
              activity visibility.
            </p>
            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                  <UserPlus className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-white">Easy Team Invitations</p>
                  <p className="mt-0.5 text-sm text-blue-100">
                    Send invite links by email; members join without extra setup.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                  <Shield className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-white">Role-Based Permissions</p>
                  <p className="mt-0.5 text-sm text-blue-100">
                    Admin, Editor, and Viewer roles keep your site secure and
                    organized.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TeamManagementFeature
