import React, { useState, useEffect, useRef } from 'react';

// --- CONSTANTS ---
const HERO_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85';
const SECTION2_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114219_414dfe80-f15c-4e25-bf52-b13721f4bd88.png&w=1280&q=85';
const SECTION3_IMG1 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115253_c19ab167-8dd5-48b4-967d-b9f0d9d6e8fb.png&w=1280&q=85';
const SECTION3_IMG2 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115237_fc519057-6e87-4abf-999a-9610b8b085b4.png&w=1280&q=85';
const SECTION3_BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114355_752ba9e6-0942-4abb-9047-5d9bb16632e9.png&w=1280&q=85';

const featureBars = ['Advanced Dentistry', 'High Quality Equipment', 'Friendly Staff'];

const initialServices = [
  { name: 'Dental\nVeneers', num: '01', active: true },
  { name: 'Dental\nCrowns', num: '02', active: false },
  { name: 'Teeth\nWhitening', num: '03', active: false },
  { name: 'Dental\nImplants', num: null, active: false },
];

interface Position {
  x: number;
  y: number;
  sw: number;
  sh: number;
}

// --- HOOKS ---

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    
    setIsMobile(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  return isMobile;
}

function useMaskPositions(
  sectionRef: React.RefObject<HTMLElement | null>,
  cardsRef: React.MutableRefObject<(HTMLElement | null)[]>
) {
  const [positions, setPositions] = useState<Position[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const updatePositions = () => {
      const sectionRect = section.getBoundingClientRect();
      const sw = sectionRect.width;
      const sh = sectionRect.height;
      
      const newPositions = cardsRef.current.map((card) => {
        if (!card) return { x: 0, y: 0, sw, sh };
        const cardRect = card.getBoundingClientRect();
        return {
          x: cardRect.left - sectionRect.left,
          y: cardRect.top - sectionRect.top,
          sw,
          sh,
        };
      });
      
      setPositions(newPositions);
    };

    const observer = new ResizeObserver(() => {
      updatePositions();
    });

    observer.observe(section);
    updatePositions();
    
    window.addEventListener('resize', updatePositions);
    window.addEventListener('scroll', updatePositions);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePositions);
      window.removeEventListener('scroll', updatePositions);
    };
  }, [sectionRef, cardsRef]);

  return positions;
}

function useImageWidth(bgImage: string, sectionRef: React.RefObject<HTMLElement | null>) {
  const [imageWidth, setImageWidth] = useState<number>(0);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = bgImage;
    img.onload = () => {
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
  }, [bgImage]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const updateWidth = () => {
      if (!naturalSize) return;
      const sectionRect = section.getBoundingClientRect();
      const sectionHeight = sectionRect.height || section.clientHeight;
      const renderWidth = naturalSize.w * (sectionHeight / naturalSize.h);
      setImageWidth(renderWidth);
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });
    observer.observe(section);

    window.addEventListener('resize', updateWidth);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [naturalSize, sectionRef]);

  return imageWidth;
}

function useStaggeredReveal(count: number, threshold = 0.15) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [threshold]);

  const getAnimStyle = (index: number): React.CSSProperties => {
    const delay = index * 120;
    return {
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
    };
  };

  return { containerRef, getAnimStyle };
}

// --- COMPONENTS ---

interface MaskedCardProps {
  bgImage: string;
  position?: Position;
  imageWidth: number;
  focalX: number;
  className?: string;
  children?: React.ReactNode;
  cardRef?: (node: HTMLElement | null) => void;
  style?: React.CSSProperties;
  id?: string;
  key?: React.Key;
}

