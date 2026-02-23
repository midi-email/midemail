import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/auth-context'
import { ProtectedRoute, OrgRoute, GuestRoute } from './components/auth/protected-route'

import LandingPage from './pages/landing'
import BlankLayout from './layouts/blank-layout'
import MainLayout from './layouts/admin-layout'

import SignIn from './pages/auth/sign-in'
import SignUp from './pages/auth/sign-up'
import ForgotPassword from './pages/auth/forgot-password'
import UpdatePassword from './pages/auth/update-password'
import AuthCallback from './pages/auth/auth-callback'

import CreateOrg from './pages/admin/create-org'
import NewOrg from './pages/admin/new-org'
import Home from './pages/admin/home'
import Sites from './pages/admin/sites'
import SiteEditor from './pages/admin/site-editor'
import SiteFiles from './pages/admin/site-files'
import SiteSettings from './pages/admin/site-settings'
import Analytics from './pages/admin/analytics'
import OrgSettingsPage from './pages/admin/org-settings'
import Profile from './pages/admin/profile'
import Billing from './pages/admin/billing'
import MembersPage from './pages/admin/members'
import Domains from './pages/admin/domains'
import Forms from './pages/admin/forms'

import DocsIndex from './pages/docs/index'
import DocsGettingStarted from './pages/docs/getting-started'
import DocsChat from './pages/docs/chat'
import DocsSites from './pages/docs/sites'
import DocsMedia from './pages/docs/media'
import DocsDomains from './pages/docs/domains'
import DocsSeo from './pages/docs/seo'
import DocsAnalytics from './pages/docs/analytics'
import DocsTeam from './pages/docs/team'
import DocsBilling from './pages/docs/billing'
import DocsPrivacyPolicy from './pages/docs/privacy-policy'
import DocsTerms from './pages/docs/terms'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />

          {/* Docs */}
          <Route path="/docs" element={<DocsIndex />} />
          <Route path="/docs/getting-started" element={<DocsGettingStarted />} />
          <Route path="/docs/chat" element={<DocsChat />} />
          <Route path="/docs/sites" element={<DocsSites />} />
          <Route path="/docs/media" element={<DocsMedia />} />
          <Route path="/docs/domains" element={<DocsDomains />} />
          <Route path="/docs/seo" element={<DocsSeo />} />
          <Route path="/docs/analytics" element={<DocsAnalytics />} />
          <Route path="/docs/team" element={<DocsTeam />} />
          <Route path="/docs/billing" element={<DocsBilling />} />
          <Route path="/docs/privacy-policy" element={<DocsPrivacyPolicy />} />
          <Route path="/docs/terms" element={<DocsTerms />} />

          {/* Auth + onboarding pages — BlankLayout */}
          <Route element={<BlankLayout />}>
            <Route path="/sign-in" element={<GuestRoute><SignIn /></GuestRoute>} />
            <Route path="/sign-up" element={<GuestRoute><SignUp /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/reset-password" element={<UpdatePassword />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/admin/create-org" element={<ProtectedRoute><CreateOrg /></ProtectedRoute>} />
          </Route>

          {/* Main app — requires auth + org */}
          <Route path="/admin" element={<ProtectedRoute><OrgRoute><MainLayout /></OrgRoute></ProtectedRoute>}>
            <Route index element={<Home />} />
            <Route path="sites" element={<Sites />} />
            <Route path="sites/:siteId" element={<SiteEditor />} />
            <Route path="sites/:siteId/files" element={<SiteFiles />} />
            <Route path="sites/:siteId/settings" element={<SiteSettings />} />
            <Route path="domains/*" element={<Domains />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="organization" element={<OrgSettingsPage />} />
            <Route path="profile" element={<Profile />} />
            <Route path="billing" element={<Billing />} />
            <Route path="members" element={<MembersPage />} />
            <Route path="forms" element={<Forms />} />
            <Route path="new-org" element={<NewOrg />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
