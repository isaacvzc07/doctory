import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import AnimatedChat from './components/AnimatedChat'
import { OptimizedAvatar } from './components/ImageOptimized'
import StatsBoard from './components/StatsBoard'

function Logo() {
  return (
    <div className="flex items-center gap-2.5 group">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-sm transition-all duration-200 group-hover:shadow-lg group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M10 4h4a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2H6a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2V6a2 2 0 0 1 2-2z"/>
        </svg>
      </span>
      <span className="text-2xl font-bold tracking-tight text-neutral-900 transition-colors duration-200 group-hover:text-primary-600">doctor.mx</span>
    </div>
  )
}

function Feature({ icon, title, children, delay = 0 }) {
  return (
    <div 
      className="flex items-start gap-5 transition-all duration-500 opacity-100 translate-y-0"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="h-12 w-12 shrink-0 rounded-xl bg-medical-50 flex items-center justify-center text-medical-600 transition-all duration-200 hover:bg-medical-100 hover:scale-105">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-semibold text-ink-primary mb-1.5 leading-snug">{title}</h3>
        <p className="text-ink-secondary leading-relaxed text-sm">{children}</p>
      </div>
    </div>
  )
}

function ScrollIndicator() {
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (window.scrollY / totalHeight) * 100
      setScrollProgress(progress)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 w-full h-0.5 bg-ink-border z-50">
      <div
        className="h-full bg-gradient-to-r from-brand-500 to-medical-500 transition-all duration-150 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  )
}