function MaskedCard({
  bgImage,
  position,
  imageWidth,
  focalX,
  className = '',
  children,
  cardRef,
  style = {},
  id,
}: MaskedCardProps) {
  const maskStyle: React.CSSProperties = position
    ? {
        backgroundImage: `url(${bgImage})`,
        backgroundSize: `auto ${position.sh}px`,
        backgroundPosition: `-${position.x + (imageWidth > position.sw ? (imageWidth - position.sw) * focalX : 0)}px -${position.y}px`,
        backgroundRepeat: 'no-repeat',
      }
    : {
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };

  return (
    <div
      id={id}
      ref={cardRef as React.LegacyRef<HTMLDivElement>}
      className={className}
      style={{ ...maskStyle, ...style }}
    >
      {children}
    </div>
  );
}

interface SplashScreenProps {
  onComplete: () => void;
}

function SplashScreen({ onComplete }: SplashScreenProps) {
  const [count, setCount] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setCount(current);
      if (current >= 100) {
        clearInterval(interval);
        
        setTimeout(() => {
          setExiting(true);
        }, 200);

        setTimeout(() => {
          onComplete();
        }, 900);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      id="splash-screen"
      className={`fixed inset-0 bg-white z-[100] flex items-end justify-start transition-opacity duration-700 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div id="splash-counter" className="text-7xl md:text-9xl font-bold tabular-nums p-6 md:p-10 leading-none text-black select-none">
        {count}
      </div>
    </div>
  );
}

// --- MAIN APPLICATION ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  // Sections and Staggered reveals
  const section1Ref = useRef<HTMLElement | null>(null);
  const section2Ref = useRef<HTMLElement | null>(null);

  const s1Reveal = useStaggeredReveal(4, 0.15);
  const s2Reveal = useStaggeredReveal(4, 0.15);
  const s3Reveal = useStaggeredReveal(4, 0.15);

  // Card ref setups for masking
  const s1CardsRef = useRef<(HTMLElement | null)[]>([]);
  const s2CardsRef = useRef<(HTMLElement | null)[]>([]);

  const setS1CardRef = (index: number) => (el: HTMLElement | null) => {
    s1CardsRef.current[index] = el;
  };

  const setS2CardRef = (index: number) => (el: HTMLElement | null) => {
    s2CardsRef.current[index] = el;
  };

  // Positions and width computations
  const s1Positions = useMaskPositions(section1Ref, s1CardsRef);
  const s2Positions = useMaskPositions(section2Ref, s2CardsRef);

  const imageWidth1 = useImageWidth(HERO_IMAGE, section1Ref);
  const imageWidth2 = useImageWidth(SECTION2_IMAGE, section2Ref);

  // Interactive Services State
  const [servicesState, setServicesState] = useState(initialServices);

  const handleServiceClick = (index: number) => {
    setServicesState(
      servicesState.map((svc, i) => ({
        ...svc,
        active: i === index,
      }))
    );
  };

  // Handle body scroll locking when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const s1FocalX = isMobile ? 0.7 : 0.8;
  const s2FocalX = isMobile ? 0.65 : 0.8;

  return (
    <div className="bg-white min-h-screen flex flex-col relative selection:bg-neutral-900 selection:text-white">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* FIXED NAVBAR */}
      <nav id="main-navbar" className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6 py-2 md:py-3 bg-white/80 backdrop-blur-md border-b border-black/5">
        <div id="navbar-logo" className="flex flex-col cursor-pointer select-none" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none text-black">Dental</span>
          <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none text-black mt-0.5">Health</span>
          <span className="text-[8px] md:text-[9px] font-medium leading-none mt-2 uppercase tracking-widest text-neutral-500">quality healthcare</span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <span className="text-sm font-semibold text-black tracking-tight">Dental Emergency: +1 (201) 555-0199</span>
          <button
            id="btn-menu-desktop"
            onClick={() => setIsMenuOpen(true)}
            className="px-6 py-3 bg-white rounded-full border border-black text-sm font-semibold text-black hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer shadow-sm"
          >
            Menu
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          id="btn-hamburger"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden w-10 h-10 flex items-center justify-center relative z-50 focus:outline-none"
          aria-label="Toggle Menu"
        >
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              isMenuOpen ? 'rotate-45 translate-y-0' : '-translate-y-2'
            }`}
          />
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              isMenuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
            }`}
          />
          <span
            className={`absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              isMenuOpen ? '-rotate-45 translate-y-0' : 'translate-y-2'
            }`}
          />
        </button>

        {/* Menu overlay (both Desktop and Mobile compatible) */}
        <div
          id="menu-overlay"
          className={`fixed inset-0 z-40 transition-all duration-500 ${
            isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {/* Backdrop */}
          <div
            id="menu-backdrop"
            className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-500"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Panel */}
          <div
            id="menu-panel"
            className={`absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] flex flex-col justify-center py-12 px-8 ${
              isMenuOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex flex-col justify-center h-full gap-4">
              {['Home', 'Services', 'About', 'Gallery', 'Contact'].map((item, i) => (
                <a
                  key={item}
                  id={`nav-link-${item.toLowerCase()}`}
                  href={`#${item.toLowerCase() === 'home' ? 'hero' : item.toLowerCase()}`}
                  onClick={() => setIsMenuOpen(false)}
                  className={`text-4xl font-bold text-black hover:text-neutral-500 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] transform ${
                    isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                  }`}
                  style={{ transitionDelay: `${100 + i * 60}ms` }}
                >
                  {item}
                </a>
              ))}
              
              {/* Bottom section */}
              <div
                id="menu-panel-bottom"
                className={`mt-8 pt-8 border-t border-neutral-200 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] transform ${
                  isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                }`}
                style={{ transitionDelay: '450ms' }}
              >
                <div className="text-sm font-semibold text-black mb-4">
                  Dental Emergency: +1 (201) 555-0199
                </div>
                <button
                  id="btn-book-appointment"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full px-6 py-4 bg-black rounded-full text-white text-sm font-semibold hover:bg-neutral-800 transition-colors duration-200 shadow-lg cursor-pointer"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* SECTION 1 - HERO */}
      <section
        id="hero"
        ref={(node) => {
          section1Ref.current = node;
          s1Reveal.containerRef.current = node;
        }}
        className="h-screen w-full overflow-hidden flex flex-col pt-24 md:pt-24 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
      >
        {/* 3 Feature Bars */}
        {featureBars.map((text, i) => (
          <MaskedCard
            key={text}
            id={`s1-feature-${i}`}
            bgImage={HERO_IMAGE}
            position={s1Positions[i]}
            imageWidth={imageWidth1}
            focalX={s1FocalX}
            cardRef={setS1CardRef(i)}
            className="w-full h-11 md:h-16 shrink-0 rounded-xl md:rounded-2xl overflow-hidden relative shadow-sm border border-white/10"
            style={s1Reveal.getAnimStyle(i)}
          >
            {/* Extremely subtle glass overlay to focus on the masked background visual */}
            <div className="absolute inset-0 bg-white/20 backdrop-blur-[1.5px] hover:bg-white/30 transition-all duration-300" />
            <span className="flex items-center justify-center h-full text-black text-base md:text-2xl font-bold text-center relative z-10 select-none uppercase tracking-tight">
              {text}
            </span>
          </MaskedCard>
        ))}

        {/* Main Hero Card */}
        <MaskedCard
          id="s1-hero-main"
          bgImage={HERO_IMAGE}
          position={s1Positions[3]}
          imageWidth={imageWidth1}
          focalX={s1FocalX}
          cardRef={setS1CardRef(3)}
          className="w-full flex-1 min-h-0 rounded-xl md:rounded-2xl overflow-hidden relative shadow-md"
          style={s1Reveal.getAnimStyle(3)}
        >
          {/* Transparent gradient to retain natural photographic depth and clarity */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/5" />
          
          {/* Top-left text - Hidden on mobile/tablet to completely avoid overlapping the title */}
          <div className="hidden lg:block absolute top-7 left-7 text-black text-sm font-semibold leading-5 max-w-[300px] z-10 select-none bg-white/30 backdrop-blur-md p-3.5 rounded-xl border border-white/25">
            We wish to provide professional dental services<br />that match the current technologies
          </div>
          
          {/* Bottom-left block */}
          <div className="absolute bottom-5 left-4 md:bottom-8 md:left-7 z-10">
            {/* Small badge - Hidden on mobile to keep the visual space airy and clean */}
            <span className="hidden md:inline-block text-black text-xs md:text-sm font-semibold mb-2 bg-white/30 backdrop-blur-md py-1.5 px-3 rounded-full border border-white/25 w-fit select-none">
              Trusted Dentist in West New York
            </span>
            <h1 className="text-black text-[clamp(2.5rem,8vw,8rem)] lg:text-[7.5rem] xl:text-[8.5rem] font-bold leading-[0.8] tracking-tighter select-none uppercase">
              Dental<br />Care
            </h1>
          </div>

          {/* Bottom-right text */}
          <div className="absolute bottom-5 right-4 md:bottom-8 md:right-7 text-black text-xs md:text-sm font-bold z-10 select-none bg-white/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-sm">
            Free Consultation
          </div>
        </MaskedCard>
      </section>

      {/* SECTION 2 - SMILE GALLERY */}
      <section
        id="services"
        ref={(node) => {
          section2Ref.current = node;
          s2Reveal.containerRef.current = node;
        }}
        className="min-h-screen md:h-screen w-full overflow-hidden flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
      >
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 grid-rows-[auto_auto_auto_auto] md:grid-rows-[1fr_1fr_0.8fr] gap-1.5 md:gap-2">
          
          {/* Card 0 - Top Left ("Smile Gallery") */}
          <MaskedCard
            id="s2-card-0"
            bgImage={SECTION2_IMAGE}
            position={s2Positions[0]}
            imageWidth={imageWidth2}
            focalX={s2FocalX}
            cardRef={setS2CardRef(0)}
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[160px] md:min-h-0 shadow-sm"
            style={s2Reveal.getAnimStyle(0)}
          >
            {/* Dark glass overlay for mobile readability, light for desktop */}
            <div className="absolute inset-0 bg-black/30 md:bg-white/40 backdrop-blur-[1px]" />
            <h2 className="absolute top-4 left-5 md:top-6 md:left-7 text-white md:text-black text-2xl md:text-3xl font-bold z-10 select-none">
              Smile Gallery
            </h2>
            <p className="absolute bottom-4 left-5 md:bottom-6 md:left-7 text-white md:text-black text-xs md:text-sm font-semibold z-10 select-none">
              Our cosmetic dental work
            </p>
          </MaskedCard>

          {/* Card 1 - Top Right (spans 2 rows on desktop) */}
          <MaskedCard
            id="s2-card-1"
            bgImage={SECTION2_IMAGE}
            position={s2Positions[1]}
            imageWidth={imageWidth2}
            focalX={s2FocalX}
            cardRef={setS2CardRef(1)}
            className="md:row-span-2 rounded-xl md:rounded-2xl overflow-hidden relative min-h-[200px] md:min-h-0 shadow-md"
            style={s2Reveal.getAnimStyle(1)}
          >
            <div className="absolute inset-0 bg-black/25 backdrop-blur-[0.5px]" />
            <p className="absolute bottom-20 left-5 md:bottom-28 md:left-7 text-white text-xs md:text-sm font-semibold leading-4 md:leading-5 z-10 select-none">
              If you want a gorgeous smile,<br />call us to ask about a smile makeover.
            </p>
            <button
              id="btn-call-us"
              className="absolute bottom-4 right-4 md:bottom-6 md:right-6 px-5 py-3 md:px-8 md:py-5 bg-white rounded-full text-black text-base md:text-xl font-bold z-10 hover:scale-105 transition-transform duration-200 cursor-pointer shadow-lg"
            >
              Call Us
            </button>
          </MaskedCard>

          {/* Card 2 - Bottom Left ("Smile makeover") */}
          <MaskedCard
            id="s2-card-2"
            bgImage={SECTION2_IMAGE}
            position={s2Positions[2]}
            imageWidth={imageWidth2}
            focalX={s2FocalX}
            cardRef={setS2CardRef(2)}
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[160px] md:min-h-0 shadow-sm"
            style={s2Reveal.getAnimStyle(2)}
          >
            <div className="absolute inset-0 bg-black/20 md:bg-white/30 backdrop-blur-[0.5px]" />
            <h2 className="absolute top-4 left-5 md:top-6 md:left-7 text-white md:text-black text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.9] z-10 select-none uppercase">
              Smile<br />makeover
            </h2>
          </MaskedCard>

          {/* Card 3 - Bottom Full Width (Services) */}
          <MaskedCard
            id="s2-card-3"
            bgImage={SECTION2_IMAGE}
            position={s2Positions[3]}
            imageWidth={imageWidth2}
            focalX={s2FocalX}
            cardRef={setS2CardRef(3)}
            className="col-span-1 md:col-span-2 rounded-xl md:rounded-2xl overflow-hidden relative min-h-[240px] md:min-h-0 shadow-md"
            style={s2Reveal.getAnimStyle(3)}
          >
            <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" />
            
            <div className="absolute inset-0 z-10 flex flex-wrap md:flex-nowrap gap-1.5 md:gap-2 p-2 md:p-3">
              {servicesState.map((svc, idx) => (
                <div
                  key={svc.name}
                  id={`service-sub-card-${idx}`}
                  onClick={() => handleServiceClick(idx)}
                  className={`flex-1 min-w-[calc(50%-4px)] md:min-w-0 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                    svc.active
                      ? 'bg-white/90 backdrop-blur-md shadow-lg scale-[1.01]'
                      : 'bg-white/20 backdrop-blur-xl hover:bg-white/30'
                  }`}
                >
                  <h3 className={`text-xl md:text-4xl font-bold leading-[1.05] whitespace-pre-line select-none transition-colors duration-300 ${
                    svc.active ? 'text-black' : 'text-white'
                  }`}>
                    {svc.name}
                  </h3>
                  
                  {svc.num ? (
                    <div className={`self-end w-8 h-8 md:w-12 md:h-12 rounded-full border flex items-center justify-center text-xs md:text-sm font-semibold transition-colors duration-300 ${
                      svc.active ? 'border-black text-black' : 'border-white text-white'
                    }`}>
                      {svc.num}
                    </div>
                  ) : (
                    <div className="w-8 h-8 md:w-12 md:h-12" />
                  )}
                </div>
              ))}
            </div>
          </MaskedCard>

        </div>
      </section>

      {/* SECTION 3 - IMPLANT DENTISTRY */}
      <section
        id="gallery"
        ref={s3Reveal.containerRef as React.LegacyRef<HTMLDivElement>}
        className="min-h-screen md:h-screen w-full overflow-hidden flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
      >
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2">
          
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-1.5 md:gap-2">
            
            {/* Heading Card */}
            <div
              id="s3-heading-card"
              className="rounded-xl md:rounded-2xl bg-stone-50 p-5 md:p-7 flex flex-col justify-between flex-[1.2] min-h-[180px] md:min-h-0 shadow-sm border border-black/5"
              style={s3Reveal.getAnimStyle(0)}
            >
              <h2 className="text-[clamp(2.5rem,7vw,6.5rem)] font-bold leading-[0.95] text-black select-none uppercase">
                Implant<br />Dentistry
              </h2>
              <p className="text-xs md:text-sm font-semibold text-black select-none uppercase tracking-wide">
                Restore Missing Teeth
              </p>
            </div>

            {/* Two Image Cards (side by side) */}
            <div
              id="s3-image-pair"
              className="flex gap-1.5 md:gap-2 flex-1 min-h-[140px] md:min-h-0"
              style={s3Reveal.getAnimStyle(1)}
            >
              <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden shadow-sm hover:scale-[1.02] transition-transform duration-300">
                <img
                  src={SECTION3_IMG1}
                  alt="Dental implant procedure"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden shadow-sm hover:scale-[1.02] transition-transform duration-300">
                <img
                  src={SECTION3_IMG2}
                  alt="Dental restoration"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Consultation Card */}
            <div
              id="s3-consult-card"
              className="rounded-xl md:rounded-2xl bg-zinc-200 p-5 md:p-7 flex items-end justify-between flex-[0.8] min-h-[160px] md:min-h-0 shadow-sm"
              style={s3Reveal.getAnimStyle(2)}
            >
              <div className="left-content-block">
                <p className="text-xs md:text-sm font-semibold text-black mb-2 md:mb-3 select-none uppercase tracking-wider">
                  Consultation
                </p>
                <h3 className="text-xl md:text-3xl font-bold text-black leading-6 md:leading-8 select-none">
                  Dental<br />Restoration<br />Services
                </h3>
              </div>
              <button
                id="btn-book-online"
                className="px-5 py-3 md:px-8 md:py-5 bg-white rounded-full text-black text-base md:text-xl font-bold hover:scale-105 transition-transform duration-200 cursor-pointer shadow-md"
              >
                Book Online
              </button>
            </div>

          </div>

          {/* RIGHT COLUMN: Single tall image card */}
          <div
            id="s3-tall-card"
            className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[350px] md:min-h-0 shadow-md"
            style={s3Reveal.getAnimStyle(3)}
          >
            <img
              src={SECTION3_BG}
              alt="Smiling patient"
              className="w-full h-full object-cover"
            />
            
            {/* Overlay container */}
            <div className="absolute bottom-3 left-3 right-3 md:bottom-5 md:left-5 md:right-5 flex gap-1.5 md:gap-2">
              
              {/* Overlay Card 1 (white, left) */}
              <div
                id="s3-overlay-1"
                className="flex-1 bg-white rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between h-36 md:h-52 shadow-lg hover:scale-[1.02] transition-transform duration-300 cursor-pointer"
              >
                <h4 className="text-lg md:text-2xl font-bold text-black leading-5 md:leading-7 select-none">
                  The Process<br />of Installing<br />Implants
                </h4>
                <div className="self-end w-9 h-9 md:w-12 md:h-12 rounded-full border border-black flex items-center justify-center text-black">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="rotate-[-45deg]"
                  >
                    <path
                      d="M1 7h12m0 0L8 2m5 5L8 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Overlay Card 2 (glass, right) */}
              <div
                id="s3-overlay-2"
                className="flex-1 bg-white/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between h-36 md:h-52 shadow-lg border border-white/10 hover:scale-[1.02] transition-transform duration-300 cursor-pointer"
              >
                <h4 className="text-lg md:text-2xl font-bold text-white leading-5 md:leading-7 select-none">
                  Caring<br />for Dental<br />Implants
                </h4>
                <div className="self-end w-9 h-9 md:w-12 md:h-12 rounded-full border border-white flex items-center justify-center text-white">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="rotate-[-45deg]"
                  >
                    <path
                      d="M1 7h12m0 0L8 2m5 5L8 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer id="main-footer" className="bg-neutral-950 text-white py-12 px-6 mt-1.5 md:mt-2 text-center md:text-left select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col">
            <span className="text-lg font-bold uppercase tracking-wider">Dental Health</span>
            <span className="text-xs text-neutral-400 mt-1">Quality healthcare that matches the latest technologies.</span>
          </div>
          <div className="flex flex-col md:flex-row gap-6 text-sm text-neutral-400 font-medium">
            <span>© {new Date().getFullYear()} Dental Health. All Rights Reserved.</span>
            <span className="hidden md:inline">|</span>
            <span>West New York, NY</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
