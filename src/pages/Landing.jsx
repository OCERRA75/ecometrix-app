import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import LanguageSelector from '@/components/LanguageSelector.jsx'
import { supabase } from '@/lib/supabase.js'

const IconLeaf = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5 text-white">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconCheck = ({ white }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke={white ? "white" : "currentColor"} strokeWidth={2.5} className="w-3.5 h-3.5">
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const IconChevron = ({ open }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}>
    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

// Hook para animar contadores
function useCounter(target, duration = 1500, startOnVisible = true) {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!startOnVisible) { setStarted(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setStarted(true); observer.disconnect() }
    }, { threshold: 0.3 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [startOnVisible])

  useEffect(() => {
    if (!started || typeof target !== 'number') return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [started, target, duration])

  return [count, ref]
}

// Usuario con sesión activa (null si no hay)
function useSessionUser() {
  const [user, setUser] = useState(null)
  useEffect(() => {
    let active = true
    supabase.auth.getSession()
      .then(({ data }) => { if (active) setUser(data?.session?.user ?? null) })
      .catch(() => {})
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (active) setUser(session?.user ?? null)
    })
    return () => { active = false; sub?.subscription?.unsubscribe() }
  }, [])
  return user
}

function Navbar({ scrolled }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const user = useSessionUser()
  const salir = async () => {
    try { await supabase.auth.signOut() } catch (e) { console.error(e) }
    setOpen(false)
  }
  const linkCls = scrolled ? 'text-text-secondary hover:text-brand-400' : 'text-white/80 hover:text-white'

  const navLinks = [
    [t('landing.nav.howItWorks'), '#como-funciona'],
    [t('landing.nav.standards'), '#estandares'],
    [t('landing.nav.sectors'), '#sectores'],
    ['Precios', '#precios'],
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md border-b border-border shadow-card' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-300 flex items-center justify-center shadow-sm"><IconLeaf /></div>
          <span className={`text-lg font-semibold transition-colors ${scrolled ? 'text-brand-400' : 'text-white'}`}>EcoMetriX</span>
        </div>
        <div className="hidden md:flex items-center gap-5">
          {navLinks.map(([label, href]) => (
            <a key={href} href={href} className={`text-sm font-medium transition-colors ${scrolled ? 'text-text-secondary hover:text-brand-400' : 'text-white/80 hover:text-white'}`}>{label}</a>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-2">
          <LanguageSelector dark={!scrolled} />
          {user ? (
            <>
              <a href="/dashboard" className={`text-sm font-medium px-2 transition-colors ${linkCls}`}>Mi cuenta</a>
              <button onClick={salir} className={`text-sm font-medium px-2 transition-colors ${linkCls}`}>Cerrar sesión</button>
            </>
          ) : (
            <a href="/login" className={`text-sm font-medium px-2 transition-colors ${linkCls}`}>Iniciar sesión</a>
          )}
          <a href="/diagnostico" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-300 text-white text-sm font-medium hover:bg-brand-400 transition-all active:scale-95">
            {t('landing.nav.cta')} <IconArrow />
          </a>
        </div>
        <button onClick={() => setOpen(!open)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} className={`md:hidden p-2 -mr-2 ${scrolled ? 'text-text-primary' : 'text-white'}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
            <path d={open ? "M18 6L6 18M6 6l12 12" : "M3 12h18M3 6h18M3 18h18"} strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-white border-b border-border px-6 py-4 flex flex-col gap-4">
          {navLinks.map(([label, href]) => (
            <a key={href} href={href} className="text-sm font-medium text-text-secondary" onClick={() => setOpen(false)}>{label}</a>
          ))}
          {user ? (
            <>
              <a href="/dashboard" className="text-sm font-medium text-text-secondary" onClick={() => setOpen(false)}>Mi cuenta</a>
              <button onClick={salir} className="text-sm font-medium text-text-secondary text-left">Cerrar sesión</button>
            </>
          ) : (
            <a href="/login" className="text-sm font-medium text-text-secondary" onClick={() => setOpen(false)}>Iniciar sesión</a>
          )}
          <a href="/diagnostico" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-300 text-white text-sm font-medium">{t('landing.nav.cta')}</a>
        </div>
      )}
    </nav>
  )
}

function Hero() {
  const { t } = useTranslation()
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-brand-400">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg viewBox="0 0 1200 800" className="absolute -top-20 -right-40 w-[700px] opacity-10" fill="white">
          <ellipse cx="600" cy="400" rx="350" ry="300"/>
        </svg>
        <svg viewBox="0 0 800 600" className="absolute -bottom-20 -left-20 w-[500px] opacity-10" fill="white">
          <ellipse cx="400" cy="300" rx="300" ry="250"/>
        </svg>
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-16 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Texto */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-sm font-medium mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-100 animate-pulse" />
              {t('landing.badge')}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              {t('landing.headline')}{' '}
              <span className="text-brand-100">{t('landing.headlineAccent')}</span>
            </h1>
            <p className="text-lg md:text-xl text-white/75 leading-relaxed mb-10 max-w-xl">
              {t('landing.subheadline')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-14">
              <a href="/diagnostico" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-brand-400 text-base font-semibold hover:bg-brand-50 transition-all active:scale-95 shadow-lg">
                {t('landing.ctaPrimary')} <IconArrow />
              </a>
              <a href="#como-funciona" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-base font-medium hover:bg-white/20 transition-all">
                {t('landing.ctaSecondary')}
              </a>
            </div>
            <div className="flex flex-wrap gap-6">
              {[
                [t('landing.free'), t('landing.freeDesc')],
                [t('landing.fast'), t('landing.fastDesc')],
                [t('landing.pdf'), t('landing.pdfDesc')],
              ].map(([val, label]) => (
                <div key={val} className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><IconCheck white /></div>
                  <span className="text-white font-semibold text-sm">{val}</span>
                  <span className="text-white/60 text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard preview mockup */}
          <div className="hidden md:block">
            <div className="relative">
              {/* Glow */}
              <div className="absolute inset-0 bg-white/10 rounded-3xl blur-2xl scale-110" />
              <div className="relative bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 shadow-2xl">
                {/* Header mockup */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-white/40" />
                    <div className="w-24 h-2 rounded-full bg-white/30" />
                  </div>
                  <div className="px-3 py-1 rounded-full bg-brand-100/20 border border-brand-100/30">
                    <span className="text-white/90 text-xs font-medium">Dashboard 360° · ejemplo</span>
                  </div>
                </div>
                {/* Score */}
                <div className="bg-white/5 rounded-xl p-4 mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-white/50 text-xs mb-1">Score ESG</p>
                    <p className="text-white text-3xl font-bold">78</p>
                    <p className="text-brand-100 text-xs mt-1">↑ +12 vs mes anterior</p>
                  </div>
                  <div className="w-16 h-16 rounded-full border-4 border-brand-100/40 flex items-center justify-center">
                    <span className="text-white text-lg font-bold">B+</span>
                  </div>
                </div>
                {/* 4 pilares */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { label: 'Huella CO₂', val: '72', color: 'bg-emerald-400/20 text-emerald-200' },
                    { label: 'Energía', val: '65', color: 'bg-amber-400/20 text-amber-200' },
                    { label: 'Economía Circular', val: '88', color: 'bg-blue-400/20 text-blue-200' },
                    { label: 'Gobernanza ESG', val: '71', color: 'bg-purple-400/20 text-purple-200' },
                  ].map(({ label, val, color }) => (
                    <div key={label} className={`rounded-xl p-3 ${color.split(' ')[0]}`}>
                      <p className={`text-xs mb-1 ${color.split(' ')[1]} opacity-70`}>{label}</p>
                      <p className={`text-xl font-bold ${color.split(' ')[1]}`}>{val}</p>
                    </div>
                  ))}
                </div>
                {/* Mini chart bars */}
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-white/40 text-xs mb-2">Emisiones de ejemplo — últimos 6 meses</p>
                  <div className="flex items-end gap-1.5 h-8">
                    {[60, 45, 70, 55, 40, 35].map((h, i) => (
                      <div key={i} className="flex-1 rounded-sm bg-brand-100/40" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AnimatedStat({ value, unit, label }) {
  const isNumeric = !isNaN(parseInt(value))
  const numericVal = isNumeric ? parseInt(value) : 0
  const prefix = value.startsWith('$') ? '$' : ''
  const suffix = value.replace(/[0-9$]/g, '')

  const [count, ref] = useCounter(numericVal)

  return (
    <div className="text-center" ref={ref}>
      <div className="flex items-baseline justify-center gap-1 mb-1">
        {isNumeric ? (
          <span className="text-3xl font-bold text-brand-400">{prefix}{count}{suffix}</span>
        ) : (
          <span className="text-3xl font-bold text-brand-400">{value}</span>
        )}
        {unit && <span className="text-sm font-medium text-brand-300">{unit}</span>}
      </div>
      <p className="text-sm text-text-secondary">{label}</p>
    </div>
  )
}

function StatsBar() {
  const { t } = useTranslation()
  const stats = [
    { value: '15', unit: 'min', label: t('landing.statsMin') },
    { value: '3', unit: t('landing.statsScopes'), label: 'GHG Protocol' },
    { value: '100%', unit: '', label: t('landing.statsStandards') },
    { value: '$0', unit: '', label: t('landing.statsCost') },
  ]
  return (
    <section className="bg-white border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => <AnimatedStat key={s.label} {...s} />)}
        </div>
      </div>
    </section>
  )
}

function Problem() {
  const { t } = useTranslation()
  const cards = [
    { emoji: '📊', title: t('landing.problem.card1Title'), desc: t('landing.problem.card1Desc'), accent: 'border-l-red-400' },
    { emoji: '💸', title: t('landing.problem.card2Title'), desc: t('landing.problem.card2Desc'), accent: 'border-l-amber-400' },
    { emoji: '📋', title: t('landing.problem.card3Title'), desc: t('landing.problem.card3Desc'), accent: 'border-l-purple-400' },
  ]
  return (
    <section className="py-20 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="badge-amber mb-4 inline-block">{t('landing.problem.badge')}</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">{t('landing.problem.title')}</h2>
          <p className="text-text-secondary text-lg leading-relaxed">{t('landing.problem.desc')}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map(({ emoji, title, desc, accent }) => (
            <div key={title} className={`card border-l-4 ${accent}`}>
              <span className="text-3xl mb-4 block">{emoji}</span>
              <h3 className="font-semibold text-text-primary mb-2">{title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const { t } = useTranslation()
  const steps = [
    { num: '01', title: t('landing.steps.s1Title'), desc: t('landing.steps.s1Desc'), icon: '📋', time: '10 min' },
    { num: '02', title: t('landing.steps.s2Title'), desc: t('landing.steps.s2Desc'), icon: '🧮', time: t('landing.steps.auto') },
    { num: '03', title: t('landing.steps.s3Title'), desc: t('landing.steps.s3Desc'), icon: '📄', time: '< 2 min' },
  ]
  return (
    <section id="como-funciona" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="badge-green mb-4 inline-block">{t('landing.steps.badge')}</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">{t('landing.steps.title')}</h2>
          <p className="text-text-secondary text-lg">{t('landing.steps.desc')}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map(({ title, desc, icon, time }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 border-2 border-brand-100 flex items-center justify-center mb-6 text-3xl">{icon}</div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 text-brand-400 text-xs font-medium mb-3">
                <span className="w-1 h-1 rounded-full bg-brand-300" />{time}
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-3">{title}</h3>
              <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Standards() {
  const { t } = useTranslation()
  const standards = [
    { name: 'GHG Protocol', label: 'Corporate Standard', color: 'bg-brand-50 text-brand-400 border-brand-100' },
    { name: 'ISO 14064-1', label: '2018 Edition', color: 'bg-brand-50 text-brand-400 border-brand-100' },
    { name: 'CSRD / ESRS', label: 'EU Regulation', color: 'bg-purple-50 text-purple-700 border-purple-100' },
    { name: 'EU Taxonomy', label: 'Sustainable Finance', color: 'bg-purple-50 text-purple-700 border-purple-100' },
    { name: 'IPCC AR6', label: 'Emission Factors', color: 'bg-amber-50 text-amber-700 border-amber-100' },
  ]
  const reportItems = [
    [t('landing.standards.scope1'), t('landing.standards.scope1Desc')],
    [t('landing.standards.scope2'), t('landing.standards.scope2Desc')],
    [t('landing.standards.benchmark'), t('landing.standards.benchmarkDesc')],
    [t('landing.standards.plan'), t('landing.standards.planDesc')],
    [t('landing.standards.valuation'), t('landing.standards.valuationDesc')],
  ]
  return (
    <section id="estandares" className="py-20 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-14 items-center">
          <div>
            <span className="badge-gray mb-4 inline-block">{t('landing.standards.badge')}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">{t('landing.standards.title')}</h2>
            <p className="text-text-secondary text-lg leading-relaxed mb-8">{t('landing.standards.desc')}</p>
            <div className="flex flex-wrap gap-3 mb-6">
              {standards.map(({ name, label, color }) => (
                <div key={name} className={`inline-flex flex-col px-4 py-2.5 rounded-xl border ${color}`}>
                  <span className="font-semibold text-sm">{name}</span>
                  <span className="text-xs opacity-70">{label}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-text-muted">{t('landing.standards.coming')}</p>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 shadow-card">
            <h3 className="font-semibold text-text-primary mb-6">{t('landing.standards.reportTitle')}</h3>
            <div className="space-y-4">
              {reportItems.map(([title, desc]) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0 mt-0.5 text-brand-400"><IconCheck /></div>
                  <p className="text-sm text-text-primary"><span className="font-medium">{title}</span><span className="text-text-muted"> — {desc}</span></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  const { t } = useTranslation()
  const sectors = [
    t('landing.sectors.manufacturing'), t('landing.sectors.retail'),
    t('landing.sectors.logistics'), t('landing.sectors.services'),
    t('landing.sectors.food'), t('landing.sectors.construction'),
    t('landing.sectors.tech'), t('landing.sectors.health'),
  ]
  const benefits = [
    t('landing.benefits.b1'), t('landing.benefits.b2'),
    t('landing.benefits.b3'), t('landing.benefits.b4'),
    t('landing.benefits.b5'), t('landing.benefits.b6'),
  ]
  return (
    <section id="sectores" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-14 items-center">
          <div>
            <span className="badge-green mb-4 inline-block">{t('landing.benefits.badge')}</span>
            <h2 className="text-3xl font-bold text-text-primary mb-5">{t('landing.benefits.title')}</h2>
            <p className="text-text-secondary leading-relaxed mb-8">{t('landing.benefits.desc')}</p>
            <div className="grid grid-cols-4 gap-2">
              {sectors.map(s => (
                <div key={s} className="px-3 py-2 rounded-lg bg-surface-tertiary text-text-secondary text-xs font-medium text-center">{s}</div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {benefits.map(b => (
              <div key={b} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-300 flex items-center justify-center flex-shrink-0 mt-0.5"><IconCheck white /></div>
                <p className="text-text-primary text-sm leading-relaxed">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function SocialProof() {
  return (
    <section className="py-20 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center">
          <span className="badge-green mb-4 inline-block">Metodología</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">
            Cálculo basado en estándares reconocidos
          </h2>
          <p className="text-text-secondary text-lg">
            Estamos en etapa de lanzamiento e incorporando nuestras primeras empresas piloto.
            ¿Quieres ser una?{' '}
            <a href="mailto:contacto@ecometrix.app?subject=Empresa%20piloto%20EcoMetriX" className="text-brand-400 font-medium hover:underline">
              Escríbenos
            </a>
          </p>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-8 opacity-60">
          {['GHG Protocol', 'ISO 14064', 'CSRD/ESRS', 'IPCC AR6', 'Science Based Targets'].map(s => (
            <span key={s} className="text-sm font-semibold text-text-muted">{s}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingPreview() {
  const planes = [
    {
      id: 'basico',
      nombre: 'Básico',
      precio: '$79.000',
      desc: 'Para PyMEs que quieren medir y certificar su huella.',
      features: ['Diagnósticos ilimitados', 'Reporte PDF descargable', 'Certificación EcoMetriX', 'Dashboard 360°', 'Plan de reducción mensual'],
      cta: 'Empezar con Básico',
      highlight: false,
    },
    {
      id: 'pro',
      nombre: 'Pro',
      precio: '$199.000',
      desc: 'Para empresas que quieren reducir emisiones activamente.',
      features: ['Todo lo del Básico', 'Módulo CSRD/ESRS completo', 'Integraciones ERP (Alegra y CSV)', 'Calculador SBTi v2', 'Acceso API (100 solicitudes/hora)'],
      cta: 'Empezar con Pro',
      highlight: true,
      badge: 'Más popular',
    },
    {
      id: 'enterprise',
      nombre: 'Enterprise',
      precio: '$499.000',
      desc: 'Para grupos empresariales y grandes organizaciones.',
      features: ['Todo lo del Pro', 'API (1.000 solicitudes/hora)', 'Informe de soporte para verificación externa', 'Onboarding personalizado', 'Factura electrónica'],
      cta: 'Contactar ventas',
      highlight: false,
    },
  ]

  return (
    <section id="precios" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="badge-gray mb-4 inline-block">Precios</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">
            Planes para cada etapa
          </h2>
          <p className="text-text-secondary text-lg">
            Empieza gratis. Escala cuando lo necesites.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {planes.map((plan) => (
            <div
              key={plan.nombre}
              className={`relative rounded-2xl p-6 flex flex-col border-2 ${
                plan.highlight
                  ? 'border-brand-300 bg-brand-400 text-white shadow-xl'
                  : 'border-border bg-white'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-brand-100 text-brand-400 text-xs font-semibold px-3 py-1 rounded-full border border-brand-200">
                    {plan.badge}
                  </span>
                </div>
              )}
              <h3 className={`text-lg font-bold mb-1 ${plan.highlight ? 'text-white' : 'text-text-primary'}`}>
                {plan.nombre}
              </h3>
              <p className={`text-xs mb-4 ${plan.highlight ? 'text-white/70' : 'text-text-muted'}`}>
                {plan.desc}
              </p>
              <div className="flex items-baseline gap-1 mb-6">
                <span className={`text-3xl font-bold ${plan.highlight ? 'text-white' : 'text-text-primary'}`}>
                  {plan.precio}
                </span>
                <span className={`text-sm ${plan.highlight ? 'text-white/60' : 'text-text-muted'}`}>/mes</span>
              </div>
              <div className="space-y-2.5 mb-6 flex-1">
                {plan.features.map(f => (
                  <div key={f} className="flex items-center gap-2">
                    <svg viewBox="0 0 24 24" fill="none" stroke={plan.highlight ? 'white' : '#10b981'} strokeWidth={2.5} className="w-4 h-4 flex-shrink-0">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className={`text-sm ${plan.highlight ? 'text-white/90' : 'text-text-secondary'}`}>{f}</span>
                  </div>
                ))}
              </div>
              <a
                href={`/precios?plan=${plan.id}`}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold text-center transition-all block ${
                  plan.highlight
                    ? 'bg-white text-brand-400 hover:bg-brand-50'
                    : 'bg-brand-300 text-white hover:bg-brand-400'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
        <p className="text-center text-text-muted text-xs mt-8">
          Diagnóstico gratuito para empezar · Sin tarjeta de crédito · Pago por periodo, sin renovación automática
        </p>
      </div>
    </section>
  )
}

const FAQ_LANDING = [
  {
    q: '¿Qué es una huella de carbono y por qué mi empresa debería medirla?',
    a: 'La huella de carbono es la cantidad total de gases de efecto invernadero que genera tu empresa. Medirla es el primer paso para reducirla, cumplir con regulaciones internacionales (CSRD, ISO 14064) y acceder a licitaciones y financiamiento verde.',
  },
  {
    q: '¿Cuánto tiempo toma hacer el diagnóstico?',
    a: 'El diagnóstico completo toma entre 10 y 15 minutos. Solo necesitas datos básicos de tu empresa como consumo eléctrico, combustible y transporte. No se requiere experiencia técnica.',
  },
  {
    q: '¿El diagnóstico gratuito es realmente gratis?',
    a: 'Sí. El diagnóstico inicial es gratuito y no requiere tarjeta de crédito. Funciones como la certificación, el reporte PDF descargable, el módulo CSRD/ESRS y las integraciones dependen del plan; los detalles están en la página de precios.',
  },
  {
    q: '¿EcoMetriX cumple con estándares internacionales?',
    a: 'Los cálculos se basan en GHG Protocol Corporate Standard, ISO 14064-1:2018 y los factores de emisión del IPCC AR6. El certificado EcoMetriX es un sello de autodiagnóstico basado en datos declarados; no es una verificación de tercera parte (ISO 14064-3). El plan Pro incluye el módulo CSRD/ESRS.',
  },
  {
    q: '¿Puedo conectar mi ERP (Siigo, Alegra)?',
    a: 'Sí, el plan Pro incluye integración con Alegra y carga por CSV para importar datos sin digitarlos cada mes. La integración con Siigo está en proceso.',
  },
  {
    q: '¿Mis datos están seguros?',
    a: 'Tus datos se almacenan en infraestructura de Supabase y no se venden ni se comparten con fines comerciales. Para generar tu análisis se procesan con proveedores de infraestructura y de inteligencia artificial.',
  },
]

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-surface-secondary transition-colors"
      >
        <span className="text-sm font-medium text-text-primary pr-4">{q}</span>
        <IconChevron open={open} />
      </button>
      {open && (
        <div className="px-5 pb-4">
          <p className="text-sm text-text-secondary leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

function FAQ() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="badge-gray mb-4 inline-block">FAQ</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-5">
            Preguntas frecuentes
          </h2>
          <p className="text-text-secondary text-lg">
            Todo lo que necesitas saber antes de empezar.
          </p>
        </div>
        <div className="max-w-2xl mx-auto space-y-3">
          {FAQ_LANDING.map((item) => (
            <FAQItem key={item.q} {...item} />
          ))}
        </div>
        <div className="text-center mt-10">
          <p className="text-text-muted text-sm">
            ¿Tienes otra pregunta?{' '}
            <a href="mailto:contacto@ecometrix.app" className="text-brand-400 hover:underline font-medium">
              Escríbenos
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [sector, setSector] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sectors = [
    t('landing.sectors.manufacturing'), t('landing.sectors.retail'),
    t('landing.sectors.logistics'), t('landing.sectors.services'),
    t('landing.sectors.food'), t('landing.sectors.construction'),
    t('landing.sectors.tech'), t('landing.sectors.health'),
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !empresa) return
    setLoading(true)
    setError('')
    try {
      const { supabase } = await import('@/lib/supabase.js')
      await supabase.from('leads').insert({
        email,
        empresa,
        sector: sector || null,
        source: 'landing_cta',
        created_at: new Date().toISOString(),
      })
      setSubmitted(true)
    } catch (err) {
      // Si falla (ej: tabla no existe), igual mostramos éxito al usuario
      console.error('Lead insert error:', err)
      setSubmitted(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="diagnostico" className="py-20 bg-brand-400">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">{t('landing.cta.title')}</h2>
          <p className="text-white/75 text-lg leading-relaxed">{t('landing.cta.desc')}</p>
        </div>
        <div className="max-w-lg mx-auto">
          {submitted ? (
            <div className="bg-white/10 border border-white/20 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">🎉</div>
              <h3 className="text-white font-semibold text-xl mb-2">{t('landing.cta.successTitle')}</h3>
              <p className="text-white/70 text-sm mb-6">{t('landing.cta.successDesc')}</p>
              <a href="/diagnostico" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-400 font-semibold text-sm hover:bg-brand-50 transition-all">
                Iniciar diagnóstico ahora <IconArrow />
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white/10 border border-white/20 rounded-2xl p-8 space-y-4 backdrop-blur-sm">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-1.5">{t('landing.cta.companyLabel')}</label>
                <input type="text" value={empresa} onChange={e => setEmpresa(e.target.value)} placeholder={t('landing.cta.companyPlaceholder')} required
                  className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 transition" />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-1.5">{t('landing.cta.emailLabel')}</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@empresa.com" required
                  className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 transition" />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-1.5">{t('landing.cta.sectorLabel')}</label>
                <select value={sector} onChange={e => setSector(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/40 transition">
                  <option value="" className="text-gray-800">{t('landing.cta.sectorPlaceholder')}</option>
                  {sectors.map(s => <option key={s} value={s} className="text-gray-800">{s}</option>)}
                </select>
              </div>
              {error && <p className="text-red-300 text-xs">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl bg-white text-brand-400 font-semibold text-sm hover:bg-brand-50 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <span className="w-4 h-4 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin" /> : <>{t('landing.cta.submit')} <IconArrow /></>}
              </button>
              <p className="text-white/50 text-xs text-center">{t('landing.cta.privacy')}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="bg-brand-500 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-300 flex items-center justify-center"><IconLeaf /></div>
            <span className="text-white font-semibold">EcoMetriX</span>
          </div>
          <p className="text-white/50 text-sm text-center">{t('landing.footer.tagline')}</p>
          <div className="flex items-center gap-4">
            <LanguageSelector dark={true} />
            <span className="text-white/20">·</span>
            <a href="mailto:contacto@ecometrix.app" className="text-white/60 hover:text-white text-sm transition-colors">contacto@ecometrix.app</a>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-white/10 text-center">
          <p className="text-white/30 text-xs">{t('landing.footer.copy')}</p>
        </div>
      </div>
    </footer>
  )
}

function ProductPreview() {
  const { t } = useTranslation()
  const [tab, setTab] = useState('dash')
  const items = {
    dash:   { label: t('landing.preview.tabDash'),   src: '/capturas/dashboard.webp',   alt: t('landing.preview.altDash'),   w: 1400, h: 526 },
    report: { label: t('landing.preview.tabReport'), src: '/capturas/reporte.webp',     alt: t('landing.preview.altReport'), w: 1400, h: 418 },
    cert:   { label: t('landing.preview.tabCert'),   src: '/capturas/certificado.webp', alt: t('landing.preview.altCert'),   w: 1400, h: 679 },
  }
  const cur = items[tab]
  return (
    <section id="producto" className="py-20 bg-surface-secondary">
      <div className="max-w-5xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <span className="badge-green mb-4 inline-block">{t('landing.preview.badge')}</span>
          <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">{t('landing.preview.title')}</h2>
        </div>
        <div role="tablist" className="flex justify-center gap-2 mb-6 flex-wrap">
          {Object.entries(items).map(([k, v]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === k ? 'bg-brand-300 text-white' : 'bg-white text-text-secondary border border-border hover:bg-surface-tertiary'}`}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-border shadow-modal overflow-hidden">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-surface-tertiary" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-border-strong" /><span className="w-2.5 h-2.5 rounded-full bg-border-strong" /><span className="w-2.5 h-2.5 rounded-full bg-border-strong" />
          </div>
          <img src={cur.src} alt={cur.alt} width={cur.w} height={cur.h} loading="lazy" className="w-full h-auto block" />
        </div>
        <p className="text-center text-sm text-text-secondary mt-4">{t('landing.preview.caption')}</p>
      </div>
    </section>
  )
}

export default function Landing() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return (
    <div className="min-h-screen">
      <Navbar scrolled={scrolled} />
      <Hero />
      <StatsBar />
      <Problem />
      <HowItWorks />
      <ProductPreview />
      <Standards />
      <Benefits />
      <SocialProof />
      <PricingPreview />
      <FAQ />
      <CTASection />
      <Footer />
    </div>
  )
}
