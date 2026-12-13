import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { type Product, type ProductCategory, type Supplier, type CountryCount } from '../api/api';
import {
  Search, ChevronRight, Package, Truck, Shield, Globe, Star, MessageSquare,
  ArrowRight, MapPin, Clock, BadgeCheck, Handshake, Ship, Plane, Factory,
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import {
  TRADE_COUNTRIES, TRADE_POINTS, FEATURED_CATEGORIES, LOGISTICS_LANES, HOW_IT_WORKS,
  SUPPLIER_TYPES, supplierTypeLabel, countryName,
} from '../lib/trade';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SEO } from '../components/SEO';

// Values must match PRODUCT_CATEGORIES in server/routes/products.js
const FALLBACK_CATEGORIES: ProductCategory[] = [
  'agriculture_food', 'apparel_accessories', 'auto_parts_accessories', 'bags_cases_boxes',
  'chemicals', 'computer_products', 'construction_decoration', 'consumer_electronics',
  'electrical_electronics', 'furniture', 'health_medicine', 'industrial_equipment',
  'instruments_meters', 'light_industry', 'lights_lighting', 'machinery',
  'metallurgy_mineral_energy', 'office_supplies', 'packaging_printing', 'security_protection',
  'service', 'sporting_goods', 'textile', 'tools_hardware', 'toys', 'transportation',
  'aviation_parts', 'ground_equipment', 'safety_gear', 'consumables', 'fuel_oil', 'other',
].map((value) => ({
  value,
  label: value.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
  count: 0,
}));

type Filters = { category: string; country: string; supplierType: string; search: string; minPrice: string; maxPrice: string; page: number };

