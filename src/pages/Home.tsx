import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Star, CheckCircle2, ChevronDown, ChevronUp,
  Shield, Clock, Award, Leaf, Phone, MapPin, MessageSquare, X,
} from 'lucide-react';
import { useCurrentUser } from '../store';
import Logo from '../components/Logo';
import logoOnLight from '../imports/logo-onlight.png';
// Local, not a stock URL. Generated for this brand: a Filipino cleaner instead
// of the stock photo's model. A stock URL can be swapped or rate-limited under
// us; this ships with the bundle.
import cleanerPortraitImg from '../imports/cleaner-portrait.webp';
// One kitchen, two states. The stock pair showed two different rooms, which made
// the comparison decorative rather than honest — you cannot see what changed.
import kitchenBeforeImg from '../imports/kitchen-before.webp';
import kitchenAfterImg from '../imports/kitchen-after.webp';
import ReviewCard from '../components/ReviewCard';
import { fetchReviews, isMissingTable, type ReviewRow } from '../lib/supabase';

/* ─── image constants ─────────────────────────────────────────── */
const IMG = {
  heroBg:       'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1600&h=900&fit=crop&auto=format',
  cleanerPortrait: cleanerPortraitImg,
  phoneTop:     'https://images.unsplash.com/photo-1628745277862-bc0b2d68c50c?w=400&h=220&fit=crop&auto=format',
  phoneBottom:  'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?w=400&h=220&fit=crop&auto=format',
  whyUs:        cleanerPortraitImg,
  serviceBg:    'https://images.unsplash.com/photo-1779345169505-be7319f62b97?w=1200&h=600&fit=crop&auto=format',
  beforeClean:  kitchenBeforeImg,
  afterClean:   kitchenAfterImg,
  commercial:   'https://images.unsplash.com/photo-1497366216548-37526070297c?w=700&h=500&fit=crop&auto=format',
  condo:        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop&auto=format',
  livingRoom:   'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop&auto=format',
  kitchen:      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=300&fit=crop&auto=format',
  team:         'https://images.pexels.com/photos/6197113/pexels-photo-6197113.jpeg?w=800&h=500&fit=crop&auto=compress',
  moveIn:       'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&h=300&fit=crop&auto=format',
  postConstruction: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop&auto=format',
  office:       'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&h=300&fit=crop&auto=format',
  specialized:  'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&h=300&fit=crop&auto=format',
};

const SERVICES = [
  { name: 'Residential Cleaning', img: IMG.livingRoom },
  { name: 'Deep Cleaning', img: IMG.kitchen },
  { name: 'Move-In / Move-Out', img: IMG.moveIn },
  { name: 'Post-Construction', img: IMG.postConstruction },
  { name: 'Commercial Cleaning', img: IMG.commercial },
  { name: 'Condo Cleaning', img: IMG.condo },
  { name: 'Office Cleaning', img: IMG.office },
  { name: 'Specialized Cleaning', img: IMG.specialized },
];

const TESTIMONIALS = [
  { name: 'Catherine Liu', location: 'Yorkville, Toronto', rating: 5, quote: "Luxurious Cleaning Co. transformed my penthouse. The team is meticulous, discreet, and professional. I've never trusted anyone else with my home.", service: 'Gold Member — Bi-Weekly' },
  { name: 'David Okonkwo', location: 'Forest Hill, Toronto', rating: 5, quote: "After renovation, I expected weeks of dust. The post-construction team had our home looking perfect within a single day. Absolutely remarkable.", service: 'Post-Construction' },
  { name: 'Marina Petrov', location: 'Rosedale, Toronto', rating: 5, quote: "The real-time updates and photos through the portal give me complete peace of mind while I travel. Worth every penny.", service: 'Silver Member — Weekly' },
];

