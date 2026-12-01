import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Plane, Helicopter, Car, Package, MapPin, Phone, Mail,
  ArrowRight, ChevronLeft, ChevronRight, Pause, Play
} from 'lucide-react';
import { isLiveFlightRegionId, liveFlightRegions, type LiveFlightRegionId } from '../lib/liveFlightRegions';

const services = [
  {
    icon: Plane,
    title: 'Live flight tracking',
    desc: 'View aircraft currently transmitting near selected airports in Ghana.',
    href: '/flights',
    image: '/images/flight-wing.jpg',
    alt: 'View from an aircraft above the clouds',
  },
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
];

const steps = [
  {
    number: '01',
    title: 'Choose a service',
    desc: 'Select flights, aircraft, vehicles, airport pickups, or freight.',
    icon: MapPin,
  },
  {
    number: '02',
    title: 'Review the details',
    desc: 'Check the route, dates, listing information, and any booking conditions.',
    icon: Plane,
  },
  {
    number: '03',
    title: 'Continue with your service',
    desc: 'Follow the service-page instructions. Live aircraft positions do not reserve airline tickets.',
    icon: ArrowRight,
  },
];

const heroSlides = [
  {
    image: '/images/flight-wing.jpg',
    caption: 'Flights above the clouds',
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
];

export function Home() {
  const [flightRegion, setFlightRegion] = useState<LiveFlightRegionId>('accra');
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/flights?region=${flightRegion}`);
  };

  return (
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
              Track aircraft currently transmitting near selected airports, and explore vehicles, private charters, airport pickups, and freight services.
            </p>
            <form onSubmit={handleSearch} className="mt-9 max-w-2xl rounded-3xl border border-white/30 bg-white p-3 text-gray-900 shadow-2xl shadow-slate-950/30 sm:p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div className="px-2 pt-1">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500" htmlFor="home-flight-region">Track flights near</label>
                  <select
                    id="home-flight-region"
                    value={flightRegion}
                    onChange={(event) => {
                      if (isLiveFlightRegionId(event.target.value)) setFlightRegion(event.target.value);
                    }}
                    className="w-full rounded-xl border border-transparent bg-gray-50 px-3 py-3 text-sm text-gray-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                  >
                    {liveFlightRegions.map((region) => <option key={region.id} value={region.id}>{region.label}</option>)}
                  </select>
                </div>
                <button
                  type="submit"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                >
                  View live flights <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <p className="px-2 pt-3 text-xs leading-5 text-gray-500">
                Live aircraft signals only; this does not search future schedules or tickets.
              </p>
            </form>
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
            <h2 className="text-3xl font-bold leading-tight text-white">Understand what the live data shows</h2>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Aircraft broadcasts and provider coverage vary by location. A missing aircraft signal does not confirm that no flights are operating.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/75">
              The aircraft tracker shows position signals only. Use flight search for provider-returned offers; it does not reserve seats or complete airline bookings.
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
            <a href="mailto:info.exportghana@gmail.com" className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900">
              <Mail className="h-4 w-4" /> info.exportghana@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn-primary">Contact us <ArrowRight className="ml-2 h-4 w-4" /></Link>
            <Link to="/support" className="btn-secondary">Booking support</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