export function B2BShop() {
  const [searchParams] = useSearchParams();
  const initial: Filters = {
    category: searchParams.get('category') || '',
    country: searchParams.get('country') || '',
    supplierType: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    page: 1,
  };
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>(FALLBACK_CATEGORIES);
  const [countryCounts, setCountryCounts] = useState<CountryCount[]>([]);
  const [featuredSuppliers, setFeaturedSuppliers] = useState<Supplier[]>([]);
  const [filters, setFilters] = useState<Filters>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      if (res.data.categories?.length) setCategories(res.data.categories);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchProducts = async (overrides?: Partial<Filters>) => {
    setLoading(true);
    const f = { ...filters, ...overrides };
    try {
      const params: Record<string, string> = { page: String(f.page), limit: '20' };
      if (f.category) params.category = f.category;
      if (f.country) params.country = f.country;
      if (f.supplierType) params.supplierType = f.supplierType;
      if (f.search) params.search = f.search;
      if (f.minPrice) params.minPrice = f.minPrice;
      if (f.maxPrice) params.maxPrice = f.maxPrice;
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
      setError('');
    } catch (err) {
      console.error('Failed to load products:', err);
      setProducts([]);
      setError('We could not load products. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts(initial);
    api.get('/trade/countries').then((r) => setCountryCounts(r.data.countries || [])).catch(() => {});
    api.get('/trade/suppliers').then((r) => setFeaturedSuppliers((r.data.suppliers || []).slice(0, 6))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilters = (patch: Partial<Filters>, scrollToProducts = false) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    setFilters(next);
    fetchProducts(next);
    if (scrollToProducts) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    fetchProducts({ page });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search }, true);
  };

  const clearFilters = () => {
    const cleared: Filters = { category: '', country: '', supplierType: '', search: '', minPrice: '', maxPrice: '', page: 1 };
    setFilters(cleared);
    setSearch('');
    fetchProducts(cleared);
  };

  const categoryLabel = (value: string) =>
    categories.find((c) => c.value === value)?.label ||
    value.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  const countsFor = (code: string) => countryCounts.find((c) => c.code === code);
  const activeCountry = useMemo(
    () => TRADE_COUNTRIES.find((c) => c.code === filters.country),
    [filters.country]
  );

  return (
    <>
      <SEO
        title="B2B Marketplace — Buy from China, Meet Factories | Express Ghana"
        description="Order electronics, electric cars and wholesale goods direct from Chinese suppliers. Meet factories and distributors in China, the UK, Canada and Germany, with shipping to your door."
      />
      <div className="min-h-screen bg-gray-50">
        {/* Hero — China sourcing */}
        <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url(/images/b2b.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24">
            <div className="max-w-3xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
                <Globe className="h-4 w-4" /> China · UK · Canada · Germany
              </p>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Buy from China. Deal direct with the factory.</h1>
              <p className="text-xl text-blue-100 mb-8">
                Order electronics, electric cars and wholesale goods straight from Chinese suppliers — or meet a
                factory or distributor in China, the UK, Canada or Germany, and we ship it to your door.
              </p>
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products, factories, categories..."
                    className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <Button type="submit" className="py-4 px-8 text-base">Search</Button>
                <Link to="/b2b-shop/rfq?type=rfq" className="py-4 px-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-medium text-center transition-colors">
                  Post RFQ
                </Link>
              </form>
              <div className="flex flex-wrap gap-6 text-sm text-blue-100">
                <span className="flex items-center gap-2"><Factory className="h-4 w-4" /> Factory-direct from China</span>
                <span className="flex items-center gap-2"><Handshake className="h-4 w-4" /> Meet factories &amp; distributors</span>
                <span className="flex items-center gap-2"><Ship className="h-4 w-4" /> Shipping to UK · Canada · Germany · Ghana</span>
              </div>
            </div>
          </div>
        </section>

        {/* The four trade points */}
        <section className="mx-auto max-w-7xl px-4 -mt-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {TRADE_POINTS.map((point) => {
              const inner = (
                <>
                  <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mb-4">
                    <point.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">{point.title}</h3>
                  <p className="text-sm text-gray-600 flex-1">{point.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">
                    {point.cta} <ArrowRight className="h-4 w-4" />
                  </span>
                </>
              );
              const cls = 'block h-full';
              return point.href.startsWith('#') ? (
                <a key={point.id} href={point.href} className={cls}><Card padding="none" className="h-full flex"><div className="p-6 flex flex-col w-full">{inner}</div></Card></a>
              ) : (
                <Link key={point.id} to={point.href} className={cls}><Card padding="none" className="h-full flex"><div className="p-6 flex flex-col w-full">{inner}</div></Card></Link>
              );
            })}
          </div>
        </section>

        {/* Country hubs: China, UK, Canada, Germany */}
        <section id="china-sourcing" className="mx-auto max-w-7xl px-4 pt-14 scroll-mt-24">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Trade hubs — China, UK, Canada &amp; Germany</h2>
            <p className="text-gray-600 mt-1">Source factory-direct from China, or buy from a distributor with local stock in your country. Tap a hub to filter the marketplace.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {TRADE_COUNTRIES.map((country) => {
              const counts = countsFor(country.code);
              const isActive = filters.country === country.code;
              return (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => applyFilters({ country: isActive ? '' : country.code }, true)}
                  className={`text-left rounded-2xl border-2 p-6 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${isActive ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200'}`}
                  aria-pressed={isActive}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-lg bg-slate-950 text-white px-3 py-1 text-sm font-bold tracking-wide">{country.code === 'GB' ? 'UK' : country.code}</span>
                    <Badge variant={country.code === 'CN' ? 'success' : 'secondary'} className="text-xs">{country.role}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-700" /> {country.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 min-h-16">{country.blurb}</p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span><strong className="text-gray-900">{counts?.products ?? '—'}</strong> products</span>
                    <span><strong className="text-gray-900">{counts?.suppliers ?? '—'}</strong> suppliers</span>
                    <span><strong className="text-gray-900">{counts?.factories ?? '—'}</strong> factories</span>
                  </div>
                  <p className="mt-3 text-xs text-gray-400">{country.cities.join(' · ')}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">
                    {isActive ? 'Showing this hub' : `Browse ${country.shortName}`} <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured categories: electronics, EV cars & more */}
        <section className="mx-auto max-w-7xl px-4 pt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Most requested from China</h2>
          <p className="text-gray-600 mb-6">Electronics, electric cars and all the other goods buyers order from Chinese factories.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => applyFilters({ category: filters.category === cat.value ? '' : cat.value, country: filters.country || 'CN' }, true)}
                className={`text-left rounded-2xl border p-5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${filters.category === cat.value ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200'}`}
                aria-pressed={filters.category === cat.value}
              >
                <cat.icon className="h-8 w-8 text-blue-700 mb-3" />
                <span className="block font-bold text-gray-900 text-sm">{cat.label}</span>
                <span className="block text-xs text-gray-500 mt-1">{cat.hint}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Meet factories & distributors — preview */}
        <section className="mx-auto max-w-7xl px-4 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Handshake className="h-6 w-6 text-blue-700" /> Meet a factory or distributor</h2>
              <p className="text-gray-600 mt-1">Book a video call, office meeting or factory visit — in China, the UK, Canada or Germany.</p>
            </div>
            <Link to="/b2b-shop/suppliers" className="text-blue-600 font-medium flex items-center gap-1 hover:underline">View all suppliers <ChevronRight className="h-4 w-4" /></Link>
          </div>
          {featuredSuppliers.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featuredSuppliers.map((supplier) => (
                <Card key={supplier.id} className="p-5 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-gray-900">{supplier.name}</h3>
                    {supplier.verified ? <Badge variant="success" className="text-xs shrink-0"><BadgeCheck className="h-3 w-3 mr-1" />Verified</Badge> : null}
                  </div>
                  <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {supplier.city ? `${supplier.city}, ` : ''}{countryName(supplier.country)}
                    <span className="mx-1">·</span> {supplierTypeLabel(supplier.type)}
                    {supplier.lead_time_days ? <><span className="mx-1">·</span><Clock className="h-3 w-3" /> {supplier.lead_time_days}d lead</> : null}
                  </p>
                  <p className="text-sm text-gray-600 line-clamp-2 flex-1">{supplier.description || ''}</p>
                  <Link
                    to={`/b2b-shop/rfq?type=factory_meeting&supplierId=${supplier.id}&supplierName=${encodeURIComponent(supplier.name)}`}
                    className="mt-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95"
                  >
                    Book a meeting
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Products */}
        <section id="products" className="mx-auto w-[calc(100%-2rem)] max-w-7xl pt-14 pb-4 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {activeCountry ? `${activeCountry.name} products` : 'Products from our suppliers'}
              </h2>
              <p className="text-gray-600 mt-1">
                {filters.country === 'CN' || !filters.country
                  ? 'Goods you can order direct from Chinese factories and suppliers.'
                  : `Goods listed by suppliers in ${activeCountry?.name}.`}
              </p>
            </div>
            {(filters.category || filters.country || filters.supplierType || filters.search) && (
              <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
            )}
          </div>

          <Card className="mb-8 p-0">
            <div className="p-6">
              <form onSubmit={(e) => { e.preventDefault(); fetchProducts(); }} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-7 gap-4 items-end">
                <div className="space-y-2 lg:col-span-2">
                  <label className="label">Search Products</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text" className="input pl-10" placeholder="Search by name or supplier"
                      value={filters.search}
                      onChange={(e) => { setFilters({ ...filters, search: e.target.value }); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyFilters({ search: (e.target as HTMLInputElement).value }); } }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="label">Trade hub</label>
                  <select className="input" value={filters.country} onChange={(e) => applyFilters({ country: e.target.value })}>
                    <option value="">All countries</option>
                    {TRADE_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code === 'GB' ? 'UK' : c.code})</option>)}
                    <option value="GH">Ghana (GH)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="label">Seller type</label>
                  <select className="input" value={filters.supplierType} onChange={(e) => applyFilters({ supplierType: e.target.value })}>
                    <option value="">Factory or distributor</option>
                    {SUPPLIER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="label">Category</label>
                  <select className="input" value={filters.category} onChange={(e) => applyFilters({ category: e.target.value })}>
                    <option value="">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}{cat.count ? ` (${cat.count})` : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="label">Min Price</label>
                  <input type="number" className="input" placeholder="Min" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="label">Max Price</label>
                  <input type="number" className="input" placeholder="Max" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
                </div>
                <Button type="submit" className="w-full"><Search className="w-4 h-4 mr-2" /> Filter</Button>
              </form>
            </div>
          </Card>

          {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}

          {loading ? (
            <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div></div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Package className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">No products found{activeCountry ? ` in ${activeCountry.name} yet` : ''}</h3>
              <p className="text-gray-500 max-w-md mb-6">
                {activeCountry && activeCountry.code !== 'CN'
                  ? `Distributors in ${activeCountry.name} list stock here as they join. In the meantime, meet one direct or tell us what you need and we will source it from China.`
                  : 'Try adjusting your search criteria or browse all categories.'}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/b2b-shop/suppliers" className="btn-primary">Meet a distributor</Link>
                <Link to="/b2b-shop/rfq?type=rfq" className="btn-secondary">Post an RFQ — we source it for you</Link>
                <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <Card key={product.id} className="card-hover overflow-hidden flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      {product.images ? (
                        <img src={encodeURI(product.images.split(',')[0])} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center"><Package className="h-16 w-16 text-gray-300" /></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">{categoryLabel(product.category)}</Badge>
                        {product.country && <Badge variant="secondary" className="text-xs"><Globe className="h-3 w-3 mr-1" />{countryName(product.country)}</Badge>}
                      </div>
                      <div className="absolute bottom-3 right-3">
                        <Badge variant={product.stock_quantity > 0 ? 'success' : 'danger'} className="text-xs">{product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}</Badge>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description || 'No description available'}</p>
                      <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                        <Factory className="h-3 w-3 shrink-0" />
                        {product.supplier_name || (product.country === 'CN' ? 'Verified Chinese supplier' : 'Verified supplier')}
                        {' · '}{supplierTypeLabel(product.supplier_type)}
                        {product.verified ? <BadgeCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-label="Verified supplier" /> : null}
                      </p>
                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-2xl font-bold text-gray-900">{formatCurrency(product.price, product.currency)}</span>
                        <span className="text-sm text-gray-500">/ {product.unit}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                        <span>Min order: {product.min_order_quantity} {product.unit}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{product.lead_time_days ? `${product.lead_time_days} days` : 'Ask supplier'}</span>
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-2">
                      <Link to={`/b2b-shop/${product.id}`} className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95">View Details</Link>
                      <Link
                        to={`/b2b-shop/rfq?type=rfq&productId=${product.id}&productName=${encodeURIComponent(product.name)}&category=${encodeURIComponent(product.category)}&origin=${product.country || 'CN'}`}
                        className="flex-1 py-3 bg-white border border-brand-600 text-brand-700 rounded-xl font-medium text-center hover:bg-brand-50 transition-colors block active:scale-95"
                      >
                        Get Quote
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button variant="secondary" disabled={pagination.page === 1} onClick={() => handlePageChange(pagination.page - 1)}><ChevronRight className="w-4 h-4 rotate-180" /></Button>
                  <span className="px-4 text-sm font-medium text-gray-700">Page {pagination.page} of {pagination.totalPages}</span>
                  <Button variant="secondary" disabled={pagination.page === pagination.totalPages} onClick={() => handlePageChange(pagination.page + 1)}><ChevronRight className="w-4 h-4" /></Button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Logistics Point */}
        <section id="logistics" className="bg-slate-950 text-white mt-14 scroll-mt-24">
          <div className="mx-auto max-w-7xl px-4 py-14">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300 mb-2 flex items-center gap-2"><Ship className="h-4 w-4" /> Logistics Point</p>
                <h2 className="text-3xl font-bold">From the factory in China to your door</h2>
                <p className="text-slate-300 mt-2">Sea and air freight from China to the UK, Canada, Germany and Ghana — with consolidation, export packing, customs clearing and door delivery.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/b2b-shop/rfq?type=logistics_quote&origin=CN" className="px-6 py-3 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-700 transition-colors flex items-center gap-2">
                  Get a shipping quote <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/freight?origin=Guangzhou%2C%20China&destination=" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-medium text-center transition-colors">
                  Book freight
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {LOGISTICS_LANES.map((lane) => (
                <div key={lane.toCode} className="rounded-2xl bg-white/5 border border-white/10 p-6">
                  <p className="font-bold flex items-center gap-2">
                    {lane.from} <ArrowRight className="h-4 w-4 text-brand-300" /> {lane.to}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">{lane.ports}</p>
                  <div className="mt-4 space-y-2 text-sm">
                    <p className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-300"><Ship className="h-4 w-4 text-brand-300" /> Sea freight</span><span className="font-semibold">{lane.seaDays}</span></p>
                    <p className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-300"><Plane className="h-4 w-4 text-brand-300" /> Air freight</span><span className="font-semibold">{lane.airDays}</span></p>
                  </div>
                  <Link
                    to={`/b2b-shop/rfq?type=logistics_quote&origin=CN&destination=${lane.toCode}`}
                    className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-300 hover:text-brand-200"
                  >
                    Quote this lane <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm text-slate-300">
              <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-300" /> Customs clearing &amp; duties handled</span>
              <span className="flex items-center gap-2"><Package className="h-4 w-4 text-brand-300" /> Consolidate many suppliers into one shipment</span>
              <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand-300" /> Door-to-door delivery available</span>
              <span className="flex items-center gap-2"><Star className="h-4 w-4 text-brand-300" /> Vehicles &amp; machinery shipped regularly</span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-7xl px-4 py-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">How buying from China works here</h2>
          <p className="text-gray-600 mb-8">One place from factory to freight — no need to travel to China unless you want to.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="rounded-2xl border border-gray-200 bg-white p-5">
                <span className="text-2xl font-extrabold text-blue-700">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-bold text-gray-900 mt-2 mb-1">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* RFQ CTA */}
        <section className="bg-blue-50 border-y border-blue-100">
          <div className="mx-auto max-w-7xl px-4 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Can’t find it? We’ll source it from China for you.</h2>
              <p className="text-gray-600">Post an RFQ, meet the factory, or ship what you already bought — tell us what you need and get multiple quotes from verified suppliers.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/b2b-shop/rfq?type=rfq" className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
                <MessageSquare className="h-5 w-5" /> Post RFQ <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/b2b-shop/suppliers" className="px-6 py-3 rounded-xl bg-white border border-blue-200 text-blue-700 font-medium hover:bg-blue-100 transition-colors flex items-center gap-2">
                <Handshake className="h-5 w-5" /> Meet a supplier
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
