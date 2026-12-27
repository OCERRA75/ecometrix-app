import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RouteMeta from '@/components/RouteMeta.jsx'
import { AuthProvider } from '@/hooks/useAuth.jsx'
import PlanGuard from '@/components/PlanGuard.jsx'
import Landing from '@/pages/Landing.jsx'
const Questionnaire = lazy(() => import('@/pages/Questionnaire.jsx'))
const Report = lazy(() => import('@/pages/Report.jsx'))
const Dashboard360 = lazy(() => import('@/pages/Dashboard360.jsx'))
const CSRD = lazy(() => import('@/pages/CSRD.jsx'))
const Login = lazy(() => import('@/pages/Login.jsx'))
const AuthCallback = lazy(() => import('@/pages/AuthCallback.jsx'))
const Pricing = lazy(() => import('@/pages/Pricing.jsx'))
const Developers = lazy(() => import('@/pages/Developers.jsx'))
const NotFound = lazy(() => import('@/pages/NotFound.jsx'))
const Standards = lazy(() => import('@/pages/Standards.jsx'))
const Verify = lazy(() => import('@/pages/Verify.jsx'))
const Ruta = lazy(() => import('@/pages/Ruta.jsx'))
const Integrations = lazy(() => import('@/pages/Integrations.jsx'))
const Manual = lazy(() => import('@/pages/Manual.jsx'))
const ReductionPlan = lazy(() => import('@/pages/ReductionPlan.jsx'))
const Admin = lazy(() => import('@/pages/Admin.jsx'))
const SBTi = lazy(() => import('@/pages/SBTi.jsx'))
const ExportarERP = lazy(() => import('@/pages/ExportarERP.jsx'))

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RouteMeta />
        <Suspense fallback={<div role="status" aria-live="polite" style={{minHeight:'100vh',display:'grid',placeItems:'center',color:'#1D9E75'}}>Cargando…</div>}>
        <Routes>
          <Route path="/"                    element={<Landing />} />
          <Route path="/diagnostico"         element={<Questionnaire />} />
          <Route path="/reporte/:id"         element={<Report />} />
          <Route path="/reporte/preview"     element={<Report />} />
          <Route path="/dashboard"           element={<Dashboard360 />} />
          <Route path="/login"               element={<Login />} />
          <Route path="/auth/callback"       element={<AuthCallback />} />
          <Route path="/precios"             element={<Pricing />} />
          <Route path="/ruta"                element={<Ruta />} />
          <Route path="/estandares"          element={<Standards />} />
          <Route path="/verificar/:codigo"   element={<Verify />} />
          <Route path="/manual"              element={<Manual />} />
          <Route path="/admin"               element={<Admin />} />
          <Route path="/sbti"                element={<SBTi />} />
          <Route path="/plan"                element={<PlanGuard requiereNivel={1}><ReductionPlan /></PlanGuard>} />
          <Route path="/csrd"                element={<PlanGuard requiereNivel={2}><CSRD /></PlanGuard>} />
          <Route path="/integraciones"       element={<PlanGuard requiereNivel={2}><Integrations /></PlanGuard>} />
          <Route path="/exportar-erp"        element={<PlanGuard requiereNivel={2}><ExportarERP /></PlanGuard>} />
          <Route path="/developers"          element={<PlanGuard requiereNivel={2}><Developers /></PlanGuard>} />
          <Route path="*"                    element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
