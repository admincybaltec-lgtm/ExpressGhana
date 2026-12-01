import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Car, ChevronDown, Mail, MapPin, Package, Phone, Plane, RefreshCw } from 'lucide-react';
import api from '../api/api';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';

type FooterPage =
  | 'about'
  | 'help'
  | 'terms'
  | 'privacy'
  | 'careers'
  | 'contact'
  | 'support'
  | 'faq'
  | 'status';

const pageContent: Record<FooterPage, { title: string; description: string; details: string[] }> = {
  about: {
    title: 'About Express Ghana',
    description: 'One place to arrange travel and transport services across Ghana and beyond.',
    details: [
      'Search airline offers by route, date, passenger count, and cabin class, or view live aircraft signals near selected Ghana airports.',
      'Browse private jet sample listings, helicopters, and vehicles; charter availability and terms require provider confirmation.',
      'Signed-in customers can request airport pickups and freight services, then manage their bookings from their account.',
    ],
  },
  help: {
    title: 'Help Center',
    description: 'Find the right place to manage your trip.',
    details: [
      'Search airline offers using airport codes, travel date, passenger count, and cabin class. Flight search does not book or reserve a ticket.',
      'Private jet catalogue entries are samples; submit a charter request for operator confirmation.',
      'Sign in to request a private charter, airport pickup, or freight service and to view your bookings.',
      'For help with an existing booking, contact our support team and include your booking reference.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Important information about using Express Ghana and arranging travel services.',
    details: [],
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How account, search, booking, and contact information is handled on this website.',
    details: [],
  },
  careers: {
    title: 'Careers',
    description: 'Learn about opportunities to work with Express Ghana.',
    details: [],
  },
  contact: {
    title: 'Contact Us',
    description: 'Get in touch with the Express Ghana team.',
    details: ['For general enquiries, email info.exportghana@gmail.com.'],
  },
  support: {
    title: 'Booking Support',
    description: 'Get help with a flight, vehicle, private charter, airport pickup, or freight booking.',
    details: [
      'Have your booking reference ready. Flight offers are search results only and do not create airline bookings. Private jet submissions are requests pending operator confirmation.',
      'Tell us which service you booked, the travel or pickup date, and the route or locations involved.',
      'For account or booking changes, contact the team before making a duplicate booking.',
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    description: 'Answers about searching, bookings, accounts, and getting support.',
    details: [],
  },
  status: {
    title: 'Service Status',
    description: 'A live check of the booking API and its database connection.',
    details: [],
  },
};

const faqItems = [
  {
    question: 'What services can I arrange through Express Ghana?',
    answer: 'You can search airline offers by route and cabin class, view live aircraft signals near selected Ghana airports, browse private jet sample listings and helicopters, rent vehicles, and request airport pickups or freight services.',
  },
  {
    question: 'Can I book an airline ticket from flight search?',
    answer: 'No. Flight search displays offers returned by the connected provider for your route, date, passengers, and cabin class. It does not reserve a seat or complete an airline booking. Confirm the final fare and availability with the provider before purchase.',
  },
  {
    question: 'What does the live aircraft tracker show?',
    answer: 'It shows aircraft currently transmitting near selected airports using ADS-B position data. It is separate from the airline offer search and does not show all flights operating in an area.',
  },
  {
    question: 'Do I need an account to make a booking?',
    answer: 'You can search airline offers and browse catalogue listings without signing in. Sign in when the site asks you to submit a private charter, airport pickup, or freight request.',
  },
  {
    question: 'Are the private jet listings live availability?',
    answer: 'No. Current jet entries are sample catalogue listings, not verified live inventory. A submitted charter request is pending until an operator confirms the aircraft, date, cabin arrangements, and final price.',
  },
  {
    question: 'Where can I find my booking reference?',
    answer: 'Keep the reference shown after you submit a booking. Flight booking references are also available under My Bookings when you are signed in. If you did not receive an email, contact support with the name and email address used for the request.',
  },
  {
    question: 'How do I change or cancel a booking?',
    answer: 'Use a cancellation option if one is shown for your booking. For changes, other booking types, or questions about fees and refunds, contact support before making another booking. Cancellation and refund terms can depend on the service and provider.',
  },
  {
    question: 'What should I do if the website cannot load a service?',
    answer: 'Check your connection and try again. If the problem continues, contact support and include the page you were using, the time of the issue, and any booking reference. Do not send your password.',
  },
  {
    question: 'How do I contact the team?',
    answer: 'Call 0597652321 or email info.exportghana@gmail.com. The office location is Airport bypass road.',
  },
];

type PolicySection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

const policySections: Record<'terms' | 'privacy', PolicySection[]> = {
  terms: [
    {
      heading: '1. Using this website',
      paragraphs: [
        'Express Ghana provides live aircraft position information, airline-offer search, and a place to browse or request travel and transport services, including private charters, vehicle rentals, airport pickups, and freight. By using the website, you agree to use it lawfully and provide accurate information.',
        'These terms explain the general conditions for using Express Ghana. Additional terms from an airline, charter operator, vehicle provider, or other service provider may apply to a specific offer or request.',
      ],
    },
    {
      heading: '2. Availability, schedules, and prices',
      paragraphs: [
        'Live aircraft positions are supplied by an external ADS-B data source and can be delayed, incomplete, or unavailable. Airline offers are supplied by a separate provider and may change; a displayed offer is not a ticket, seat reservation, or completed booking.',
        'Private jet listings on this site are sample catalogue entries, not verified live inventory. Aircraft identity, date availability, cabin layout, and final pricing must be confirmed by an operator. Vehicle listings and prices can also change.',
      ],
    },
    {
      heading: '3. Booking requests and confirmations',
      paragraphs: [
        'Airline-offer search does not reserve or book a ticket. Private jet submissions are requests and remain pending until an operator confirms the aircraft, schedule, and terms. Keep the reference shown after submitting a service request.',
        'You are responsible for checking that passenger, contact, route, date, and other booking details are correct before submitting.',
      ],
    },
    {
      heading: '4. Changes, cancellations, and refunds',
      paragraphs: [
        'Cancellation controls may be available for some bookings. The options, fees, and eligibility can vary by service and provider. Contact support promptly if you need to change or cancel a booking, and do not assume a cancellation or refund is complete until it is confirmed.',
        'Check the applicable cancellation, change, and refund conditions for your service before confirming. Where those conditions are set by a provider, its rules will apply.',
      ],
    },
    {
      heading: '5. Accounts and responsible use',
      paragraphs: [
        'Keep your sign-in details private and tell the team if you believe your account has been used without permission. Do not misuse the website, interfere with its operation, submit false booking information, or attempt to access another person’s account.',
      ],
    },
    {
      heading: '6. Service providers',
      paragraphs: [
        'Travel and transport arrangements may involve airlines, charter operators, vehicle providers, freight partners, or external data and email services. Their terms may also apply.',
      ],
    },
  ],
  privacy: [
    {
      heading: '1. Information this website handles',
      paragraphs: ['Depending on how you use the site, information may include:'],
      bullets: [
        'Account details such as your name, email address, and password. Passwords are stored as password hashes rather than readable passwords.',
        'Booking and service-request details such as passenger/contact information, route or pickup locations, dates, and the service selected.',
        'When airline-offer search is enabled with a configured provider token, the route, travel date, passenger count, and cabin class are sent to Duffel to retrieve offers. Passenger names are not included in the search request.',
        'The selected airport area, used to retrieve live aircraft-position data from ADSB.lol. No account or booking details are sent to that provider.',
        'Information you choose to include in a message to the support team.',
      ],
    },
    {
      heading: '2. How information is used',
      paragraphs: [
        'Information is used to create and secure accounts, process and manage booking or service requests, provide customer support, and send service-related communications where email delivery is configured.',
        'The website stores an authentication token in your browser’s local storage to keep you signed in. You can sign out to remove the active session from that browser.',
      ],
    },
    {
      heading: '3. Messages and service providers',
      paragraphs: [
        'The Contact Us form opens a draft in your email application; it does not transmit the message to the website by itself. The message is sent only if you choose to send it from that application.',
        'When airline-offer search is enabled with a configured provider token, route, date, passenger count, and cabin class are sent to Duffel; the search request does not include passenger names. The live aircraft page requests position data from ADSB.lol using the selected airport region and does not send account or booking details to that service. The website may also use an email provider for service messages. The business should identify its providers and any international data transfers before publishing a final policy.',
      ],
    },
    {
      heading: '4. Retention and your requests',
      paragraphs: [
        'A specific data-retention schedule and formal privacy-request process have not been provided for this website. Contact info.exportghana@gmail.com to ask about access, correction, or deletion of your information. Requests may be subject to applicable record-keeping requirements.',
      ],
    },
    {
      heading: '5. Protecting your information',
      paragraphs: [
        'Use a unique password and do not share it. No website or transmission method can be guaranteed completely secure. The business should document its security, backup, incident-response, and data-retention practices as part of the final policy.',
      ],
    },
    {
      heading: '6. Updates to this notice',
      paragraphs: [
        'If our website features or data practices change, we will update this notice on this page.',
      ],
    },
  ],
};

function HelpCenterContent() {
  const helpLinks = [
    { href: '/flights', title: 'Flights & tracking', description: 'Search airline offers and view aircraft signals near selected airports.', icon: Plane },
    { href: '/jets', title: 'Private jets', description: 'Browse sample charter listings and submit a request for operator confirmation.', icon: Plane },
    { href: '/helicopters', title: 'Helicopters', description: 'Compare helicopter options and request a charter.', icon: Plane },
    { href: '/vehicles', title: 'Vehicles', description: 'Browse cars, buses, trucks, and trailers.', icon: Car },
    { href: '/freight', title: 'Freight & cargo', description: 'Create a shipment request after signing in.', icon: Package },
    { href: '/pickups', title: 'Airport pickups', description: 'Request ground transport for your journey.', icon: Car },
  ];

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-2 text-xl font-bold text-gray-900">Browse services</h2>
        <p className="mb-5 text-sm text-gray-600">Choose a service to see the available options and next steps.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {helpLinks.map(({ href, title, description, icon: Icon }) => (
            <Link key={href + title} to={href} className="group rounded-2xl border border-gray-200 p-5 transition hover:border-brand-300 hover:bg-brand-50/40">
              <span className="mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-700">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-semibold text-gray-900 group-hover:text-brand-700">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-gray-50 p-6">
        <h2 className="text-xl font-bold text-gray-900">Need help with a booking?</h2>
        <ol className="mt-4 list-inside list-decimal space-y-2 text-sm leading-6 text-gray-700">
          <li>Have your booking reference ready, if one was issued.</li>
          <li>Include the service, booking date, route or locations, and the email address used.</li>
          <li>Never include your password or full payment-card details in an email.</li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/support" className="btn-primary px-5 py-3">Booking support</Link>
          <Link to="/contact" className="btn-outline px-5 py-3">Contact us</Link>
        </div>
      </section>
    </div>
  );
}

function FaqContent() {
  return (
    <div className="space-y-3">
      {faqItems.map(({ question, answer }) => (
        <details key={question} className="group rounded-xl border border-gray-200 bg-white open:border-brand-200 open:bg-brand-50/30">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-gray-900">
            {question}
            <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 transition group-open:rotate-180" />
          </summary>
          <p className="px-5 pb-5 text-sm leading-6 text-gray-600">{answer}</p>
        </details>
      ))}
    </div>
  );
}

function AboutContent() {
  const services = [
    {
      href: '/flights',
      title: 'Live flights',
      description: 'Search airline offers and view aircraft currently transmitting near selected airports in Ghana.',
      image: '/images/flight-wing.jpg',
      alt: 'View from an aircraft above the clouds',
    },
    {
      href: '/jets',
      title: 'Private jets',
      description: 'Browse private aircraft options and explore charter details.',
      image: '/images/private-jet.jpg',
      alt: 'Private jet on an airport runway',
    },
    {
      href: '/helicopters',
      title: 'Helicopters',
      description: 'Explore helicopter options for your travel needs.',
      image: '/images/helicopter.jpg',
      alt: 'Helicopter ready for flight',
    },
    {
      href: '/vehicles',
      title: 'Vehicles',
      description: 'Browse cars, buses, trucks, and other ground transport.',
      image: '/images/bus.jpg',
      alt: 'Passenger bus for group transport',
    },
    {
      href: '/freight',
      title: 'Freight & cargo',
      description: 'Start a freight enquiry and provide details about your shipment.',
      image: '/images/cargo-port.jpg',
      alt: 'Cargo ship and freight containers at a port',
    },
  ];

  return (
    <div className="space-y-10">
      <section className="relative isolate -mx-6 -mt-6 overflow-hidden sm:-mx-8 sm:-mt-8">
        <img
          src="/images/airport-aircraft.jpg"
          alt="Aircraft at an airport"
          fetchPriority="high"
          className="h-64 w-full object-cover sm:h-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-6 bottom-6 max-w-2xl text-white sm:inset-x-8 sm:bottom-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">About Express Ghana</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">Travel and transport, together in one place.</h2>
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">A simpler way to plan your next move</h2>
          <p className="mt-4 text-sm leading-7 text-gray-600">
            Express Ghana brings travel and transport options together on one platform. Search airline offers, view live aircraft signals near selected Ghana airports, explore private jet sample listings and helicopters, browse vehicles, and make requests for airport pickups or freight.
          </p>
          <p className="mt-3 text-sm leading-7 text-gray-600">
            Whether you are planning a trip, arranging a transfer, or moving cargo, you can start by choosing the service that fits your needs and reviewing the information available for it.
          </p>
        </div>
        <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-800">Our approach</p>
          <p className="mt-3 text-lg font-semibold leading-7 text-gray-900">
            Clear options, useful details, and a straightforward way to get in touch.
          </p>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Availability and booking steps can differ by service. Review the details on each page, and contact the team if you need help before submitting a request.
          </p>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Explore our services</h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">Choose a service to see its current options and next steps.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link
              key={service.href}
              to={service.href}
              className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <img src={service.image} alt={service.alt} loading="lazy" className="h-40 w-full object-cover" />
              <div className="p-5">
                <h3 className="font-semibold text-gray-900 group-hover:text-brand-700">{service.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{service.description}</p>
                <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-700">
                  Explore service <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl bg-gray-50 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Need a hand?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            For questions about the services or a booking request, contact the team. The office is located at Airport bypass road.
          </p>
          <a href="tel:0597652321" className="mt-3 inline-flex items-center text-sm font-semibold text-brand-700 hover:underline">
            <Phone className="mr-2 h-4 w-4" />
            0597652321
          </a>
        </div>
        <Link to="/contact" className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
          Contact us <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}

function PolicyContent({ kind }: { kind: 'terms' | 'privacy' }) {
  return (
    <div className="space-y-8">
      {policySections[kind].map((section) => (
        <section key={section.heading}>
          <h2 className="mb-3 text-lg font-bold text-gray-900">{section.heading}</h2>
          <div className="space-y-3 text-sm leading-7 text-gray-700">
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && (
              <ul className="list-disc space-y-2 pl-5">
                {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
              </ul>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

function CareersContent() {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-purple-50 p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Build better journeys</p>
        <h2 className="mt-2 text-2xl font-bold text-gray-900">Interested in working with us?</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
          Express Ghana brings travel, ground transport, and freight services together. We welcome enquiries from people who can help us deliver a dependable customer experience.
        </p>
      </div>
      <section>
        <h3 className="text-lg font-bold text-gray-900">Current openings</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          There are no confirmed vacancies listed at this time. This page will be updated when an opening is available.
        </p>
      </section>
      <section className="rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900">Share your interest</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          For future opportunities, email a short introduction and the role you are interested in. Include a CV or portfolio only if it is relevant to your enquiry.
        </p>
        <a
          href="mailto:info.exportghana@gmail.com?subject=Careers%20enquiry"
          className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <Mail className="mr-2 h-4 w-4" />
          Email a careers enquiry
        </a>
        <p className="mt-3 text-xs leading-5 text-gray-500">Please do not send passwords, payment details, or sensitive identity documents.</p>
      </section>
    </div>
  );
}

export function FooterInfoPage({ page }: { page: FooterPage }) {
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'operational' | 'unavailable'>('checking');
  const [statusCheckKey, setStatusCheckKey] = useState(0);
  const [lastStatusCheck, setLastStatusCheck] = useState<Date | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    if (page !== 'status') return;

    let active = true;
    api.get('/health')
      .then(({ data }) => {
        if (active) {
          setServiceStatus(data?.status === 'ok' && data?.database === 'ok' ? 'operational' : 'unavailable');
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to check API service status:', error);
        if (active) setServiceStatus('unavailable');
      })
      .finally(() => {
        if (active) setLastStatusCheck(new Date());
      });

    return () => {
      active = false;
    };
  }, [page, statusCheckKey]);

  const content = pageContent[page];
  const contactFieldClass = 'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = [
      `Name: ${contactForm.name}`,
      `Email: ${contactForm.email}`,
      `Phone: ${contactForm.phone || 'Not provided'}`,
      '',
      contactForm.message,
    ].join('\n');
    const subject = `Website enquiry: ${contactForm.subject}`;

    window.location.href = `mailto:info.exportghana@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className={`mx-auto ${page === 'contact' || page === 'about' ? 'max-w-5xl' : 'max-w-3xl'}`}>
        <PageHeader
          title={content.title}
          subtitle={content.description}
          breadcrumb={[{ label: 'Home', href: '/' }, { label: content.title, href: `/${page}` }]}
        />

        <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          {page === 'about' ? (
            <AboutContent />
          ) : page === 'contact' ? (
            <>
              <div className="mb-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <MapPin className="h-4 w-4 text-brand-600" />
                    Location
                  </div>
                  <p className="text-sm text-gray-600">Airport bypass road</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Phone className="h-4 w-4 text-brand-600" />
                    Phone
                  </div>
                  <a className="text-sm text-brand-700 hover:underline" href="tel:0597652321">0597652321</a>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <Mail className="h-4 w-4 text-brand-600" />
                    Email
                  </div>
                  <a className="break-all text-sm text-brand-700 hover:underline" href="mailto:info.exportghana@gmail.com">
                    info.exportghana@gmail.com
                  </a>
                </div>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-5">
                <h2 className="text-xl font-bold text-gray-900">Send us a message</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="label" htmlFor="contact-name">Your name</label>
                    <input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      className={contactFieldClass}
                      required
                      value={contactForm.name}
                      onChange={(event) => setContactForm({ ...contactForm, name: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label" htmlFor="contact-email">Email address</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={contactFieldClass}
                      required
                      value={contactForm.email}
                      onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label" htmlFor="contact-phone">Phone number (optional)</label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={contactFieldClass}
                      value={contactForm.phone}
                      onChange={(event) => setContactForm({ ...contactForm, phone: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label" htmlFor="contact-subject">Subject</label>
                    <input
                      id="contact-subject"
                      name="subject"
                      className={contactFieldClass}
                      required
                      value={contactForm.subject}
                      onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="label" htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    className={contactFieldClass}
                    required
                    value={contactForm.message}
                    onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })}
                  />
                </div>
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <Button type="submit">
                    <Mail className="mr-2 h-4 w-4" />
                    Open email app to send
                  </Button>
                  <p className="text-xs text-gray-500">Your email app will open so you can review and send the message.</p>
                </div>
              </form>

              <div className="mt-8">
                <Link to="/" className="btn-outline">Back to home</Link>
              </div>
            </>
          ) : page === 'status' ? (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center">
                <div role="status" aria-live="polite" className="flex items-center gap-4">
                  <span className={`h-3 w-3 shrink-0 rounded-full ${serviceStatus === 'operational' ? 'bg-emerald-500' : serviceStatus === 'unavailable' ? 'bg-red-500' : 'animate-pulse bg-amber-400'}`} />
                  <div>
                    <p className="font-semibold text-gray-900">Booking API and database</p>
                    <p className="mt-1 text-sm text-gray-600">
                      {serviceStatus === 'checking' && 'Checking current status…'}
                      {serviceStatus === 'operational' && 'Operational — the API and database check passed.'}
                      {serviceStatus === 'unavailable' && 'Unavailable — the API or database health check failed.'}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={serviceStatus === 'checking'}
                  onClick={() => {
                    setServiceStatus('checking');
                    setStatusCheckKey((current) => current + 1);
                  }}
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${serviceStatus === 'checking' ? 'animate-spin' : ''}`} />
                  Refresh status
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                {lastStatusCheck ? `Last checked ${lastStatusCheck.toLocaleString()}.` : 'Waiting for the first status check.'}
              </p>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
                This check covers the website API and its database connection only. It does not confirm live flight-provider data, email delivery, or the availability of individual transport services.
              </div>
            </div>
          ) : page === 'help' ? (
            <HelpCenterContent />
          ) : page === 'faq' ? (
            <FaqContent />
          ) : page === 'careers' ? (
            <CareersContent />
          ) : page === 'terms' || page === 'privacy' ? (
            <PolicyContent kind={page} />
          ) : (
            <ul className="space-y-4 text-gray-700">
              {content.details.map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
          )}

          {page === 'support' && (
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="tel:0597652321"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
              >
                <Phone className="mr-2 h-4 w-4" />
                Call 0597652321
              </a>
              <Link to="/bookings" className="btn-outline">View my bookings</Link>
            </div>
          )}

          {page !== 'contact' && (
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="mailto:info.exportghana@gmail.com"
                className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition-all hover:bg-brand-700"
              >
                <Mail className="mr-2 h-4 w-4" />
                Email support
              </a>
              <Link to="/" className="btn-outline">Back to home</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