const FAQS = [
  { q: 'Are your cleaners vetted and insured?', a: "Yes. Every cleaner undergoes background checks, reference verification, and our in-house training program before ever entering a client's home. All team members are fully insured and bonded." },
  { q: 'What products do you use?', a: 'We use premium, environmentally responsible cleaning products. Clients with allergies or sensitivities can specify preferences at booking. Fragrance-free and hypoallergenic options are always available.' },
  { q: 'Can I get a regular cleaning schedule?', a: 'Absolutely. We offer weekly, bi-weekly, and monthly schedules. Membership plans include priority booking and preferred scheduling.' },
  { q: 'What is the real-time update feature?', a: 'Through your customer portal, your assigned cleaner uploads before, during, and after photos at key milestones. You receive notifications at each stage.' },
  { q: 'Do you service commercial properties?', a: 'Yes. Our B2B partnership program is designed for high-volume commercial clients including developers, property managers, and corporations.' },
  { q: 'How far in advance should I book?', a: 'We recommend 48–72 hours for standard bookings. Gold members have access to urgent cleaning. For large post-construction projects, two weeks is ideal.' },
];

/* ─── Phone mockup component ─────────────────────────────────── */
function PhoneMockup() {
  return (
    <div className="relative w-[260px] mx-auto select-none">
      {/* Phone shell */}
      <div
        className="relative z-10 rounded-[3rem] border-[6px] border-[#2a2520] bg-[#1a1612] shadow-[0_30px_80px_rgba(0,0,0,0.7)] overflow-hidden"
        style={{ height: 530 }}
      >
        {/* Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-[#1a1612] rounded-full z-20" />

        {/* Screen: Google Business card style */}
        <div className="absolute inset-0 bg-white flex flex-col overflow-hidden">

          {/* Top bar */}
          <div className="bg-[#1a73e8] px-3 py-2 flex items-center gap-2 shrink-0">
            <div className="w-4 h-4 bg-white/30 rounded-sm" />
            <div className="text-white text-[9px] font-medium truncate flex-1">Luxurious Cleaning Co.</div>
          </div>

          {/* Photo grid */}
          <div className="grid grid-cols-2 gap-0.5 shrink-0" style={{ height: 130 }}>
            <img src={IMG.phoneTop}   alt="clean kitchen"  className="w-full h-full object-cover" />
            <img src={IMG.phoneBottom} alt="clean living room" className="w-full h-full object-cover" />
          </div>

          {/* Business info */}
          <div className="px-3 py-2.5 flex-1 overflow-hidden">
            {/* Logo + name */}
            <div className="flex items-center gap-2 mb-1.5">
              {/* The mockup's screen is white in BOTH themes, so this is the
                  on-light wordmark explicitly — not the theme-driven Logo,
                  which would show the white version here in dark mode. */}
              <img src={logoOnLight} alt="Luxurious Cleaning Co." className="w-10 h-10 object-contain rounded-full shrink-0" />
              <div>
                <div className="text-[10px] font-bold text-gray-900 leading-tight">Luxurious Cleaning Co.</div>
                <div className="text-[8px] text-gray-500">Cleaning service</div>
              </div>
            </div>

            {/* Stars */}
            <div className="flex items-center gap-1 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={8} className="fill-[#F5A623] text-[#F5A623]" />
              ))}
              <span className="text-[8px] text-gray-600 ml-0.5">5.0 (9)</span>
            </div>

            <div className="flex items-center gap-1 mb-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[8px] text-emerald-600 font-medium">Always open</span>
            </div>

            {/* Book Now button */}
            <div className="bg-[#1a73e8] text-white text-[9px] font-bold text-center py-1.5 rounded-sm mb-2">
              📅 Book Now
            </div>

            {/* Info rows */}
            <div className="space-y-1">
              {[
                { icon: <MapPin size={7} />, text: 'Toronto, Ontario' },
                { icon: <Phone size={7} />, text: '+1 416-555-LUXE' },
                { icon: <MessageSquare size={7} />, text: '"Always on time, always perfect."' },
              ].map((row, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[7px] text-gray-500">
                  <span className="text-gray-400 mt-px">{row.icon}</span>
                  {row.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cleaner portrait bursting out of phone — no clip, overflows naturally */}
      <div
        className="absolute -right-10 -bottom-6 z-20 pointer-events-none"
        style={{ width: 180, height: 320 }}
      >
        <img
          src={IMG.cleanerPortrait}
          alt="Professional cleaner"
          className="w-full h-full object-cover object-top"
          style={{
            maskImage: 'linear-gradient(to top, transparent 0%, black 25%)',
            WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 25%)',
          }}
        />
      </div>
    </div>
  );
}

