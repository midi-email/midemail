import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/auth-context'
import { ThemeProvider } from './context/theme-context'
import { AppHeader, AppShell } from './components/app-layout'
import { AuthRoute, ProtectedRoute } from './components/route-guards'
import { LandingPage } from './pages/landing'
import { MailClientPage } from './pages/mail-client'
import { AdminPortalPage } from './pages/admin'
import { ProductDocsPage } from './pages/docs'
import { ApiDocsPage } from './pages/api-docs'
import { SignInPage } from './pages/sign-in'

function MainSection() {
  return (
    <>
      <AppHeader />
      <main className="app-content">
        <Outlet />
      </main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/sign-in" element={<AuthRoute><SignInPage /></AuthRoute>} />

            {/* Docs + API docs have their own header */}
            <Route path="/docs/*" element={<ProductDocsPage />} />
            <Route path="/api-docs/*" element={<ApiDocsPage />} />

            <Route element={<MainSection />}>
              <Route path="/mail/*" element={<ProtectedRoute><AppShell area="mail"><MailClientPage /></AppShell></ProtectedRoute>} />
              <Route path="/admin/*" element={<ProtectedRoute><AppShell area="admin"><AdminPortalPage /></AppShell></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
