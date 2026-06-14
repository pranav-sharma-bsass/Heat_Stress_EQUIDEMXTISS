import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useInView } from 'motion/react';
import heroStadiumImg from '../assets/hero-stadium.png';
import workerBgImg from '../assets/worker-bg.png';

interface StoryIntroProps {
  dashboardId: string;
  onStartTour?: () => void;
}

export function StoryIntro({ dashboardId, onStartTour }: StoryIntroProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const scrollyRef = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const bgScale    = useTransform(scrollYProgress, [0, 1],    [1, 1.12]);
  const textY      = useTransform(scrollYProgress, [0, 1],    [0, -80]);
  const bgY        = useTransform(scrollYProgress, [0, 1],    [0, 60]);

  const { scrollYProgress: scrollyProgress } = useScroll({
    target: scrollyRef,
    offset: ['start start', 'end end'],
  });
  const overlayOpacity = useTransform(scrollyProgress, [0, 0.8, 1], [0.95, 0.4, 0.4]);

  // Slow football rotation ticker
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 50);
    return () => clearInterval(id);
  }, []);

  const footRot = (tick * 0.4) % 360;

  const scrollToDashboard = () => {
    const el = document.getElementById(dashboardId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* ================================================================= */}
      {/* SECTION 1 — CINEMATIC HERO                                        */}
      {/* ================================================================= */}
      <section
        ref={heroRef}
        className="relative overflow-hidden flex items-center justify-center"
        style={{ height: '100svh', minHeight: '620px' }}
        aria-label="Hero landing"
      >
        {/* ---- BACKGROUND LAYER ---- */}
        <motion.div
          style={{ scale: bgScale, y: bgY }}
          className="absolute inset-0 will-change-transform"
        >
          {/* Stadium image */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${heroStadiumImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 40%',
            }}
          />
          {/* Heavy cinematic gradient overlays */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(4,10,24,0.72) 0%, rgba(4,10,24,0.38) 40%, rgba(4,10,24,0.62) 70%, rgba(4,10,24,0.92) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to right, rgba(4,10,24,0.55) 0%, transparent 50%, rgba(4,10,24,0.35) 100%)',
            }}
          />

          {/* Large faded FIFA 2026 background typography */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
          >
            <span
              style={{
                fontSize: 'clamp(10rem, 28vw, 22rem)',
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: 'transparent',
                WebkitTextStroke: '1.5px rgba(255,255,255,0.055)',
                fontFamily: 'sans-serif',
                lineHeight: 1,
                userSelect: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              FIFA 2026
            </span>
          </div>

          {/* Rotating football graphic */}
          <div
            className="absolute pointer-events-none select-none"
            style={{
              bottom: '8%',
              right: '6%',
              width: 'clamp(120px, 18vw, 260px)',
              height: 'clamp(120px, 18vw, 260px)',
              opacity: 0.055,
              transform: `rotate(${footRot}deg)`,
            }}
          >
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="white">
              <circle cx="50" cy="50" r="48" fill="none" stroke="white" strokeWidth="2.5"/>
              {/* Pentagon patches */}
              <polygon points="50,8 62,18 57,32 43,32 38,18" fill="white" opacity="0.9"/>
              <polygon points="82,30 92,42 85,55 72,52 68,38" fill="white" opacity="0.9"/>
              <polygon points="75,72 80,86 66,92 56,82 62,68" fill="white" opacity="0.9"/>
              <polygon points="25,72 38,68 44,82 34,92 20,86" fill="white" opacity="0.9"/>
              <polygon points="8,42 18,30 32,38 28,52 15,55" fill="white" opacity="0.9"/>
            </svg>
          </div>

          {/* Subtle structural grid overlay */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: 0.018 }}
            aria-hidden="true"
          >
            <defs>
              <pattern id="story-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M60 0L0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#story-grid)" />
          </svg>

          {/* Ambient colour glows */}
          <div className="absolute rounded-full pointer-events-none" style={{
            top: '-20%', right: '-12%', width: '60vw', height: '60vw',
            background: 'radial-gradient(circle, #1e3a8a3a 0%, transparent 68%)',
          }}/>
          <div className="absolute rounded-full pointer-events-none" style={{
            bottom: '-18%', left: '-8%', width: '45vw', height: '45vw',
            background: 'radial-gradient(circle, #92400e28 0%, transparent 68%)',
          }}/>
          <div className="absolute rounded-full pointer-events-none" style={{
            top: '30%', left: '20%', width: '35vw', height: '35vw',
            background: 'radial-gradient(circle, #b4530010 0%, transparent 70%)',
          }}/>
        </motion.div>

        {/* ---- HERO CONTENT ---- */}
        <motion.div
          style={{ opacity: heroOpacity, y: textY, maxWidth: '72rem', margin: '0 auto' }}
          className="relative z-10 text-center px-6 w-full"
        >
          {/* Eyebrow label */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.2, ease: 'easeOut' }}
            className="flex items-center justify-center gap-4 mb-12"
          >
            <div style={{ height: '1px', width: '44px', background: 'rgba(255,255,255,0.22)' }}/>
            <span style={{
              color: 'rgba(255,255,255,0.40)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.30em',
              fontSize: '0.60rem',
              fontFamily: 'sans-serif',
            }}>
              EQUIDEM &nbsp;·&nbsp; TISS &nbsp;·&nbsp; Human Rights Research
            </span>
            <div style={{ height: '1px', width: '44px', background: 'rgba(255,255,255,0.22)' }}/>
          </motion.div>

          {/* MAIN HEADLINE — dominates screen */}
          <motion.h1
            initial={{ opacity: 0, y: 44 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: 'sans-serif',
              fontWeight: 900,
              fontSize: 'clamp(3.2rem, 10vw, 7.5rem)',
              lineHeight: 0.92,
              letterSpacing: '-0.025em',
              textTransform: 'uppercase',
              color: '#ffffff',
              textShadow: '0 4px 60px rgba(0,0,0,0.65)',
              marginBottom: '2.5rem',
            }}
          >
            WHEN STRESS<br />
            STAYS QUIET<br />
            <span style={{ color: '#7dd3fc', textShadow: '0 0 80px rgba(125,211,252,0.3)' }}>BUT HEAVY</span>
          </motion.h1>

          {/* IMPACT STATEMENT — journalistic focal point */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.78, ease: 'easeOut' }}
            style={{ marginBottom: '2.5rem' }}
          >
            {/* thin top rule */}
            <div style={{
              height: '1px',
              maxWidth: '420px',
              margin: '0 auto 1.4rem',
              background: 'linear-gradient(to right, transparent, rgba(251,191,36,0.55), transparent)',
            }}/>
            <div style={{
              display: 'inline-block',
              position: 'relative',
            }}>
              {/* Thin left accent line */}
              <div style={{
                position: 'absolute',
                left: '-1.6rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '2px',
                height: '80%',
                background: 'linear-gradient(to bottom, transparent, #fbbf24, transparent)',
                borderRadius: '2px',
              }}/>
              <p style={{
                fontFamily: 'sans-serif',
                fontWeight: 900,
                fontSize: 'clamp(1.05rem, 2.8vw, 1.55rem)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                lineHeight: 1.25,
                color: '#f8fafc',
                textShadow: '0 2px 20px rgba(0,0,0,0.5)',
              }}>
                <span style={{ color: '#ffffff' }}>THEY IGNORED THE HEAT.</span>
                {' '}
                <span style={{ color: '#fbbf24' }}>WORKERS PAID THE PRICE.</span>
              </p>
              {/* Thin right accent line */}
              <div style={{
                position: 'absolute',
                right: '-1.6rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '2px',
                height: '80%',
                background: 'linear-gradient(to bottom, transparent, #fbbf24, transparent)',
                borderRadius: '2px',
              }}/>
            </div>
            <div style={{
              height: '1px',
              maxWidth: '420px',
              margin: '1.4rem auto 0',
              background: 'linear-gradient(to right, transparent, rgba(251,191,36,0.55), transparent)',
            }}/>
          </motion.div>

          {/* Supporting sentence */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 1.1 }}
            style={{
              color: 'rgba(255,255,255,0.38)',
              fontSize: 'clamp(0.78rem, 1.8vw, 0.92rem)',
              fontFamily: 'sans-serif',
              maxWidth: '32rem',
              margin: '0 auto 1.2rem',
              lineHeight: 1.7,
              letterSpacing: '0.01em',
            }}
          >
            Behind every stadium is a workforce exposed to increasingly dangerous heat.
          </motion.p>

          {/* NEW Helper Line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.0, delay: 1.25 }}
            style={{
              color: 'rgba(255,255,255,0.65)',
              fontSize: 'clamp(0.85rem, 2vw, 1.05rem)',
              fontFamily: 'sans-serif',
              maxWidth: '36rem',
              margin: '0 auto 2.5rem',
              lineHeight: 1.6,
              letterSpacing: '0.02em',
              fontWeight: 400
            }}
          >
            Explore worker heat exposure risks across FIFA 2026 host venues.
          </motion.p>

          {/* ACTION BUTTONS */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 1.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <button
              onClick={scrollToDashboard}
              style={{
                background: 'rgba(30, 58, 138, 0.9)',
                color: '#fff',
                fontFamily: 'sans-serif',
                fontWeight: 800,
                fontSize: '0.85rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                padding: '1rem 2.2rem',
                borderRadius: '8px',
                border: '1px solid rgba(96, 165, 250, 0.4)',
                cursor: 'pointer',
                boxShadow: '0 8px 32px rgba(30,58,138,0.5)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = '#1d4ed8';
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 40px rgba(30,58,138,0.7)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(30, 58, 138, 0.9)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 32px rgba(30,58,138,0.5)';
              }}
            >
              Explore Dashboard <span style={{ color: '#93c5fd', fontSize: '1.2em' }}>&rarr;</span>
            </button>

            <button
              onClick={() => onStartTour?.()}
              style={{
                background: 'rgba(15, 23, 42, 0.65)',
                color: '#f8fafc',
                fontFamily: 'sans-serif',
                fontWeight: 800,
                fontSize: '0.85rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                padding: '1rem 2.2rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(30, 41, 59, 0.85)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255, 255, 255, 0.4)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(15, 23, 42, 0.65)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255, 255, 255, 0.2)';
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
              }}
            >
              Take Guided Tour
            </button>
          </motion.div>

          {/* CTA — elegant, minimal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.6 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}
          >
            <motion.span
              animate={{ opacity: [0.28, 0.55, 0.28] }}
              transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
              style={{
                fontFamily: 'sans-serif',
                fontWeight: 300,
                fontSize: '0.68rem',
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.45)',
              }}
            >
              ↓ &nbsp; Scroll To Continue
            </motion.span>
            <motion.div
              animate={{ scaleY: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
              transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
              style={{
                width: '1px',
                height: '36px',
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.45), transparent)',
                borderRadius: '1px',
              }}
            />
          </motion.div>
        </motion.div>

        {/* SKIP INTRODUCTION LINK */}
        <div className="absolute bottom-6 right-6 z-20">
          <button
            onClick={scrollToDashboard}
            className="text-[10px] sm:text-xs text-white/30 hover:text-white/80 transition-colors font-sans uppercase tracking-widest cursor-pointer outline-none bg-transparent border-0"
          >
            Skip Introduction
          </button>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 2 — WHY THIS MATTERS (worker image as full background)   */}
      {/* ================================================================= */}
      <section
        ref={scrollyRef}
        className="relative w-full bg-slate-950"
        aria-label="Context — Why this matters"
      >
        {/* ---- STICKY BACKGROUND LAYER ---- */}
        <div className="sticky top-0 w-full h-[100svh] overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${workerBgImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          {/* Dynamic Heavy dark overlay for readability, fading out as you scroll */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, #020612 0%, #070f28 40%, #020612 100%)',
              opacity: overlayOpacity,
            }}
          />
          {/* Subtle gradient reinforcement at edges (constant) */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(to bottom, rgba(2,6,18,0.7) 0%, transparent 20%, transparent 80%, rgba(2,6,18,0.8) 100%)',
          }}/>
        </div>

        {/* ---- SCROLLING CONTENT PANELS ---- */}
        <div className="relative z-10" style={{ marginTop: '-100svh' }}>
          
          {/* Panel 1 */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center"
            >
              <h2 style={{
                fontFamily: 'sans-serif',
                fontWeight: 900,
                color: '#f8fafc',
                letterSpacing: '-0.02em',
                lineHeight: 0.94,
                textTransform: 'uppercase',
                fontSize: 'clamp(3rem, 8vw, 6rem)',
                textShadow: '0 10px 40px rgba(0,0,0,0.8)'
              }}>
                WHY THIS<br />
                <span style={{ color: '#7dd3fc' }}>MATTERS</span>
              </h2>
            </motion.div>
          </div>

          {/* Panel 2 */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center max-w-4xl"
            >
              <p className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight font-sans drop-shadow-2xl" style={{ textShadow: '0 4px 30px rgba(0,0,0,0.8)' }}>
                FIFA 2026 spans <span className="text-blue-400">3 countries</span> and <span className="text-red-400">16 host venues</span>.
              </p>
            </motion.div>
          </div>

          {/* Panel 3 */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.4 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="max-w-2xl w-full"
            >
              <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-8 md:mb-12 font-sans drop-shadow-2xl" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>
                Behind every venue are workers involved in:
              </h3>
              <ul className="space-y-4 md:space-y-6 ml-4 md:ml-8">
                {['Construction', 'Maintenance', 'Security', 'Transport', 'Event Operations'].map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.8 }}
                    transition={{ duration: 0.5, delay: i * 0.15 }}
                    className="text-xl md:text-3xl lg:text-4xl font-semibold text-slate-200 flex items-center gap-4 drop-shadow-lg"
                    style={{ textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}
                  >
                    <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-blue-500 shrink-0" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Panel 4 */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center max-w-4xl"
            >
              <p className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-300 leading-tight font-sans" style={{ textShadow: '0 4px 30px rgba(0,0,0,0.8)' }}>
                Heat exposure is often <span className="text-white italic">invisible.</span><br/><br/>
                But its consequences are <span className="text-rose-500">not.</span>
              </p>
            </motion.div>
          </div>

          {/* Panel 5 */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center max-w-5xl bg-slate-900/40 p-8 md:p-12 rounded-3xl backdrop-blur-sm border border-white/10"
            >
              <p className="text-2xl md:text-4xl lg:text-5xl font-bold text-slate-100 leading-snug font-sans drop-shadow-2xl" style={{ textShadow: '0 4px 30px rgba(0,0,0,0.8)' }}>
                This observatory identifies where dangerous <span className="text-amber-400">heat exposure</span> may occur and where stronger <span className="text-emerald-400">worker protections</span> may be needed.
              </p>
            </motion.div>
          </div>

          {/* Panel 5b — Major Findings */}
          <div className="h-[100svh] flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-left max-w-5xl w-full bg-slate-900/40 p-8 md:p-12 rounded-3xl backdrop-blur-sm border border-white/10 max-h-[85svh] overflow-y-auto"
            >
              <h2 style={{
                fontFamily: 'sans-serif',
                fontWeight: 900,
                color: '#f8fafc',
                letterSpacing: '-0.02em',
                lineHeight: 0.94,
                textTransform: 'uppercase',
                fontSize: 'clamp(2.25rem, 6vw, 4.5rem)',
                textShadow: '0 10px 40px rgba(0,0,0,0.8)'
              }}>
                MAJOR<br />
                <span style={{ color: '#7dd3fc' }}>FINDINGS</span>
              </h2>

              <h3 className="text-lg md:text-2xl font-black text-white mt-8 mb-6 font-sans tracking-tight drop-shadow-2xl">
                HERE ARE THE MAJOR FINDINGS:
              </h3>

              <div className="space-y-5 text-sm md:text-lg text-slate-200 leading-relaxed font-sans drop-shadow-2xl" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>
                <p>
                  <span className="font-black text-white">1.</span> 14 of the 16 stadiums recorded peak Wet-Bulb Globe Temperature (WBGT) levels above the 28°C threshold during construction. Under FIFPRO heat guidelines, such conditions are classified as "concerning" due to the heightened risk posed to workers' health and safety. Despite this, evidence suggests that potentially construction activities continued during these peak heat periods. This apparent inconsistency between established heat-safety standards and on-ground labour practices raises serious questions about compliance with FIFA-aligned guidelines, as well as broader concerns regarding labour rights, occupational safety, and worker welfare.
                </p>
                <p>
                  <span className="font-black text-white">2.</span> WBGT also gets affected by geographical locations and work areas. Greater WBGT values are visible in stadiums located near water bodies.
                </p>
                <p>
                  <span className="font-black text-white">3.</span> 1 out of each 10 days has peak WBGT on an average among stadiums.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Panel 6 */}
          <div className="h-[100svh] flex flex-col items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="text-center bg-slate-900/40 p-8 md:p-16 rounded-3xl backdrop-blur-sm border border-white/10"
            >
              <h3 className="text-3xl md:text-5xl font-black text-white mb-10 font-sans tracking-tight drop-shadow-2xl" style={{ textShadow: '0 4px 30px rgba(0,0,0,0.8)' }}>
                Ready to explore the observatory?
              </h3>
              <button
                onClick={scrollToDashboard}
                className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 md:px-12 md:py-5 bg-blue-700 hover:bg-blue-600 text-white rounded-2xl text-lg md:text-xl font-black uppercase tracking-widest transition-all hover:-translate-y-1 shadow-[0_8px_30px_rgba(29,78,216,0.5)] hover:shadow-[0_12px_40px_rgba(29,78,216,0.7)] outline-none border-2 border-blue-500/50 cursor-pointer"
              >
                Explore Dashboard
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </motion.div>
          </div>

        </div>
      </section>
    </>
  );
}