/* ─── Feature block (bottom strip) ──────────────────────────── */
function FeatureBlock({
  icon,
  title,
  amber,
  darkText,
}: {
  icon: string;
  title: string;
  amber?: boolean;
  darkText?: boolean;
}) {
  const textColor = amber || darkText ? 'text-[#1C1612]' : 'text-white';
  const subColor = amber || darkText ? 'text-[#1C1612]/70' : 'text-[#F5A623]';

  const bg = amber
    ? 'bg-[#F5A623]'
    : darkText
      ? 'bg-[#FCB316]'
      : 'bg-[#1E1B16]/90 backdrop-blur-sm';

  // On a phone the three blocks sit side by side only if they are short.
  // Stacked full-width (the previous grid-cols-1) they grew to ~330px, which
  // is taller than the space the hero reserves for them — so they covered the
  // paragraph above. Laying each one out HORIZONTALLY on mobile (icon beside
  // the label instead of above it) keeps the row under ~70px and lets all
  // three fit without touching the text. From sm upward the original vertical
  // block returns unchanged.
  return (
    <div
      className={`px-5 py-4 sm:px-7 sm:py-6 flex items-center gap-4 sm:flex-col sm:items-start sm:gap-3 ${bg} border-b sm:border-b-0 sm:border-r border-[#0E0C09] last:border-b-0 last:border-r-0`}
    >
      <div className="text-2xl sm:text-3xl shrink-0">{icon}</div>

      <p
        className={`font-display font-black text-sm sm:text-base uppercase leading-tight tracking-wide ${textColor} whitespace-pre-line`}
      >
        {title}
      </p>
    </div>
  );
}


