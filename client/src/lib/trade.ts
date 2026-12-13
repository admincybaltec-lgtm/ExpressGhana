import { Car, Cpu, Factory, Globe, Handshake, Package, Ship, Truck } from 'lucide-react';

export type TradeCountryCode = 'CN' | 'GB' | 'CA' | 'DE' | 'GH' | 'US' | 'OTHER';

export type TradeCountry = {
  code: TradeCountryCode;
  name: string;
  shortName: string;
  role: string;
  blurb: string;
  cities: string[];
};

export const TRADE_COUNTRIES: TradeCountry[] = [
  {
    code: 'CN',
    name: 'China',
    shortName: 'China',
    role: 'Factory-direct sourcing',
    blurb: 'Buy goods direct from Chinese factories and suppliers — electronics, electric cars, machinery and wholesale products at factory prices.',
    cities: ['Shenzhen', 'Guangzhou', 'Dongguan', 'Yiwu'],
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    shortName: 'UK',
    role: 'Distributor & import hub',
    blurb: 'Meet UK distributors for locally stocked electronics, EVs and industrial goods with UK warranty and support.',
    cities: ['London', 'Birmingham', 'Manchester'],
  },
  {
    code: 'CA',
    name: 'Canada',
    shortName: 'Canada',
    role: 'Distributor & import hub',
    blurb: 'Canadian distributors and importers for electronics, vehicles and machinery, cleared and supported locally.',
    cities: ['Toronto', 'Vancouver', 'Montreal'],
  },
  {
    code: 'DE',
    name: 'Germany',
    shortName: 'Germany',
    role: 'Distributor & EU hub',
    blurb: 'German distributors for EU-stocked electronics, electric cars and machinery with EU documentation.',
    cities: ['Hamburg', 'Munich', 'Stuttgart'],
  },
];

export const DESTINATION_COUNTRIES: { code: TradeCountryCode; name: string }[] = [
  ...TRADE_COUNTRIES.map((c) => ({ code: c.code, name: c.name })),
  { code: 'GH', name: 'Ghana' },
  { code: 'US', name: 'United States' },
  { code: 'OTHER', name: 'Other country' },
];

export const countryName = (code?: string | null) => {
  if (!code) return null;
  const found = [...TRADE_COUNTRIES, ...DESTINATION_COUNTRIES].find((c) => c.code === code);
  return found ? found.name : code;
};

export type SupplierType = 'factory' | 'distributor' | 'trading_company' | 'wholesaler';

export const SUPPLIER_TYPES: { value: SupplierType; label: string }[] = [
  { value: 'factory', label: 'Factory' },
  { value: 'distributor', label: 'Distributor' },
  { value: 'trading_company', label: 'Trading company' },
  { value: 'wholesaler', label: 'Wholesaler' },
];

export const supplierTypeLabel = (type?: string | null) =>
  SUPPLIER_TYPES.find((t) => t.value === type)?.label || 'Supplier';

// Featured categories — values must match the server PRODUCT_CATEGORIES list.
export const FEATURED_CATEGORIES = [
  { value: 'consumer_electronics', label: 'Consumer Electronics', icon: Cpu, hint: 'Phones, gadgets, LED & smart devices' },
  { value: 'electrical_electronics', label: 'Electrical & Electronics', icon: Cpu, hint: 'Motors, cables, power supplies' },
  { value: 'transportation', label: 'Electric Cars & Vehicles', icon: Car, hint: 'EV cars, bikes, trucks & parts' },
  { value: 'computer_products', label: 'Computer Products', icon: Cpu, hint: 'Computers & accessories' },
  { value: 'machinery', label: 'Machinery', icon: Factory, hint: 'Industrial & factory machinery' },
  { value: 'bags_cases_boxes', label: 'Bags, Cases & Boxes', icon: Package, hint: 'Wholesale bags & packaging' },
];

export type LogisticsLane = {
  from: string;
  toCode: TradeCountryCode;
  to: string;
  seaDays: string;
  airDays: string;
  ports: string;
};

export const LOGISTICS_LANES: LogisticsLane[] = [
  { from: 'China', toCode: 'GB', to: 'United Kingdom', seaDays: '28–38 days', airDays: '5–8 days', ports: 'Shenzhen / Guangzhou → Felixstowe / Southampton' },
  { from: 'China', toCode: 'CA', to: 'Canada', seaDays: '25–40 days', airDays: '6–10 days', ports: 'Shenzhen / Guangzhou → Vancouver / Toronto' },
  { from: 'China', toCode: 'DE', to: 'Germany', seaDays: '30–42 days', airDays: '5–8 days', ports: 'Shenzhen / Guangzhou → Hamburg / Rotterdam' },
  { from: 'China', toCode: 'GH', to: 'Ghana', seaDays: '35–50 days', airDays: '6–10 days', ports: 'Guangzhou → Tema Port, Accra' },
];

export const TRADE_POINTS = [
  {
    id: 'china-sourcing',
    icon: Globe,
    title: '1. Buy from China',
    desc: 'Order goods direct from Chinese suppliers and factories — electronics, electric cars and more at factory prices.',
    cta: 'Browse China products',
    href: '#products',
  },
  {
    id: 'meet-factories',
    icon: Handshake,
    title: '2. Meet Factories & Distributors',
    desc: 'Book a video call, office meeting or factory visit with a factory or distributor in China, the UK, Canada or Germany.',
    cta: 'Meet a supplier',
    href: '/b2b-shop/suppliers',
  },
  {
    id: 'logistics',
    icon: Ship,
    title: '3. Logistics Point',
    desc: 'We ship it home: sea & air freight from China to the UK, Canada, Germany and Ghana — consolidation, customs and door delivery.',
    cta: 'Get a shipping quote',
    href: '#logistics',
  },
  {
    id: 'rfq',
    icon: Truck,
    title: '4. Post an RFQ',
    desc: 'Tell us what you want to buy. We take it to Chinese suppliers and bring you competing quotes — no need to travel.',
    cta: 'Post RFQ',
    href: '/b2b-shop/rfq?type=rfq',
  },
];

export const HOW_IT_WORKS = [
  { title: 'Find it in China', desc: 'Browse electronics, electric cars and thousands of goods from Chinese factories and suppliers.' },
  { title: 'Meet the supplier', desc: 'Talk direct to the factory or distributor — video call, office meeting or a factory visit.' },
  { title: 'Get your quote', desc: 'Agree price, quantity and quality checks. Post an RFQ if you want competing quotes.' },
  { title: 'We handle logistics', desc: 'Sea or air freight from China to the UK, Canada, Germany or Ghana, with customs clearing.' },
  { title: 'Delivered to you', desc: 'Door-to-door delivery, or collect from our partners once your goods arrive.' },
];