export default function App(){
  const { user } = useAuth()
  
  return (
    <div className="min-h-screen bg-gradient-medical overflow-x-hidden">
      <ScrollIndicator />
      

      {/* Header and MobileMenu removed to avoid duplication with Layout */}

      <main>
        {/* Hero */}
        <section className="relative mx-auto max-w-container px-4 py-12 md:py-20 lg:py-24 md:px-6 lg:px-8 overflow-hidden">
          {/* Enhanced background elements - static for performance */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-primary-200/30 via-accent-100/20 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] bg-gradient-to-tr from-accent-100/25 via-primary-100/15 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-r from-primary-100/20 to-accent-100/20 rounded-full blur-3xl"></div>
            {/* Enhanced grid pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f10a_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e90a_1px,transparent_1px)] bg-[size:20px_20px]"></div>
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/40"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center">
            <div className="transition-all duration-700 opacity-100 translate-y-0">
              <div className="mb-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-primary-700 shadow-sm ring-1 ring-primary-200/50">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-500"></span>
                  </span>
                  Disponible 24/7 · Respuesta inmediata
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 mb-6 leading-[1.1]">
                Salud gratuita{' '}
                <span className="relative inline-block">
                  <span className="relative z-10 gradient-text">para México</span>
                  <span className="absolute bottom-1 left-0 w-full h-2 bg-gradient-to-r from-primary-200/50 to-accent-200/50 -rotate-1"></span>
                </span>
                {' '}con IA médica
              </h1>

              <p className="text-base md:text-lg text-secondary-600 leading-relaxed mb-8 max-w-xl">
                <span className="text-primary-600 font-bold">5 preguntas GRATIS</span> para cada mexicano. Segunda opinión médica instantánea.
                <span className="block mt-2 text-neutral-800 font-semibold"> Sin costo inicial · Sin citas · Sin esperas</span>
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <Link
                  to="/doctor"
                  className="group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-primary-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/30 hover:-translate-y-1 hover:scale-105"
                >
                  ¡Pregunta GRATIS ahora!
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>

                <a
                  href="#precios"
                  className="group inline-flex items-center justify-center gap-2 rounded-lg glass-card border-2 border-white/30 px-6 py-3 text-base font-semibold text-neutral-900 transition-all duration-300 hover:border-primary-500 hover:bg-primary-50/50 hover:-translate-y-1 hover:scale-105"
                >
                  Ver planes
                  <span className="text-xs font-normal text-secondary-600 group-hover:text-primary-600 transition-colors">desde $79</span>
                </a>
              </div>

              {/* Dr. Simeon Featured */}
              <div className="bg-gradient-to-r from-primary-50/80 to-accent-50/60 rounded-2xl p-6 mb-8 border border-primary-100/50 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <OptimizedAvatar
                      src="/images/simeon.webp"
                      alt="Dr. Simeon"
                      size={64}
                      className="border-4 border-white shadow-lg"
                    />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-neutral-900">Dr. Simeon</h3>
                    <p className="text-sm text-neutral-600 mb-2">Médico General • Nuestro Doctor de Casa</p>
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        4.9/5
                      </span>
                      <span>•</span>
                      <span>Disponible ahora</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Trust indicators */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>5 preguntas GRATIS</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Segunda opinión médica</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>NOM-004 compliant</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm text-neutral-600">
                    <span className="font-semibold text-primary-600">4.8</span>
                    <span>/5</span>
                    <span className="text-neutral-500">(1090 reseñas)</span>
                  </div>
                  <div className="text-sm text-neutral-500">
                    Consultas realizadas hoy: 0
                  </div>
                </div>
              </div>
            </div>
            <div className="relative transition-all duration-700 delay-200 opacity-100 translate-y-0">
              {/* Animated chat conversation */}
              <div className="relative">
                {/* Enhanced glow effect - static for performance */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary-200/40 via-accent-100/30 to-transparent rounded-[3rem] blur-3xl"></div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-accent-100/20 via-primary-100/10 to-transparent rounded-[3rem] blur-2xl"></div>
                <AnimatedChat />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Dashboard */}
        <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-b from-white via-primary-50/30 to-accent-50/20">
          <div className="mx-auto max-w-container px-4 md:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
                  Atención médica en tiempo real
                </h2>
                <p className="text-base md:text-lg text-secondary-600 leading-relaxed mb-6">
                  Más de mil personas confían en doctor.mx cada día para recibir atención médica rápida y profesional.
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 bg-accent-100 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-accent-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-neutral-900 text-sm">Disponibilidad 24/7</div>
                      <div className="text-xs text-secondary-600">Acceso inmediato a doctores en cualquier momento</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 bg-primary-100 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-neutral-900 text-sm">Respuesta promedio en minutos</div>
                      <div className="text-xs text-secondary-600">No más esperas de semanas para una cita</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 bg-warning-100 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-warning-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-neutral-900 text-sm">Alta satisfacción del paciente</div>
                      <div className="text-xs text-secondary-600">Calificación promedio de 4.9 de 5.0</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:pl-8 space-y-6">
                <StatsBoard />
              </div>
            </div>
          </div>
        </section>

        {/* Features - Bento Box Layout */}
        <section id="features" className="py-16 md:py-24">
          <div className="mx-auto max-w-container px-4 md:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
                Atención médica moderna
              </h2>
              <p className="text-base md:text-lg text-secondary-600 max-w-3xl mx-auto leading-relaxed">
                La plataforma más rápida y accesible para consultas médicas en México
              </p>
            </div>

            {/* Bento Box Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">
              {/* Large Feature 1 - Spans 2 columns on desktop */}
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 p-6 shadow-lg lg:col-span-2 transition-all hover:shadow-2xl hover:scale-[1.02]">
                <div className="relative z-10">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white/20 text-white mb-4 backdrop-blur-sm">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-white">
                    Respuesta instantánea
                  </h3>
                  <p className="text-white/90 leading-relaxed text-base">
                    IA médica disponible 24/7. Obtén orientación en segundos, no en días. Sin citas, sin esperas.
                  </p>
                </div>
                <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
              </div>

              {/* Feature 2 */}
              <div className="group relative overflow-hidden rounded-xl glass-card p-6 shadow-card-soft transition-all hover:shadow-card-hover hover:scale-105">
                <div className="mb-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-100 text-accent-600 transition-transform group-hover:scale-110">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                </div>
                <h3 className="mb-2 text-lg font-semibold text-neutral-900">
                  Privacidad garantizada
                </h3>
                <p className="text-sm text-secondary-600 leading-relaxed">
                  Cumplimos NOM-004. Datos encriptados y protegidos por ley mexicana.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group relative overflow-hidden rounded-xl glass-card p-6 shadow-card-soft transition-all hover:shadow-card-hover hover:scale-105">
                <div className="mb-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-success-100 text-success-600 transition-transform group-hover:scale-110">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <h3 className="mb-2 text-lg font-semibold text-neutral-900">
                  Médicos verificados
                </h3>
                <p className="text-sm text-secondary-600 leading-relaxed">
                  Red de especialistas certificados. Validación de cédula profesional.
                </p>
              </div>

              {/* Large Feature 4 - Spans 2 columns on desktop */}
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 p-6 shadow-lg lg:col-span-2 transition-all hover:shadow-2xl hover:scale-[1.02]">
                <div className="relative z-10">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white/20 text-white mb-4 backdrop-blur-sm">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-white">
                    100% por WhatsApp
                  </h3>
                  <p className="text-white/90 leading-relaxed text-base">
                    Sin apps nuevas. Usa la app que ya tienes y conoces perfectamente. Simple, rápido, familiar.
                  </p>
                </div>
                <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="precios" className="py-12 md:py-20">
          <div className="mx-auto max-w-container px-4 md:px-6 lg:px-8">
            <div className="text-center mb-10 md:mb-14">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
                Salud gratuita para todos los mexicanos
              </h2>
              <p className="text-base md:text-lg text-secondary-600 max-w-2xl mx-auto leading-relaxed">
                <span className="text-primary-600 font-bold">5 preguntas GRATIS</span> para cada usuario. Segunda opinión médica instantánea con IA.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {/* Free Plan */}
              <div className="bg-gradient-to-br from-primary-50 to-primary-100 border-2 border-primary-500 rounded-xl p-5 hover:shadow-primary-500/20 transition-all duration-200 relative">
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                    ¡GRATIS!
                  </span>
                </div>
                <div className="mb-5">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">5 Preguntas Gratis</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-primary-600">$0</span>
                    <span className="text-secondary-600 text-xs">MXN</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-5">
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    5 preguntas con IA médica
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Segunda opinión médica
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Historial de consultas
                  </li>
                </ul>
                <Link to="/doctor" className="block w-full text-center py-2 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold hover:from-primary-700 hover:to-primary-600 transition-colors shadow-sm text-sm">
                  ¡Pregunta GRATIS ahora!
                </Link>
              </div>

              {/* Chat Plan */}
              <div className="glass-card border border-white/20 rounded-xl p-5 hover:shadow-card-hover hover:scale-105 transition-all duration-200">
                <div className="mb-5">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">Consulta Chat</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-neutral-900">$79</span>
                    <span className="text-secondary-600 text-xs">MXN</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-5">
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Doctor chat 15 min
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    e-Rx cuando aplique
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Seguimiento 24hrs
                  </li>
                </ul>
                <Link to="/doctor" className="block w-full text-center py-2 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold hover:from-primary-700 hover:to-primary-600 transition-colors text-sm">
                  Consultar ahora
                </Link>
              </div>

              {/* Video Plan */}
              <div className="glass-card border-2 border-primary-500 rounded-xl p-5 relative hover:shadow-brand hover:scale-105 transition-all duration-200">
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                    Popular
                  </span>
                </div>
                <div className="mb-5">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">Video Exprés</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-neutral-900">$149</span>
                    <span className="text-secondary-600 text-xs">MXN</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-5">
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Videollamada 15 min
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    e-Rx + orden de lab
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-primary-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Expediente digital
                  </li>
                </ul>
                <Link to="/doctor" className="block w-full text-center py-2 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold hover:from-primary-700 hover:to-primary-600 transition-colors shadow-sm text-sm">
                  Iniciar video
                </Link>
              </div>

              {/* Family Plan */}
              <div className="glass-card border border-white/20 rounded-xl p-5 hover:shadow-card-hover hover:scale-105 transition-all duration-200">
                <div className="mb-5">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">Familiar</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-neutral-900">$199</span>
                    <span className="text-secondary-600 text-xs">/mes</span>
                  </div>
                </div>
                <ul className="space-y-2.5 mb-5">
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Hasta 4 miembros
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Prioridad en consultas
                  </li>
                  <li className="flex items-start gap-2 text-xs text-secondary-600">
                    <svg className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Seguimiento 30 días
                  </li>
                </ul>
                <Link to="/register" className="block w-full text-center py-2 rounded-lg border border-white/30 text-neutral-900 font-medium hover:bg-primary-50/50 transition-colors text-sm">
                  Suscribirse
                </Link>
              </div>
            </div>

            <p className="text-center text-sm text-secondary-600 mt-8">
              Acepta SPEI, OXXO, tarjeta. CFDI disponible para reembolso de seguros.
            </p>
          </div>
        </section>

        {/* Patient Testimonials & Trust Metrics */}
        <section className="py-12 md:py-20 bg-gradient-to-b from-white via-neutral-50/50 to-white">
          <div className="mx-auto max-w-container px-4 md:px-6 lg:px-8">
            <div className="text-center mb-10 md:mb-14">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
                Lo que dicen nuestros pacientes
              </h2>
              <p className="text-base md:text-lg text-secondary-600 max-w-2xl mx-auto leading-relaxed">
                Miles de mexicanos ya confían en doctor.mx para su atención médica
              </p>
            </div>

          </div>
        </section>

        {/* Doctor Connect Section */}
        <section className="py-12 md:py-20 bg-gradient-to-br from-primary-50/80 via-white to-accent-50/60">
          <div className="mx-auto max-w-container px-4 md:px-6 lg:px-8">
            <div className="text-center mb-10 md:mb-14">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 mb-4 gradient-text">
                ¿Eres médico? Únete a nuestra red
              </h2>
              <p className="text-base md:text-lg text-secondary-600 max-w-2xl mx-auto leading-relaxed">
                Recibe pacientes referidos por IA médica. Consultas presenciales y telemedicina.
                <span className="block mt-2 text-primary-600 font-semibold">$499 MXN/mes • $200+ por consulta</span>
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              <div>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-accent-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-neutral-900 mb-1">Referencias inteligentes</h3>
                      <p className="text-sm text-secondary-600">Nuestro doctor IA analiza síntomas y te refiere pacientes calificados para tu especialidad.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-neutral-900 mb-1">Pagos transparentes</h3>
                      <p className="text-sm text-secondary-600">70% del precio de consulta va directo a ti. Sin sorpresas.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-success-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-success-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-neutral-900 mb-1">Sin burocracia</h3>
                      <p className="text-sm text-secondary-600">Registro simple. Verificación rápida en 24 horas. Empiezas de inmediato.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Link
                    to="/connect"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold rounded-lg hover:from-primary-700 hover:to-accent-700 transition-all shadow-lg text-sm"
                  >
                    Únete como médico
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </div>
              </div>

              <div className="lg:pl-6">
                <div className="glass-card rounded-xl p-6 shadow-glass border border-white/20">
                  <h3 className="text-lg font-bold text-neutral-900 mb-4">Especialidades más buscadas</h3>
                  
                  <div className="space-y-3">
                    {[
                      { name: 'Medicina General', percentage: 28, searches: 1247 },
                      { name: 'Dermatología', percentage: 18, searches: 801 },
                      { name: 'Psicología', percentage: 15, searches: 667 },
                      { name: 'Nutrición', percentage: 12, searches: 534 },
                      { name: 'Pediatría', percentage: 10, searches: 445 }
                    ].map((specialty, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-16 text-xs font-medium text-neutral-700 text-right flex-shrink-0">
                          {specialty.name}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-neutral-200 rounded-full h-1.5">
                              <div 
                                className="bg-gradient-to-r from-primary-500 to-accent-500 h-1.5 rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${specialty.percentage}%` }}
                              ></div>
                            </div>
                            <div className="w-8 text-xs font-semibold text-neutral-900 text-right">
                              {specialty.percentage}%
                            </div>
                            <div className="w-12 text-xs text-secondary-500 text-right">
                              {specialty.searches.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-white/20">
                    <div className="flex justify-between items-center text-xs text-secondary-600">
                      <span>Total de consultas analizadas</span>
                      <span className="font-semibold">4,451 consultas</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      
      {/* Footer removed to avoid duplication with Layout */}
    </div>
  )
}