/* ─── Main component ─────────────────────────────────────────── */
export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const user = useCurrentUser();
  const navigate = useNavigate();

  // Trigger entrance animations on mount
  useEffect(() => {
    setHasAnimated(true);
  }, []);

  // The newest three reviews, written by customers in the portal.
  //
  // Failure is not an error state here. This is the landing page: if the
  // reviews table has not been created yet, or the network is slow, the
  // built-in testimonials below still render. A visitor must never see an
  // empty "Client Reviews" heading or a spinner where social proof belongs.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data, error } = await fetchReviews({ limit: 3 });
      if (cancelled) return;
      if (error) {
        if (!isMissingTable(error.message)) {
          console.error('[Home] reviews:', error.message);
        }
        return;
      }
      setReviews(data);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const hasLiveReviews = reviews.length > 0;

  function handleLandingInteraction(event: React.MouseEvent<HTMLDivElement>) {
    if (user) return;
    const target = event.target as HTMLElement;
    const interactive = target.closest('a, button');
    if (!interactive || interactive.hasAttribute('data-auth-exempt')) return;
    event.preventDefault();
    setAuthPromptOpen(true);
  }

  return (
    <div className="pt-16" data-surface="home" onClickCapture={handleLandingInteraction}>
      {authPromptOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm"
          onClick={() => setAuthPromptOpen(false)}
          data-auth-exempt
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-prompt-title"
            className="relative w-full max-w-md rounded-2xl border border-gold-400/30 bg-navy-900 px-7 py-8 text-center shadow-2xl"
            onClick={event => event.stopPropagation()}
            data-auth-exempt
          >
            <button
              type="button"
              aria-label="Close sign in prompt"
              onClick={() => setAuthPromptOpen(false)}
              className="absolute right-4 top-4 text-cream-300 hover:text-cream-100"
              data-auth-exempt
            >
              <X size={18} />
            </button>
            <Logo height={48} align="center" className="mb-5" />
            <h2 id="auth-prompt-title" className="font-serif text-2xl text-cream-100 mb-2">Welcome to Luxurious Cleaning Co.</h2>
            <p className="text-sm leading-relaxed text-cream-300 mb-7">Please sign in to continue, or create an account to get started.</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold-400 px-4 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-300"
                data-auth-exempt
              >
                Log In 
              </button>
              <button
                type="button"
                onClick={() => navigate('/login?mode=register')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gold-400/40 px-4 py-3 text-sm font-semibold text-gold-400 transition-colors hover:bg-gold-400/10"
                data-auth-exempt
              >
                Sign Up 
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ HERO ══════════════════════════════════════════════════ */}
      {/* 100svh, not 100vh: on a phone vh is measured with the browser
          chrome hidden, so a 100vh hero is taller than the screen the user
          can actually see and the bottom edge jumps as the bar collapses. */}
      <section className="relative min-h-[100svh] flex flex-col" data-over-photo>

        {/* Background photo — cleaners at work, heavily darkened */}
        <div className="absolute inset-0">
          <img
            src={IMG.heroBg}
            alt="Professional cleaning team"
            className="w-full h-full object-cover object-center"
          />
          {/* Darker overlay to hide bottom portion */}
          <div className="absolute inset-0 bg-[#0E0C09]/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E0C09]/95 via-[#0E0C09]/70 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 h-96 bg-gradient-to-t from-[#141210] via-[#141210]/95 to-transparent" />
        </div>

        {/* Main content grid */}
        <div className="relative flex-1 max-w-4xl mx-auto w-full px-6 sm:px-8 lg:px-12 flex items-center justify-center py-16 pb-10 sm:pb-32">

          {/* Centered headline and call-to-action */}
          <div className="text-center">
            {/* Eyebrow */}
            <div className={`inline-flex items-center gap-3 mb-5 transition-all duration-700 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
              <div className="w-8 h-[2px] bg-[#F5A623]" />
              <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">
                Premium · Trusted
              </span>
              <div className="w-8 h-[2px] bg-[#F5A623]" />
            </div>

            {/* The "A CLEAN YOU CAN TRUST" headline from reference */}
            <h1 className="font-display font-black uppercase leading-[0.9] mb-6">
              <span className={`block text-[clamp(3rem,6vw,5rem)] text-white tracking-tight transition-all duration-700 delay-100 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>A Clean</span>
              <span className={`block text-[clamp(3rem,6vw,5rem)] text-white tracking-tight transition-all duration-700 delay-200 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>You Can</span>
              <span
                className={`block text-[clamp(3rem,6vw,5rem)] text-[#F5A623] tracking-tight transition-all duration-700 delay-300 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ textShadow: '0 0 60px rgba(245,166,35,0.4)' }}
              >
                Trust.
              </span>
            </h1>

            <p className={`text-[#C5BEB5] text-sm leading-relaxed max-w-md mx-auto mb-8 transition-all duration-700 delay-500 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
             Luxurious Cleaning Co. is a cleaning service company that gained trust and strong pool of clients for its hotel-like cleaning services. We offer a luxurious approach in deep cleaning your home or workplace to help maintain a healthy and clean premises.
            </p>

            {/* CTA row — deliberately not rendered. The landing page opens the
                sign-in prompt on any click, so a "Book a Service" button here
                would be a dead end: the visitor is told to sign in before they
                have seen a price. Kept in the source so it is one edit away.

            <div className={`flex flex-wrap justify-center gap-3 transition-all duration-700 delay-700 ${hasAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <Link
                to="/book"
                className="flex items-center gap-2 bg-[#F5A623] hover:bg-[#fbbf4a] text-[#1C1612] font-black text-xs uppercase tracking-widest px-8 py-3.5 rounded transition-all shadow-lg shadow-[#F5A623]/25 btn-hover-lift"
              >
                Book a Service <ArrowRight size={14} />
              </Link>
              <Link
                to="/services"
                className="flex items-center gap-2 border-2 border-white/20 hover:border-[#F5A623] text-white hover:text-[#F5A623] font-bold text-xs uppercase tracking-widest px-7 py-3.5 rounded transition-all"
              >
                Our Services
              </Link>
            </div>
            */}

            {/* Trust badges */}
            <div className={`flex items-center justify-center gap-5 mt-8 mb-10 transition-all duration-700 delay-1000 ${hasAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
              {[
                { v: '2,400+', l: 'Cleanings' },
                { v: '98%', l: 'Satisfaction' },
                { v: '5★', l: 'Rating' },
              ].map(b => (
                <div key={b.l} className="text-center">
                  <div className="font-display font-black text-xl text-[#F5A623]">{b.v}</div>
                  <div className="text-[10px] text-[#8A847D] uppercase tracking-wider">{b.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom feature strip — pinned to the bottom from sm upward.
            On mobile it stays in normal flow, AFTER the text, so it can
            never sit on top of the paragraph. */}
       <div className="relative sm:absolute sm:bottom-0 sm:left-0 sm:right-0">
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#0E0C09]">
    <FeatureBlock
      icon="⏱️"
      title={"Save Your\nTeam & Money"}
    />

    <FeatureBlock
      icon="🫧"
      title={"Clean &\nHealthy Environment"}
      amber
    />

    <FeatureBlock
      icon="🏅"
      title={"Highly Trained\n& Professional"}
      darkText
    />
  </div>
</div>
      </section>

      {/* ══ SERVICES ══════════════════════════════════════════════ */}
      <section className="relative z-10 pt-12 pb-24 bg-[#141210]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[#F5A623]" />
                <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">What We Offer</span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-white">
                Our <span className="text-[#F5A623]">Services</span>
              </h2>
            </div>
            <Link to="/services" className="flex items-center gap-2 py-3 sm:py-0 text-[#F5A623] hover:text-[#fbbf4a] text-xs font-black uppercase tracking-widest transition-colors">
              View All Services <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SERVICES.map((service, i) => (
              <Link
                key={service.name}
                to="/book"
                className="group relative overflow-hidden rounded-xl block h-[240px]"
                data-over-photo
                style={{
                  backgroundImage: `url(${service.img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/60 transition-colors duration-300" />
                
                {/* Zoom effect layer */}
                <div 
                  className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"
                  style={{
                    backgroundImage: `url(${service.img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                
                {/* Amber bottom bar on hover */}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-[#F5A623] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-20" />
                <div className="absolute inset-0 flex flex-col justify-end p-4 z-10">
                  <h3 className="font-display font-black text-xs uppercase tracking-wide text-white leading-tight group-hover:text-[#F5A623] transition-colors">
                    {service.name}
                  </h3>
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <div className="w-6 h-6 rounded-full bg-[#F5A623] flex items-center justify-center">
                    <ArrowRight size={11} className="text-[#1C1612]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ WHY CHOOSE US ═════════════════════════════════════════ */}
      <section className="py-24 bg-[#0E0C09]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Photo stack */}
            <div className="relative">
              <img
                src={IMG.whyUs}
                alt="Cleaner at work"
                // object-top: the portrait is 2:3 and this box is square, so a
                // centred crop takes the top of the frame off — which is where
                // the face is.
                className="w-full h-[560px] object-cover object-top rounded-2xl"
              />
              {/* Amber accent block */}
              <div className="absolute -bottom-5 -right-5 bg-[#F5A623] rounded-xl p-5 shadow-2xl max-w-[200px]">
                <div className="font-display font-black text-3xl text-[#1C1612] leading-none">98%</div>
                <div className="text-[#1C1612] text-xs font-bold uppercase tracking-wide mt-1">Client Satisfaction</div>
                <div className="flex gap-0.5 mt-2">
                  {[...Array(5)].map((_, i) => <Star key={i} size={10} className="fill-[#1C1612] text-[#1C1612]" />)}
                </div>
              </div>
              {/* Dark stat block */}
              <div className="absolute -top-5 -left-5 bg-[#1C1916] border border-[#F5A623]/20 rounded-xl p-4 shadow-2xl">
                <div className="font-display font-black text-2xl text-[#F5A623]">2,400+</div>
                <div className="text-[#8A847D] text-[10px] uppercase tracking-wide mt-0.5">Cleanings Completed</div>
              </div>
            </div>

            {/* Copy */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[#F5A623]" />
                <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">The Difference</span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-white mb-2">
                Why Choose
              </h2>
              <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-[#F5A623] mb-6">
                Luxurious?
              </h2>
              <p className="text-[#A8A39D] text-sm leading-relaxed mb-8">
                We don't simply clean spaces — we care for them. Every booking is a commitment to precision, real-time transparency, and a standard that can only be described as luxurious.
              </p>
              <div className="space-y-5">
                {[
                  { icon: Shield, title: 'Vetted & Insured', desc: 'Background-checked, certified, and fully insured professionals on every job.' },
                  { icon: Clock, title: 'Real-Time Photo Updates', desc: 'Before, during, and after photos delivered directly to your portal as it happens.' },
                  { icon: Award, title: 'Training-Certified Team', desc: 'Every cleaner completes our proprietary training program before entering your home.' },
                  { icon: Leaf, title: 'Eco-Conscious Products', desc: 'Premium, environmentally responsible solutions used on every engagement.' },
                ].map(item => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#F5A623]/15 border border-[#F5A623]/30 flex items-center justify-center shrink-0">
                      <item.icon size={16} className="text-[#F5A623]" />
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wide text-white mb-0.5">{item.title}</div>
                      <div className="text-[#A8A39D] text-xs leading-relaxed">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ BEFORE / AFTER ════════════════════════════════════════ */}
      <section className="py-24 bg-[#141210]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-6 h-[2px] bg-[#F5A623]" />
              <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">Results</span>
              <div className="w-6 h-[2px] bg-[#F5A623]" />
            </div>
            <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-white">
              The <span className="text-[#F5A623]">Transformation</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {/* aspect-[3/2] on the panel, not a height on the <img>: index.css
                sets an unlayered `img { height: auto }`, which outranks every
                h-* utility. A box with a fixed shape plus absolute positioning
                gives both panels identical geometry whatever the file's ratio. */}
            <div className="relative overflow-hidden rounded-2xl group aspect-[3/2]">
              <img src={IMG.beforeClean} alt="The same kitchen before cleaning" loading="lazy" className="absolute inset-0 h-full w-full object-cover group-hover:brightness-105 transition-all duration-500" />
              <div className="absolute top-4 left-4 bg-[#1C1612]/90 backdrop-blur-sm text-white text-xs font-black tracking-[0.2em] uppercase px-4 py-2 rounded">
                BEFORE
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl group aspect-[3/2]">
              <img src={IMG.afterClean} alt="The same kitchen after cleaning" loading="lazy" className="absolute inset-0 h-full w-full object-cover group-hover:brightness-105 transition-all duration-500" />
              <div className="absolute top-4 left-4 bg-[#F5A623] text-[#1C1612] text-xs font-black tracking-[0.2em] uppercase px-4 py-2 rounded">
                AFTER ✓
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ MEMBERSHIP ════════════════════════════════════════════ */}
      <section className="py-24 bg-[#0E0C09]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[#F5A623]" />
                <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">Exclusive Access</span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-white mb-2">
                Membership
              </h2>
              <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-[#F5A623] mb-6">
                Plans
              </h2>
              <p className="text-[#A8A39D] text-sm leading-relaxed mb-8">
                Priority booking, member pricing, and exclusive services. Three tiers designed for clients who expect the best — every time.
              </p>
              <Link to="/membership" className="inline-flex items-center gap-2 bg-[#F5A623] hover:bg-[#fbbf4a] text-[#1C1612] font-black text-xs uppercase tracking-widest px-8 py-3.5 rounded transition-all">
                Explore Plans <ArrowRight size={14} />
              </Link>
            </div>

            {/* Tier cards */}
            <div className="grid grid-cols-3 gap-px bg-[#F5A623]/10 rounded-2xl overflow-hidden border border-[#F5A623]/10">
              {[
                { tier: 'Bronze', bg: 'bg-[#1C1916]', badge: 'text-amber-500', perks: ['Member pricing', 'Priority booking', 'Promotions'] },
                { tier: 'Silver', bg: 'bg-[#232018]', badge: 'text-slate-300', perks: ['All Bronze', 'Higher priority', 'Discounts', 'Priority support'] },
                { tier: 'Gold', bg: 'bg-[#F5A623]', badge: 'text-[#1C1612]', dark: true, perks: ['All Silver', 'Urgent cleans', 'Exclusive services', 'Premium support'] },
              ].map(plan => (
                <div key={plan.tier} className={`${plan.bg} p-6`}>
                  <span data-tier-ink={plan.dark ? undefined : plan.tier.toLowerCase()} className={`text-[10px] font-black uppercase tracking-wider mb-4 block ${plan.badge}`}>{plan.tier}</span>
                  <ul className="space-y-2">
                    {plan.perks.map(p => (
                      <li key={p} className={`flex items-start gap-1.5 text-[11px] leading-tight ${plan.dark ? 'text-[#1C1612]' : 'text-[#C5BEB5]'}`}>
                        <span className="shrink-0 mt-0.5"><CheckCircle2 size={10} className={plan.dark ? 'text-[#1C1612]' : 'text-[#F5A623]'} /></span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══════════════════════════════════════════ */}
      {/*  Live reviews when there are any, the built-in three when there are
          not. The fallback is not decoration: a brand-new deployment has no
          reviews yet, and a landing page with an empty reviews section reads
          as "nobody has ever used this". */}
      <section className="py-24 bg-[#141210]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-6 h-[2px] bg-[#F5A623]" />
              <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">Client Reviews</span>
              <div className="w-6 h-[2px] bg-[#F5A623]" />
            </div>
            <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-white">
              What Clients <span className="text-[#F5A623]">Say</span>
            </h2>
          </div>

          {hasLiveReviews ? (
            <div className="grid md:grid-cols-3 gap-4">
              {reviews.map((review, i) => (
                <ReviewCard key={review.id} review={review} featured={i === 1} />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {TESTIMONIALS.map((t, i) => (
                <div
                  key={t.name}
                  className={`rounded-2xl p-7 ${i === 1 ? 'bg-[#F5A623]' : 'bg-[#1C1916] border border-[#F5A623]/10'}`}
                >
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} size={12} className={i === 1 ? 'fill-[#1C1612] text-[#1C1612]' : 'fill-[#F5A623] text-[#F5A623]'} />
                    ))}
                  </div>
                  <blockquote className={`font-serif italic text-sm leading-relaxed mb-5 ${i === 1 ? 'text-[#2A2010]' : 'text-[#D0C9B8]'}`}>
                    "{t.quote}"
                  </blockquote>
                  <div>
                    <div className={`text-xs font-black uppercase tracking-wide ${i === 1 ? 'text-[#1C1612]' : 'text-white'}`}>{t.name}</div>
                    <div className={`text-[10px] mt-0.5 ${i === 1 ? 'text-[#2A2010]' : 'text-[#8A847D]'}`}>{t.location}</div>
                    <div className={`text-[10px] mt-1 font-semibold ${i === 1 ? 'text-[#1C1612]' : 'text-[#F5A623]'}`}>{t.service}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 py-3 px-4 text-[#F5A623] hover:text-[#fbbf4a] text-xs font-black uppercase tracking-widest transition-colors"
            >
              Read all reviews <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══ TEAM / CTA BANNER ═════════════════════════════════════ */}
      <section className="relative py-0 overflow-hidden h-36 bg-gradient-to-r from-[#F5A623] to-[#D4910F]">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-6">
            <h2 className="font-display font-black text-3xl md:text-4xl uppercase text-[#1C1612] mb-1">
              45+ Certified <span className="text-white">Professionals</span>
            </h2>
            <p className="text-[#1C1612] text-xs font-semibold">Ready to transform your space — every single day.</p>
          </div>
        </div>
      </section>

      {/* ══ PARTNERSHIPS ══════════════════════════════════════════ */}
      <section className="py-24 bg-[#0E0C09]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 overflow-hidden rounded-2xl border border-[#F5A623]/15">
            <div className="relative">
              <img src={IMG.commercial} alt="Commercial cleaning" className="w-full h-full min-h-[300px] object-cover brightness-40" />
              <div className="absolute inset-0 flex flex-col justify-center px-10" data-over-photo>
                <div className="font-display font-black text-5xl text-white uppercase leading-tight">B2B</div>
                <div className="font-display font-black text-5xl text-[#F5A623] uppercase leading-tight">Partner</div>
                <div className="font-display font-black text-5xl text-white uppercase leading-tight">Program</div>
              </div>
            </div>
            <div className="bg-[#1C1916] p-10 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-6 h-[2px] bg-[#F5A623]" />
                <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">For Businesses</span>
              </div>
              <p className="text-[#A8A39D] text-sm leading-relaxed mb-6">
                Construction companies, real estate firms, property managers, and hospitality businesses — our B2B program delivers dedicated account management and priority scheduling for high-volume partners.
              </p>
              <div className="space-y-2.5 mb-8">
                {['Construction & Development', 'Real Estate & Property Mgmt', 'Hospitality & Hotels', 'Corporate Offices', 'Interior Designers'].map(t => (
                  <div key={t} className="flex items-center gap-2 text-xs text-[#C5BEB5]">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#F5A623] shrink-0" />{t}
                  </div>
                ))}
              </div>
              <Link to="/partnerships" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-[#F5A623] hover:bg-[#fbbf4a] text-[#1C1612] px-6 py-3 rounded transition-all w-fit">
                Apply to Partner <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FAQ ═══════════════════════════════════════════════════ */}
      <section className="py-24 bg-[#141210]">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-6 h-[2px] bg-[#F5A623]" />
              <span className="text-[#F5A623] text-[10px] tracking-[0.3em] uppercase font-bold">FAQ</span>
              <div className="w-6 h-[2px] bg-[#F5A623]" />
            </div>
            <h2 className="font-display font-black text-4xl uppercase text-white">
              Common <span className="text-[#F5A623]">Questions</span>
            </h2>
          </div>
          <div className="space-y-2">
            {FAQS.map((faq, i) => (
              <div key={i} className={`rounded-xl border overflow-hidden transition-all ${openFaq === i ? 'border-[#F5A623]/40 bg-[#1C1916]' : 'border-[#F5A623]/10 bg-[#1C1916]'}`}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-[#231F1A] transition-colors"
                >
                  <span className="text-xs font-black uppercase tracking-wide text-white pr-4">{faq.q}</span>
                  {openFaq === i
                    ? <span className="shrink-0"><ChevronUp size={14} className="text-[#F5A623]" /></span>
                    : <span className="shrink-0"><ChevronDown size={14} className="text-[#8A847D]" /></span>}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-xs text-[#A8A39D] leading-relaxed border-t border-[#F5A623]/10 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FINAL CTA ═════════════════════════════════════════════ */}
      <section className="bg-[#F5A623]">
        <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="font-display font-black text-4xl md:text-5xl uppercase text-[#1C1612] leading-tight">
              Ready to Experience<br />the Difference?
            </h2>
            <p className="text-[#1C1612]/70 text-sm mt-3 max-w-md">
              Book your first service today and discover what premium cleaning truly means.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 shrink-0">
            <Link
              to="/book"
              className="flex items-center gap-2 bg-[#1C1612] hover:bg-[#2A2018] text-[#F5A623] font-black text-xs uppercase tracking-widest px-8 py-4 rounded-lg transition-colors"
              data-keep-dark
            >
              Book a Service <ArrowRight size={14} />
            </Link>
            <a
              href="tel:+14165550001"
              className="flex items-center gap-2 border-2 border-[#1C1612]/30 hover:border-[#1C1612] text-[#1C1612] text-xs font-black uppercase tracking-widest px-8 py-4 rounded-lg transition-colors"
            >
              <Phone size={13} />Call Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
