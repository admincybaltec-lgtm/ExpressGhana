import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Plane } from 'lucide-react';

const footerLinks = [
  {
    title: 'B2B Marketplace',
    items: [
      { label: 'Buy from China', href: '/b2b-shop?country=CN' },
      { label: 'Meet Factories & Distributors', href: '/b2b-shop/suppliers' },
      { label: 'Post an RFQ', href: '/b2b-shop/rfq?type=rfq' },
      { label: 'Logistics — Shipping Quote', href: '/b2b-shop/rfq?type=logistics_quote&origin=CN' },
      { label: 'UK · Canada · Germany Hubs', href: '/b2b-shop' },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'About Us', href: '/about' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Careers', href: '/careers' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Contact Us', href: '/contact', icon: Mail },
      { label: 'Booking Support', href: '/support', icon: Mail },
      { label: 'FAQ', href: '/faq' },
      { label: 'Service Status', href: '/status' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
                <Plane className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">Express<span className="text-brand-300"> Ghana</span></span>
            </div>
            <p className="mb-6 max-w-sm text-sm leading-6 text-slate-400">
              Explore flights, aircraft, ground transport, airport pickups, and freight services from one place.
            </p>
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-sm text-slate-400">
                <MapPin className="h-4 w-4 shrink-0 text-brand-300" /> Airport bypass road
              </p>
              <a href="tel:0597652321" className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
                <Phone className="h-4 w-4 shrink-0 text-brand-300" /> 0597652321
              </a>
              <a
                href="mailto:app.cybaltec@gmail.com"
                className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-brand-300" /> app.cybaltec@gmail.com
              </a>
            </div>
          </div>
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">{section.title}</h3>
              <ul className="space-y-3.5">
                {section.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className="flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-brand-200"
                    >
                      {item.icon && <item.icon className="w-4 h-4" />}
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-7 sm:flex-row">
          <p className="text-center text-xs text-slate-500 sm:text-left">
            © {new Date().getFullYear()} Express Ghana. All rights reserved.
          </p>
          <div className="flex gap-5 text-xs">
            <Link to="/terms" className="text-slate-500 transition-colors hover:text-brand-200">Terms</Link>
            <Link to="/privacy" className="text-slate-500 transition-colors hover:text-brand-200">Privacy</Link>
            <Link to="/contact" className="text-slate-500 transition-colors hover:text-brand-200">Contact</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-300">Need a jet not listed? Request a custom charter.</p>
          <a href="mailto:app.cybaltec@gmail.com?subject=Custom%20Charter%20Request" className="rounded-full bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-brand-800 active:scale-95">Request Custom Charter</a>
        </div>
      </div>
    </footer>
  );
}

