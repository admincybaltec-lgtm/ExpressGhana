import { Link, useNavigate } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { useEffect, useState } from 'react';
import {
  Helicopter, Car, Package, MapPin, Phone, Mail,
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Box
} from 'lucide-react';

const services = [
  {
    icon: Helicopter,
    title: 'Private jets',
    desc: 'Explore aircraft details and available charter options.',
    href: '/jets',
    image: '/images/private-jet.jpg',
    alt: 'Private jet at an airport',
  },
  {
    icon: Helicopter,
    title: 'Helicopters',
    desc: 'Browse helicopter options and review charter details.',
    href: '/helicopters',
    image: '/images/helicopter.jpg',
    alt: 'Helicopter in flight',
  },
  {
    icon: Car,
    title: 'Vehicles',
    desc: 'See cars, buses, trucks, and other listed vehicle options.',
    href: '/vehicles',
    image: '/images/car-transfer.jpg',
    alt: 'Car ready for a ground transfer',
  },
  {
    icon: Car,
    title: 'Airport pickups',
    desc: 'Send a pickup request with your route, date, and passenger details.',
    href: '/pickups',
    image: '/images/car-transfer.jpg',
    alt: 'Car prepared for an airport pickup',
  },
  {
    icon: Package,
    title: 'Freight & cargo',
    desc: 'Submit a shipment enquiry with the cargo and route information.',
    href: '/freight',
    image: '/images/cargo-port.jpg',
    alt: 'Freight containers at a port',
  },
  {
    icon: Box,
    title: 'B2B Marketplace — Buy from China',
    desc: 'Order electronics, electric cars and wholesale goods direct from Chinese factories. Meet factories & distributors in China, the UK, Canada and Germany — we ship it home.',
    href: '/b2b-shop',
    image: '/images/b2b.jpg',
    alt: 'Industrial warehouse with equipment',
  },
];

const steps = [
  {
    number: '01',
    title: 'Choose a service',
    desc: 'Select aircraft, vehicles, airport pickups, freight, or B2B shop.',
    icon: MapPin,
  },
  {
    number: '02',
    title: 'Review the details',
    desc: 'Check the route, dates, listing information, and any booking conditions.',
    icon: Helicopter,
  },
  {
    number: '03',
    title: 'Continue with your service',
    desc: 'Follow the service-page instructions to complete your request.',
    icon: ArrowRight,
  },
];

const adSlides = [
  'WhatsApp Image 2026-12-06 at 02.38.08.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.08 (1).jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.09.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.09 (1).jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.10.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.11.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.11 (1).jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.12.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.13.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.13 (1).jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.14.jpeg',
  'WhatsApp Image 2026-12-06 at 02.38.14 (1).jpeg',
].map((name) => ({
  image: '/ads/' + encodeURIComponent(name),
  caption: 'Happy anniversary 7 years of moving Ghana for we appreciate you for moving for you to Africa 🌍 for seven you you have made Africa proud God son of Howard',
}));

const heroSlides = [
  {
    image: '/images/private-jet.jpg',
    caption: 'Private jet charter',
  },
  {
    image: '/images/airport-aircraft.jpg',
    caption: 'Departures made simpler',
  },
  {
    image: '/images/car-transfer.jpg',
    caption: 'Comfortable ground transport',
  },
  {
    image: '/images/helicopter.jpg',
    caption: 'Explore helicopter charter options',
  },
  {
    image: '/images/cargo-port.jpg',
    caption: 'Freight moving worldwide',
  },
  {
    image: '/images/cargo-port.jpg',
    caption: 'B2B industrial supplies',
  },
  ...adSlides,
];

