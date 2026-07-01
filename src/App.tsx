import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import RainEffect from './components/RainEffect';
import bgServicios from './assets/bg_servicios.png';
import bgPlan from './assets/bg_plan.png';
import { 
  Activity, 
  ShieldCheck, 
  ClipboardCheck, 
  TrendingUp, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  User, 
  Home, 
  DollarSign, 
  Flame,
  ArrowRight,
  Brain,
  Award,
  Menu,
  X
} from 'lucide-react';

// Reusable Animated Counter component using requestAnimationFrame when in view
function AnimatedCounter({ value, duration = 1.5 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!inView) return;
    let startTimestamp: number | null = null;
    let frameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };
    frameId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frameId);
  }, [inView, value, duration]);

  return <span ref={ref} className="font-serif text-5xl md:text-6xl text-white font-bold">{count}%</span>;
}

export default function App() {
  // Navigation active state based on scroll
  const [activeSection, setActiveSection] = useState('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['inicio', 'nosotros', 'servicios', 'politicas', 'plan'];
      const scrollPosition = window.scrollY + 200; // offset for navbar

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Video Ref for Hero fade effect
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  // Smooth loop & crossfade logic via requestAnimationFrame for Hero Video
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    let frameId: number;

    const checkVideoFade = () => {
      if (video.duration && !video.paused) {
        const duration = video.duration;
        const currentTime = video.currentTime;
        const remaining = duration - currentTime;
        const fadeDuration = 1.5; // seconds
        let opacity = 1;

        if (remaining < fadeDuration) {
          // Fade out to black as it reaches the end
          opacity = remaining / fadeDuration;
        } else if (currentTime < fadeDuration) {
          // Fade in from black as it restarts
          opacity = currentTime / fadeDuration;
        }

        opacity = Math.max(0, Math.min(1, opacity));
        video.style.opacity = opacity.toString();
      }
      frameId = requestAnimationFrame(checkVideoFade);
    };

    frameId = requestAnimationFrame(checkVideoFade);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Form Stepper State (Ficha Socioeconómica)
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1: Perfil
    nombre: '',
    email: '',
    telefono: '',
    profesion: '',
    experiencia: '',
    // Step 2: Entorno Familiar
    estadoCivil: '',
    dependientes: '0',
    vivienda: '',
    // Step 3: Finanzas
    ingresos: '',
    gastos: '',
    metaFinanciera: '',
    // Step 4: Salud
    balanceVida: '5',
    burnout: 'no',
    condicionSalud: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  // Diagnostic (DNC) Interactive Tool State
  const [dncAnswers, setDncAnswers] = useState({
    size: '',
    challenge: '',
    urgency: ''
  });
  const [dncResult, setDncResult] = useState<string | null>(null);

  // Helper function to smooth scroll
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Form field changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setFormError('');
  };

  // Step Validation & Navigation
  const nextStep = () => {
    if (step === 1) {
      if (!formData.nombre || !formData.email || !formData.telefono || !formData.profesion) {
        setFormError('Por favor complete todos los campos obligatorios.');
        return;
      }
    } else if (step === 2) {
      if (!formData.estadoCivil || !formData.vivienda) {
        setFormError('Por favor complete todos los campos.');
        return;
      }
    } else if (step === 3) {
      if (!formData.ingresos || !formData.metaFinanciera) {
        setFormError('Por favor complete la información financiera básica.');
        return;
      }
    }
    setFormError('');
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setFormError('');
    setStep(prev => prev - 1);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Final validations
    if (!formData.balanceVida) {
      setFormError('Por favor complete las preguntas de salud.');
      return;
    }
    setFormSubmitted(true);
  };

  // DNC submission logic
  const handleDncSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dncAnswers.size || !dncAnswers.challenge || !dncAnswers.urgency) {
      alert('Por favor complete todas las preguntas para generar su diagnóstico.');
      return;
    }
    
    // Generate simple custom result
    let recommendation = "";
    if (dncAnswers.challenge === 'burnout') {
      recommendation = "Plan de Mitigación del Burnout y Programa Bio Care. Su prioridad debe ser la desconexión digital y talleres de autorregulación emocional.";
    } else if (dncAnswers.challenge === 'clima') {
      recommendation = "Diagnóstico de Clima Organizacional Científico & Reestructuración de Canales de Comunicación Directa.";
    } else {
      recommendation = "Programa Integral de Optimización Operativa & Capacitación en Liderazgo Colaborativo.";
    }
    
    setDncResult(recommendation);
  };

  return (
    <div className="bg-black min-h-screen text-white font-sans selection:bg-white/20 selection:text-white relative">
      
      {/* Global Rain Effect */}
      <RainEffect />

      {/* NAVBAR */}
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
        <motion.nav 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="liquid-glass rounded-full px-6 py-3 w-full max-w-5xl flex items-center justify-between transition-all duration-300"
        >
          {/* Logo */}
          <div 
            onClick={() => scrollTo('inicio')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 group-hover:border-white/50 transition-colors">
              <span className="font-serif italic font-bold text-white text-lg">B</span>
            </div>
            <span className="font-serif text-xl tracking-wider font-semibold text-white group-hover:text-white/80 transition-colors">
              Bio Talento
            </span>
          </div>

          {/* Links */}
          <div className="hidden md:flex items-center gap-8">
            {[
              { id: 'nosotros', label: 'Nosotros' },
              { id: 'servicios', label: 'Servicios' },
              { id: 'politicas', label: 'Políticas' },
              { id: 'plan', label: 'Plan & DNC' }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="text-sm font-medium tracking-wide text-white/70 hover:text-white transition-colors relative py-1"
              >
                {link.label}
                {activeSection === link.id && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/60 rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Call to Action & Hamburger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollTo('plan')}
              className="liquid-glass border border-white/10 hover:border-white/30 text-white text-xs md:text-sm font-medium rounded-full px-5 py-2 transition-all duration-300 active:scale-95 hidden sm:block"
            >
              Agendar Diagnóstico
            </button>
            
            {/* Hamburger Button for Mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-white/80 focus:outline-none p-2 rounded-full bg-white/5 border border-white/10 md:hidden flex items-center justify-center cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </motion.nav>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-4 right-4 z-40 md:hidden liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col gap-4 shadow-2xl"
          >
            {[
              { id: 'nosotros', label: 'Nosotros' },
              { id: 'servicios', label: 'Servicios' },
              { id: 'politicas', label: 'Políticas' },
              { id: 'plan', label: 'Plan & DNC' }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  scrollTo(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-sm py-2.5 px-4 rounded-xl border border-transparent transition-all ${
                  activeSection === link.id
                    ? 'bg-white/10 border-white/10 text-white font-medium'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => {
                scrollTo('plan');
                setMobileMenuOpen(false);
              }}
              className="bg-white text-black font-bold text-sm text-center rounded-xl py-3 mt-2 shadow-lg shadow-white/5 cursor-pointer"
            >
              Agendar Diagnóstico
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 1: HERO */}
      <section 
        id="inicio" 
        className="min-h-screen relative flex flex-col justify-center items-center overflow-hidden bg-black px-6"
      >
        {/* Background Video */}
        <div className="absolute inset-0 w-full h-full bg-black z-0">
          <video
            ref={heroVideoRef}
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_074625_a81f018a-956b-43fb-9aee-4d1508e30e6a.mp4"
            className="absolute inset-0 w-full h-full object-cover object-bottom transition-opacity duration-300"
            muted
            autoPlay
            playsInline
            loop
            preload="auto"
          />
          {/* Premium Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30 z-10" />
        </div>

        {/* Hero Content */}
        <div className="relative z-20 text-center max-w-4xl flex flex-col items-center gap-6 mt-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80 text-xs md:text-sm backdrop-blur-md mb-4"
          >
            <Sparkles className="w-4 h-4 text-white/75 animate-pulse" />
            <span>Consultoría de Élite & Bienestar Humano</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
            className="text-6xl md:text-9xl text-white font-serif tracking-tight leading-[0.9]"
          >
            Rendimiento <br />
            <span className="italic font-light text-white/90"> &amp; Bienestar</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
            className="text-white/80 text-base md:text-xl max-w-2xl font-light tracking-wide leading-relaxed mt-4"
          >
            Equilibrando el rendimiento organizacional con el bienestar humano desde la evidencia científica.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
            className="mt-8 flex flex-col sm:flex-row gap-4"
          >
            <button
              onClick={() => scrollTo('plan')}
              className="liquid-glass border border-white/20 hover:border-white/50 text-white font-medium rounded-full px-8 py-4 transition-all duration-300 group flex items-center gap-3 cursor-pointer shadow-lg hover:shadow-white/5"
            >
              Explorar el Blueprint 2026
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => scrollTo('nosotros')}
              className="bg-white/10 hover:bg-white/15 text-white font-medium rounded-full px-8 py-4 border border-white/5 transition-all duration-300"
            >
              Conocer Más
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1.5, duration: 1 }}
          onClick={() => scrollTo('nosotros')}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 cursor-pointer z-20 flex flex-col items-center gap-2 hover:opacity-100 transition-opacity"
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/50">Deslizar</span>
          <div className="w-5 h-8 rounded-full border border-white/30 flex justify-center p-1">
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-1 h-2 bg-white rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* SECTION 2: SOBRE NOSOTROS */}
      <section 
        id="nosotros" 
        className="bg-black pt-32 pb-24 px-6 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.02)_0%,_transparent_60%)]"
      >

        {/* Subtle Radial Gradient Overlay & glow elements */}
        <div className="absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.03)_0%,_transparent_70%)] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-white/[0.015] rounded-full filter blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold">Transformación Sostenible</span>
            <h2 className="text-4xl md:text-6xl text-white font-serif mt-2">Nuestra historia de transformación.</h2>
            <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-light">
              Diseñamos ecosistemas laborales donde el desarrollo técnico y el bienestar mental coexisten en perfecta armonía estratégica.
            </p>
          </motion.div>

          {/* Grid Layout (Misión, Visión, Valores) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            
            {/* Mision */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="liquid-glass rounded-2xl p-8 flex flex-col justify-between group hover:shadow-2xl hover:shadow-white/5 transition-all duration-300"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 mb-6 group-hover:border-white/30 transition-colors">
                  <Brain className="w-5 h-5 text-white/70" />
                </div>
                <h3 className="text-2xl font-serif text-white mb-3">Misión</h3>
                <p className="text-white/70 text-sm leading-relaxed font-light">
                  Facilitar metodologías científicas para el desarrollo de talento humano y el clima organizacional, impulsando el crecimiento empresarial sostenible a través de la salud mental y la optimización de procesos corporativos.
                </p>
              </div>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="liquid-glass rounded-2xl p-8 flex flex-col justify-between group hover:shadow-2xl hover:shadow-white/5 transition-all duration-300"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 mb-6 group-hover:border-white/30 transition-colors">
                  <TrendingUp className="w-5 h-5 text-white/70" />
                </div>
                <h3 className="text-2xl font-serif text-white mb-3">Visión</h3>
                <p className="text-white/70 text-sm leading-relaxed font-light">
                  Ser la consultora referente en Latinoamérica en integración de productividad y salud mental laboral para el 2028, liderando con herramientas digitales de diagnóstico y marcos ágiles de adaptación organizacional.
                </p>
              </div>
            </motion.div>

            {/* Valores */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="liquid-glass rounded-2xl p-8 flex flex-col justify-between group hover:shadow-2xl hover:shadow-white/5 transition-all duration-300"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 mb-6 group-hover:border-white/30 transition-colors">
                  <Award className="w-5 h-5 text-white/70" />
                </div>
                <h3 className="text-2xl font-serif text-white mb-3">Valores Core</h3>
                <ul className="space-y-3">
                  {[
                    { title: "Rigor Científico", desc: "Decisiones respaldadas por evidencia psicológica y métricas claras." },
                    { title: "Desarrollo Humano", desc: "Creemos en el potencial dinámico y ético de cada persona." },
                    { title: "Cultura del Cuidado", desc: "La salud mental corporativa no es opcional, es la base de todo." },
                    { title: "Comprensión Estratégica", desc: "Alineamos las necesidades operativas al bienestar humano." }
                  ].map((val, idx) => (
                    <li key={idx} className="flex gap-2 items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/60 mt-1.5" />
                      <div className="text-xs">
                        <strong className="text-white block font-medium">{val.title}</strong>
                        <span className="text-white/50 font-light">{val.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

          </div>

          {/* Organigrama Mención Especial */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="liquid-glass rounded-3xl p-8 md:p-12 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full filter blur-3xl -z-10" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold block mb-2">Estructura Organizacional (MOF)</span>
                <h3 className="text-3xl md:text-5xl text-white font-serif leading-tight">Liderazgo Estratégico</h3>
                <p className="text-white/60 text-sm md:text-base font-light mt-4 leading-relaxed">
                  Bajo la dirección de nuestras fundadoras, guiamos a las organizaciones hacia la excelencia operativa estructurada mediante metodologías ágiles y marcos de funciones validados.
                </p>
                <div className="h-px bg-white/10 my-6" />
                <div className="flex gap-4">
                  <div className="text-xs text-white/70">
                    <span className="text-white font-semibold block text-sm">Mayely & Daniela</span>
                    Directoras Estratégicas y Fundadoras
                  </div>
                </div>
              </div>

              {/* Organigrama Visual Card */}
              <div className="lg:col-span-7 flex justify-center">
                <div className="w-full max-w-md bg-white/[0.02] border border-white/10 rounded-2xl p-6 relative">
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[10px] text-white/40 border border-white/5 px-2 py-0.5 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>MOF Vigente</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-6">
                    {/* Top Node */}
                    <div className="liquid-glass rounded-xl px-4 py-3 border border-white/20 text-center w-56 shadow-md shadow-white/5">
                      <span className="text-xs text-white/50 uppercase tracking-widest block">Dirección General</span>
                      <span className="text-sm font-serif italic text-white font-semibold">Mayely & Daniela</span>
                    </div>

                    {/* Connective Line */}
                    <div className="w-0.5 h-6 bg-white/10" />

                    {/* Sub Nodes Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                      {[
                        { title: 'Consultoría', desc: 'Clima & Diagnóstico' },
                        { title: 'Capacitación', desc: 'Desarrollo de Competencias' },
                        { title: 'Bienestar', desc: 'Salud Mental & RIT' }
                      ].map((node, index) => (
                        <div key={index} className="bg-white/5 border border-white/5 rounded-lg p-3 text-center flex flex-col justify-center transition-colors hover:bg-white/10">
                          <span className="text-xs font-semibold text-white/80 block">{node.title}</span>
                          <span className="text-[10px] text-white/40 leading-tight mt-1">{node.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3: SERVICIOS */}
      <section 
        id="servicios" 
        className="bg-black py-28 px-6 relative overflow-hidden bg-[radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.025)_0%,_transparent_55%)]"
      >
        {/* Background Image with edge fades for seamless transition */}
        <img src={bgServicios} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" style={{ mixBlendMode: 'luminosity' }} />
        {/* Top fade: black → image */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black to-transparent z-[2] pointer-events-none" />
        {/* Bottom fade: image → black */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent z-[2] pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-white/[0.01] rounded-full filter blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold">Portafolio de Soluciones</span>
            <h2 className="text-4xl md:text-6xl text-white font-serif mt-2">Lo que hacemos.</h2>
            <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-light">
              Nuestros servicios fusionan diagnósticos operacionales rigurosos con programas de soporte para el equipo.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: Consultoría & Diagnóstico */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="liquid-glass rounded-3xl overflow-hidden group flex flex-col justify-between hover:shadow-2xl hover:shadow-white/5 transition-all duration-300 h-full border border-white/5"
            >
              <div className="relative h-64 overflow-hidden bg-zinc-950">
                <video
                  src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700 ease-out"
                  muted
                  autoPlay
                  loop
                  playsInline
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[10px] text-white/80 uppercase tracking-widest">
                  Ciencia de Datos
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl md:text-3xl text-white font-serif mb-4">Consultoría &amp; Diagnóstico</h3>
                  <p className="text-white/70 text-sm leading-relaxed font-light mb-6">
                    Identificación de oportunidades de mejora en clima y cultura a través de herramientas especializadas validadas científicamente. Evaluamos la estructura del MOF, el clima social y las capacidades técnicas de sus mandos medios.
                  </p>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <span className="text-xs text-white/40">Duración: Variable según DNC</span>
                  <button 
                    onClick={() => scrollTo('plan')}
                    className="text-xs text-white flex items-center gap-1 group-hover:gap-2 transition-all font-medium"
                  >
                    Cotizar Diagnóstico <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Card 2: Bienestar & Salud Mental */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="liquid-glass rounded-3xl overflow-hidden group flex flex-col justify-between hover:shadow-2xl hover:shadow-white/5 transition-all duration-300 h-full border border-white/5"
            >
              <div className="relative h-64 overflow-hidden bg-zinc-950">
                <video
                  src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260324_151826_c7218672-6e92-402c-9e45-f1e0f454bdc4.mp4"
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700 ease-out"
                  muted
                  autoPlay
                  loop
                  playsInline
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[10px] text-white/80 uppercase tracking-widest">
                  Salud Ocupacional
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl md:text-3xl text-white font-serif mb-4">Bienestar &amp; Salud Mental</h3>
                  <p className="text-white/70 text-sm leading-relaxed font-light mb-6">
                    Programas integrales enfocados en erradicar el burnout, fomentando el equilibrio vida-trabajo. Implementamos políticas de desconexión digital obligatoria, pausas activas personalizadas y psicoterapia preventiva institucional.
                  </p>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <span className="text-xs text-white/40">Duración: Mensual / Anual</span>
                  <button 
                    onClick={() => scrollTo('plan')}
                    className="text-xs text-white flex items-center gap-1 group-hover:gap-2 transition-all font-medium"
                  >
                    Cotizar Diagnóstico <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* SECTION 4: POLÍTICAS INSTITUCIONALES (RIT & RISST) */}
      <section 
        id="politicas" 
        className="bg-black py-28 px-6 relative overflow-hidden bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.03)_0%,_transparent_60%)]"
      >
        <div className="absolute top-1/3 left-10 w-[500px] h-[500px] bg-white/[0.01] rounded-full filter blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold">Marco Legal &amp; Cuidado</span>
            <h2 className="text-4xl md:text-6xl text-white font-serif mt-2">Políticas Institucionales</h2>
            <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-light">
              Nuestros planes no son solo teóricos; los anclamos formalmente a través del Reglamento Interno de Trabajo (RIT) y el Reglamento Interno de Seguridad y Salud en el Trabajo (RISST).
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left side: Cinematic looping video */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="relative rounded-3xl overflow-hidden h-[450px] bg-zinc-950 shadow-2xl border border-white/10"
            >
              <video
                src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_074625_a81f018a-956b-43fb-9aee-4d1508e30e6a.mp4"
                className="w-full h-full object-cover opacity-60"
                muted
                autoPlay
                loop
                playsInline
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-8 left-8 right-8">
                <span className="text-xs text-white/50 uppercase tracking-widest block mb-1">Métrica Clave RIT</span>
                <p className="text-lg text-white font-serif italic">
                  "Un reglamento moderno equilibra el rendimiento empresarial y la protección humana."
                </p>
              </div>
            </motion.div>

            {/* Right side: Styled Text blocks */}
            <div className="space-y-8">
              
              {/* Block 1: RIT & Equidad */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <ShieldCheck className="w-4 h-4 text-white/70" />
                  </div>
                  <h3 className="text-2xl font-serif text-white">RIT &amp; Equidad: Programa Bio Care</h3>
                </div>
                <p className="text-white/70 text-sm leading-relaxed font-light">
                  Alineamos las jornadas laborales con el marco legal (jornada máxima de 48 horas semanales) y establecemos protocolos contra el hostigamiento. Integramos una <strong>política de equidad salarial</strong> basada en competencias mediante auditorías anuales imparciales, con compensaciones y bonificaciones vinculadas directamente al Retorno de la Inversión (ROI) del bienestar de la empresa.
                </p>
              </motion.div>

              <div className="w-full h-px bg-white/10" />

              {/* Block 2: RISST */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <Activity className="w-4 h-4 text-white/70" />
                  </div>
                  <h3 className="text-2xl font-serif text-white">RISST: Salud y Seguridad en el Trabajo</h3>
                </div>
                <p className="text-white/70 text-sm leading-relaxed font-light">
                  Gestión preventiva orientada a erradicar riesgos psicosociales (burnout, ansiedad y estrés crónico). Consagramos la <strong>política de desconexión digital</strong> como derecho fundamental y regulamos las pausas activas monitorizadas, la ergonomía en estaciones de trabajo y el control de factores ambientales perjudiciales.
                </p>
              </motion.div>

            </div>

          </div>
        </div>
      </section>

      {/* SECTION 5: TRABAJA CON NOSOTROS & FICHA SOCIOECONÓMICA */}
      <section 
        id="convocatoria" 
        className="bg-black py-28 px-6 relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom,_rgba(255,255,255,0.02)_0%,_transparent_70%)]"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold">Únete al Equipo</span>
            <h2 className="text-4xl md:text-6xl text-white font-serif mt-2">Trabaja con Nosotros</h2>
            <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-light">
              Estamos en la búsqueda de profesionales apasionados por el desarrollo humano y la gestión organizacional.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Job Posting Card (Convocatoria) */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-5 liquid-glass rounded-3xl p-8 border border-white/5"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-wider mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Vacante Abierta</span>
              </div>
              
              <h3 className="text-2xl font-serif text-white mb-2">Asistente Junior de Logística y Bienestar</h3>
              <p className="text-xs text-white/40 mb-6">Área: Recursos Humanos / Operaciones</p>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-white/60 font-semibold mb-2">Requisitos Clave</h4>
                  <ul className="space-y-2 text-sm text-white/80 font-light">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-white/60 flex-shrink-0" />
                      Egresado en Administración, Ingeniería Industrial o Psicología.
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-white/60 flex-shrink-0" />
                      Mínimo 6 meses de experiencia en áreas similares.
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-white/60 flex-shrink-0" />
                      Orientación al servicio y habilidades comunicativas sólidas.
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs uppercase tracking-widest text-white/60 font-semibold mb-2">Funciones</h4>
                  <p className="text-sm text-white/70 font-light leading-relaxed">
                    Soporte operativo en eventos corporativos, gestión logística de consultorías externas y asistencia administrativa en los programas de salud psicosocial Bio Care.
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs text-white/50 leading-relaxed">
                    Para postular, complete la <strong>Ficha Socioeconómica</strong> a la derecha. Evaluamos el perfil de todos los candidatos de forma confidencial.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Stepper Form (Ficha Socioeconómica) */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 liquid-glass rounded-3xl p-8 md:p-10 border border-white/5"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-serif text-white">Ficha Socioeconómica</h3>
                  <p className="text-xs text-white/40">Filtro inicial y obligatorio para postulaciones</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-white/50 block uppercase tracking-wider font-semibold">Paso</span>
                  <span className="text-xl md:text-2xl font-serif text-white">{step} <span className="text-xs text-white/30">de 4</span></span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-white/10 h-1 rounded-full mb-8 overflow-hidden">
                <motion.div 
                  className="h-full bg-white/70 rounded-full"
                  initial={{ width: '25%' }}
                  animate={{ width: `${step * 25}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Error display */}
              {formError && (
                <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                  {formError}
                </div>
              )}

              {/* Form Element */}
              {!formSubmitted ? (
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  
                  {/* Step Transitions using AnimatePresence */}
                  <AnimatePresence mode="wait">
                    {step === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-2 flex items-center gap-2">
                          <User className="w-4 h-4" /> Perfil Profesional
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-white/60 mb-1.5 font-medium">Nombre Completo *</label>
                            <input 
                              type="text" 
                              name="nombre"
                              value={formData.nombre}
                              onChange={handleInputChange}
                              placeholder="Ej. Juan Pérez"
                              className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs text-white/60 mb-1.5 font-medium">Correo Electrónico *</label>
                            <input 
                              type="email" 
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="juan.perez@email.com"
                              className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-white/60 mb-1.5 font-medium">Teléfono / Celular *</label>
                            <input 
                              type="tel" 
                              name="telefono"
                              value={formData.telefono}
                              onChange={handleInputChange}
                              placeholder="+51 987 654 321"
                              className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs text-white/60 mb-1.5 font-medium">Especialidad / Profesión *</label>
                            <select 
                              name="profesion"
                              value={formData.profesion}
                              onChange={handleInputChange}
                              className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                              required
                            >
                              <option value="">Seleccionar...</option>
                              <option value="administracion">Administración</option>
                              <option value="industrial">Ingeniería Industrial</option>
                              <option value="psicologia">Psicología</option>
                              <option value="otro">Otra Carrera Afín</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Años de Experiencia Laboral *</label>
                          <input 
                            type="text" 
                            name="experiencia"
                            value={formData.experiencia}
                            onChange={handleInputChange}
                            placeholder="Ej. 1 año (mínimo 6 meses)"
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                            required
                          />
                        </div>
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-2 flex items-center gap-2">
                          <Home className="w-4 h-4" /> Entorno Familiar
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Estado Civil *</label>
                          <select 
                            name="estadoCivil"
                            value={formData.estadoCivil}
                            onChange={handleInputChange}
                            className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                            required
                          >
                            <option value="">Seleccionar...</option>
                            <option value="soltero">Soltero/a</option>
                            <option value="casado">Casado/a</option>
                            <option value="conviviente">Conviviente</option>
                            <option value="otro">Otro</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Nro. de Personas a Cargo (Dependientes)</label>
                          <input 
                            type="number" 
                            name="dependientes"
                            min="0"
                            value={formData.dependientes}
                            onChange={handleInputChange}
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Tipo de Vivienda *</label>
                          <select 
                            name="vivienda"
                            value={formData.vivienda}
                            onChange={handleInputChange}
                            className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                            required
                          >
                            <option value="">Seleccionar...</option>
                            <option value="propia">Propia</option>
                            <option value="alquilada">Alquilada</option>
                            <option value="familiar">Familiar / Multifamiliar</option>
                          </select>
                        </div>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-2 flex items-center gap-2">
                          <DollarSign className="w-4 h-4" /> Entorno Financiero
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Rango de Ingresos Mensuales Pretendidos *</label>
                          <input 
                            type="text" 
                            name="ingresos"
                            value={formData.ingresos}
                            onChange={handleInputChange}
                            placeholder="Ej. S/. 1,500 - S/. 2,000"
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Distribución Principal de Gastos (Opcional)</label>
                          <input 
                            type="text" 
                            name="gastos"
                            value={formData.gastos}
                            onChange={handleInputChange}
                            placeholder="Ej. Estudios, Alimentación, Transporte"
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Principal Meta Financiera a Corto Plazo *</label>
                          <input 
                            type="text" 
                            name="metaFinanciera"
                            value={formData.metaFinanciera}
                            onChange={handleInputChange}
                            placeholder="Ej. Financiar estudios de especialización, independencia"
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all"
                            required
                          />
                        </div>
                      </motion.div>
                    )}

                    {step === 4 && (
                      <motion.div
                        key="step4"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="text-sm font-semibold uppercase tracking-wider text-white/60 mb-2 flex items-center gap-2">
                          <Flame className="w-4 h-4" /> Salud &amp; Equilibrio de Vida
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-white/60 mb-1.5">
                            <span>Balance de Vida Deseado *</span>
                            <span>{formData.balanceVida} / 10</span>
                          </div>
                          <input 
                            type="range" 
                            name="balanceVida"
                            min="1"
                            max="10"
                            value={formData.balanceVida}
                            onChange={handleInputChange}
                            className="w-full accent-white h-1 bg-white/10 rounded-lg outline-none cursor-pointer"
                          />
                          <div className="flex justify-between text-[10px] text-white/30 mt-1">
                            <span>Prioridad Productividad</span>
                            <span>Equilibrio Óptimo</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">¿Ha experimentado síntomas de Burnout anteriormente? *</label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer">
                              <input 
                                type="radio" 
                                name="burnout"
                                value="si"
                                checked={formData.burnout === 'si'}
                                onChange={handleInputChange}
                                className="accent-white"
                              /> Sí
                            </label>
                            <label className="flex items-center gap-2 text-sm text-white/80 cursor-pointer">
                              <input 
                                type="radio" 
                                name="burnout"
                                value="no"
                                checked={formData.burnout === 'no'}
                                onChange={handleInputChange}
                                className="accent-white"
                              /> No
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-white/60 mb-1.5 font-medium">Condición Especial de Salud o Ergonomía (Opcional)</label>
                          <textarea 
                            name="condicionSalud"
                            value={formData.condicionSalud}
                            onChange={handleInputChange}
                            placeholder="Ej. Diagnóstico médico lumbar que requiere silla ergonómica."
                            className="w-full bg-white/[0.02] border border-white/10 focus:border-white/40 focus:bg-white/5 rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-all h-24 resize-none"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Nav Buttons */}
                  <div className="flex justify-between items-center pt-6 border-t border-white/10 mt-6">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={prevStep}
                        className="bg-white/5 hover:bg-white/10 border border-white/5 text-white/70 hover:text-white rounded-full px-5 py-2.5 text-xs font-semibold transition-all flex items-center gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" /> Anterior
                      </button>
                    ) : (
                      <div />
                    )}

                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={nextStep}
                        className="liquid-glass border border-white/10 hover:border-white/30 text-white rounded-full px-5 py-2.5 text-xs font-semibold transition-all flex items-center gap-2 ml-auto"
                      >
                        Siguiente <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="bg-white text-black hover:bg-white/90 font-bold rounded-full px-6 py-2.5 text-xs transition-all flex items-center gap-2 ml-auto shadow-lg shadow-white/10"
                      >
                        Enviar Postulación <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 flex flex-col items-center justify-center gap-4"
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 border border-white/20 flex items-center justify-center mb-2">
                    <CheckCircle2 className="w-8 h-8 text-white/80" />
                  </div>
                  <h4 className="text-2xl font-serif text-white">Postulación Recibida</h4>
                  <p className="text-sm text-white/60 max-w-sm mx-auto leading-relaxed font-light">
                    Gracias por completar la Ficha Socioeconómica, <strong>{formData.nombre}</strong>. Nuestro equipo directivo revisará tus datos y se pondrá en contacto pronto.
                  </p>
                  <button 
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setStep(1);
                      setFormData({
                        nombre: '',
                        email: '',
                        telefono: '',
                        profesion: '',
                        experiencia: '',
                        estadoCivil: '',
                        dependientes: '0',
                        vivienda: '',
                        ingresos: '',
                        gastos: '',
                        metaFinanciera: '',
                        balanceVida: '5',
                        burnout: 'no',
                        condicionSalud: ''
                      });
                    }}
                    className="mt-4 text-xs text-white/40 hover:text-white underline transition-colors"
                  >
                    Enviar otra postulación
                  </button>
                </motion.div>
              )}
            </motion.div>

          </div>
        </div>
      </section>

      {/* SECTION 6: DIAGNÓSTICO (DNC) & PLAN DE TRABAJO (BLUEPRINT 2026) */}
      <section 
        id="plan" 
        className="bg-black pt-10 pb-32 px-6 relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom,_rgba(255,255,255,0.03)_0%,_transparent_75%)]"
      >
        {/* Background Image with edge fades for seamless transition */}
        <img src={bgPlan} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" style={{ mixBlendMode: 'luminosity' }} />
        {/* Top fade: black → image */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black to-transparent z-[2] pointer-events-none" />
        {/* Bottom fade: image → black */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent z-[2] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          
          {/* Blueprint Section (Impacto Proyectado) */}
          <div className="mb-28">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold">Blueprint 2026</span>
              <h2 className="text-4xl md:text-6xl text-white font-serif mt-2">Impacto Proyectado</h2>
              <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-light">
                Metas científicas proyectadas para la mejora de indicadores clave en las organizaciones que implementan el programa integral.
              </p>
            </motion.div>

            {/* Metric Counters Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Clima Laboral", target: 78, desc: "Aumento promedio de satisfacción interna" },
                { label: "Bienestar Psicológico", target: 82, desc: "Reducción de fatiga y estrés percibido" },
                { label: "Eficiencia Operativa", target: 88, desc: "Alineación de objetivos y cumplimiento MOF" },
                { label: "Sostenibilidad", target: 95, desc: "Permanencia laboral del talento clave" }
              ].map((metric, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="liquid-glass rounded-2xl p-6 text-center flex flex-col justify-between items-center border border-white/5"
                >
                  <div className="mb-4">
                    <span className="text-xs text-white/50 uppercase tracking-widest block mb-1">{metric.label}</span>
                    <div className="h-px w-8 bg-white/20 mx-auto" />
                  </div>
                  <AnimatedCounter value={metric.target} />
                  <p className="text-[10px] text-white/40 mt-4 max-w-[150px] mx-auto leading-tight">{metric.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Timeline + DNC Diagnóstico Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Plan de Trabajo - Modelo Kirkpatrick (Timeline) */}
            <div className="lg:col-span-6">
              <span className="text-xs uppercase tracking-[0.25em] text-white/50 font-semibold block mb-2">Evaluación de Resultados</span>
              <h3 className="text-3xl md:text-4xl text-white font-serif mb-8">Plan de Trabajo: Kirkpatrick</h3>
              
              <div className="border-l border-white/20 ml-4 space-y-10 relative">
                {[
                  {
                    step: "Fase 1",
                    title: "Reacción y Aprendizaje",
                    desc: "Implementamos diagnósticos iniciales (pre-test) de competencias y clima laboral. Al finalizar cada taller o intervención, aplicamos evaluaciones post-test rápidas para medir la asimilación inmediata y satisfacción del colaborador."
                  },
                  {
                    step: "Fase 2",
                    title: "Conductual",
                    desc: "Seguimiento formal entre los 30 y 60 días posteriores a la capacitación. Evaluamos los cambios en los hábitos de trabajo, el uso de las políticas de desconexión digital y el nivel de integración de funciones según el MOF."
                  },
                  {
                    step: "Fase 3",
                    title: "ROI e Impacto en Negocio",
                    desc: "Medición cuantitativa del Retorno de Inversión. Analizamos la reducción en la tasa de ausentismo por salud mental, incremento de la productividad y disminución de costos por rotación del personal clave."
                  }
                ].map((phase, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                    className="relative pl-8"
                  >
                    {/* Glowing Bullet */}
                    <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white border border-black shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                    
                    <span className="text-[10px] text-white/40 uppercase tracking-widest block font-bold mb-1">{phase.step}</span>
                    <h4 className="text-xl font-serif text-white mb-2">{phase.title}</h4>
                    <p className="text-white/60 text-xs md:text-sm font-light leading-relaxed">{phase.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* DNC Diagnóstico Form */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="liquid-glass rounded-3xl p-8 border border-white/5"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif text-white">Autodiagnóstico DNC Rápido</h3>
                    <p className="text-xs text-white/40">Diagnóstico preliminar de necesidades de capacitación</p>
                  </div>
                </div>

                {!dncResult ? (
                  <form onSubmit={handleDncSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs text-white/60 mb-2 font-medium">1. Tamaño de la Organización *</label>
                      <select 
                        value={dncAnswers.size} 
                        onChange={(e) => setDncAnswers({ ...dncAnswers, size: e.target.value })}
                        className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                        required
                      >
                        <option value="">Seleccionar...</option>
                        <option value="micro">Microempresa (1-10 colaboradores)</option>
                        <option value="pyme">PYME (11-100 colaboradores)</option>
                        <option value="grande">Corporativo (+100 colaboradores)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-white/60 mb-2 font-medium">2. Principal Desafío Actual *</label>
                      <select 
                        value={dncAnswers.challenge} 
                        onChange={(e) => setDncAnswers({ ...dncAnswers, challenge: e.target.value })}
                        className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                        required
                      >
                        <option value="">Seleccionar...</option>
                        <option value="burnout">Estrés alto / Burnout recurrente</option>
                        <option value="clima">Falta de comunicación / Clima tenso</option>
                        <option value="funciones">Desorganización en roles / Funciones confusas</option>
                        <option value="desempeño">Bajo rendimiento productivo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-white/60 mb-2 font-medium">3. Urgencia para la intervención *</label>
                      <select 
                        value={dncAnswers.urgency} 
                        onChange={(e) => setDncAnswers({ ...dncAnswers, urgency: e.target.value })}
                        className="w-full bg-neutral-950 border border-white/10 focus:border-white/40 rounded-lg px-4 py-3 text-sm text-white outline-none transition-all"
                        required
                      >
                        <option value="">Seleccionar...</option>
                        <option value="inmediata">Crítica (Menos de 1 mes)</option>
                        <option value="media">Medio Plazo (1-3 meses)</option>
                        <option value="baja">Planificación Preventiva</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-white text-black hover:bg-white/95 font-bold rounded-lg py-3 text-sm transition-all shadow-md shadow-white/5 active:scale-[0.98]"
                    >
                      Generar Plan Recomendado
                    </button>
                  </form>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                      <span className="text-[10px] text-white/40 uppercase tracking-widest block mb-1">Enfoque Sugerido</span>
                      <p className="text-sm font-serif italic text-white font-medium">
                        "{dncResult}"
                      </p>
                    </div>

                    <div className="text-xs text-white/60 leading-relaxed font-light">
                      Nuestras directoras estratégicas pueden realizar un diagnóstico profundo y validar este plan con un DNC oficial. Agende una videollamada para definir la hoja de ruta sin compromiso.
                    </div>

                    <div className="flex gap-4">
                      <button
                        onClick={() => setDncResult(null)}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-white/80 rounded-lg py-2.5 text-xs font-semibold transition-all border border-white/5"
                      >
                        Reiniciar
                      </button>
                      
                      <a
                        href="https://wa.me/51987654321?text=Hola%20Bio%20Talento,%20quiero%20agendar%20un%20diagnóstico%20organizacional."
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 bg-white text-black font-bold hover:bg-white/90 rounded-lg py-2.5 text-xs transition-all text-center flex items-center justify-center gap-1.5"
                      >
                        Agendar Diagnóstico <ChevronRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-black py-12 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
              <span className="font-serif italic font-bold text-white text-xs">B</span>
            </div>
            <span className="font-serif text-lg tracking-wider text-white">Bio Talento</span>
          </div>

          <p className="text-xs text-white/40 font-light text-center md:text-right">
            &copy; {new Date().getFullYear()} Bio Talento. Todos los derechos reservados. <br />
            Desarrollo de Talento Profesional y Bienestar Laboral. Evidencia Científica &amp; Rigor Organizacional.
          </p>
        </div>
      </footer>

    </div>
  );
}
