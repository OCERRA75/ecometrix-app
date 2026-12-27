import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const BASE = 'https://www.ecometrix.app'
const NAME = 'EcoMetriX'

// Título y descripción por ruta (la app es SPA con un solo index.html)
const META = {
  '/': null, // usa los valores de index.html
  '/diagnostico': ['Diagnóstico de huella de carbono', 'Responde el cuestionario y obtén la huella de carbono de tu empresa por alcances 1, 2 y 3.'],
  '/precios': ['Planes y precios', 'Planes Básico, Pro y Enterprise de EcoMetriX en pesos colombianos. Empieza gratis.'],
  '/estandares': ['Estándares y metodología', 'GHG Protocol, ISO 14064, CSRD, SBTi y factores de emisión oficiales que usa EcoMetriX.'],
  '/ruta': ['Ruta de sostenibilidad', 'Ruta paso a paso para que tu PYME mida, reduzca y certifique su huella de carbono.'],
  '/manual': ['Manual de usuario', 'Guía para usar EcoMetriX: diagnóstico, reporte, plan de reducción y certificación.'],
  '/login': ['Iniciar sesión', 'Accede a tu cuenta de EcoMetriX con un enlace seguro enviado a tu correo.'],
  '/sbti': ['Calculadora SBTi', 'Calcula objetivos de reducción alineados con 1,5 °C a partir de tu diagnóstico.'],
}
const PRIVATE = ['/admin', '/dashboard', '/reporte', '/plan', '/csrd', '/integraciones', '/exportar-erp', '/developers', '/auth']

function setMeta(sel, create, value) {
  let el = document.head.querySelector(sel)
  if (!el) { el = create(); document.head.appendChild(el) }
  el.setAttribute(el.tagName === 'LINK' ? 'href' : 'content', value)
}

export default function RouteMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/'
    const m = META[path]
    if (m) {
      document.title = `${m[0]} | ${NAME}`
      setMeta('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), m[1])
    }
    const priv = PRIVATE.some(p => path === p || path.startsWith(p + '/')) || path.startsWith('/verificar')
    setMeta('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), priv ? 'noindex, nofollow' : 'index, follow')
    setMeta('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), BASE + (path === '/' ? '/' : path))
  }, [pathname])
  return null
}