export function Home() {
  const navigate = useNavigate();
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [slideshowPaused, setSlideshowPaused] = useState(false);

  useEffect(() => {
    if (slideshowPaused) return;

    const timer = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [activeHeroSlide, slideshowPaused]);

  return (
    <>
      <SEO title="Express Ghana | Flights, Cargo, Freight, Helicopter, Car, Truck & Bus Rental" description="Flights, Cargo, Freight, Helicopter, Car, Truck & Bus Rental" />
      <div className="min-h-screen bg-gray-50">
      <section
        className="relative isolate min-h-[620px] overflow-hidden bg-slate-950 px-4 pb-28 pt-20 text-white sm:pt-24 lg:min-h-[680px]"
        aria-label="Featured travel images"
        aria-roledescription="carousel"
      >
        <div className="absolute inset-0" aria-hidden="true">
          {heroSlides.map((slide, index) => (
            <img
              key={slide.image}
              src={slide.image}
              alt=""
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
                index === activeHeroSlide ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/10" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
              <MapPin className="h-4 w-4 text-brand-300" />
              Travel &amp; transport across Ghana
            </div>
            <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
              Plan the journey.
              <span className="block text-brand-200">Arrange the details.</span>
            </h1>
            <p className="max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
              Explore vehicles, private charters, airport pickups, and freight services across Ghana.
            </p>
            <div className="mt-9 max-w-2xl">
              <Link
                to="/jets"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
              >
                Explore private jets <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-5 left-4 z-20 text-xs font-medium text-white/80 sm:bottom-8 sm:left-8">
          {heroSlides[activeHeroSlide].caption}
        </div>
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 sm:bottom-6 sm:right-8" role="group" aria-label="Slideshow controls">
          <button
            type="button"
            onClick={() => setActiveHeroSlide((activeHeroSlide - 1 + heroSlides.length) % heroSlides.length)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {heroSlides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setActiveHeroSlide(index)}
              className={`h-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white ${
                index === activeHeroSlide ? 'w-6 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Show slide ${index + 1}: ${slide.caption}`}
              aria-pressed={index === activeHeroSlide}
            />
          ))}
          <button
            type="button"
            onClick={() => setSlideshowPaused((paused) => !paused)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label={slideshowPaused ? 'Play slideshow' : 'Pause slideshow'}
            aria-pressed={slideshowPaused}
          >
            {slideshowPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveHeroSlide((activeHeroSlide + 1) % heroSlides.length)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white transition-colors hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Explore Express Ghana</p>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Find the service for your journey</h2>
              <p className="mt-3 text-base leading-7 text-gray-600">
                Browse current options, review the details, and follow the steps provided for each service.
              </p>
            </div>
            <Link to="/about" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
              About Express Ghana <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.title}
                to={service.href}
                className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-sm">
                    <service.icon className="h-4 w-4 text-brand-700" />
                    Explore service
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-800">{service.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-gray-600">{service.desc}</p>
                    </div>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-brand-700 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">A clear next step</p>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">From browsing to next steps</h2>
            <p className="mt-3 text-base leading-7 text-gray-600">
              Each service has its own availability and booking process. Here is how to get started.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.number} className="rounded-3xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-sm font-bold tracking-widest text-brand-700">{step.number}</span>
                  <step.icon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-gray-600">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl md:grid-cols-2">
          <div className="p-7 sm:p-10 lg:p-14">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">Good to know</p>
            <h2 className="text-3xl font-bold leading-tight text-white">Explore our travel &amp; transport services</h2>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Each service has its own availability and booking process. Browse the options and follow the steps provided for each service.
            </p>
            <Link to="/faq" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-brand-50">
              Read frequently asked questions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative min-h-64 md:min-h-full">
            <img src="/images/cargo-port.jpg" alt="Cargo containers ready for transport" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 to-transparent md:from-slate-950/70" />
          </div>
        </div>
      </section>

      <section className="border-t border-gray-200 bg-brand-50/60 px-4 py-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-3xl bg-white p-7 shadow-sm sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">We’re here to help</p>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Have a question about a service?</h2>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              Contact the team about a booking or request. Our location is Airport bypass road.
            </p>
            <a href="tel:0597652321" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
              <Phone className="h-4 w-4" /> 0597652321
            </a>
            <a href="mailto:app.cybaltec@gmail.com" className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
              <Mail className="h-4 w-4" /> app.cybaltec@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn-primary">Contact us <ArrowRight className="ml-2 h-4 w-4" /></Link>
            <Link to="/support" className="btn-secondary">Booking support</Link>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}

