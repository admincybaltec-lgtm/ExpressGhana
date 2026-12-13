import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { type Supplier } from '../api/api';
import { Search, MapPin, BadgeCheck, Clock, Handshake, Factory, ChevronRight, MessageSquare } from 'lucide-react';
import { TRADE_COUNTRIES, SUPPLIER_TYPES, supplierTypeLabel, countryName, FEATURED_CATEGORIES } from '../lib/trade';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';
import { SEO } from '../components/SEO';

export function Suppliers() {
  const [searchParams] = useSearchParams();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    country: searchParams.get('country') || '',
    type: searchParams.get('type') || '',
    category: '',
    search: '',
  });

  const fetchSuppliers = async (f = filters) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (f.country) params.country = f.country;
      if (f.type) params.type = f.type;
      if (f.category) params.category = f.category;
      if (f.search) params.search = f.search;
      const res = await api.get('/trade/suppliers', { params });
      setSuppliers(res.data.suppliers || []);
      setError('');
    } catch (err) {
      console.error('Failed to load suppliers:', err);
      setSuppliers([]);
      setError('We could not load the supplier directory. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    fetchSuppliers(next);
  };

  return (
    <>
      <SEO
        title="Meet Factories & Distributors — China, UK, Canada, Germany | B2B Marketplace"
        description="Book a video call, office meeting or factory visit with verified Chinese factories and distributors in the UK, Canada and Germany."
      />
      <div className="min-h-screen bg-gray-50">
        <PageHeader
          title="Meet a factory or distributor"
          subtitle="Deal direct: book a video call, office meeting or a visit to the factory in China, the UK, Canada or Germany."
          breadcrumb={[
            { label: 'Home', href: '/' },
            { label: 'B2B Marketplace', href: '/b2b-shop' },
            { label: 'Factories & Distributors', href: '' },
          ]}
        />

        <div className="mx-auto max-w-7xl px-4 py-10">
          <Card className="mb-8 p-0">
            <div className="p-6">
              <form
                onSubmit={(e) => { e.preventDefault(); fetchSuppliers(); }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
              >
                <div className="space-y-2 lg:col-span-2">
                  <label className="label">Search suppliers</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text" className="input pl-10" placeholder="Name, city or product..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="label">Country</label>
                  <select className="input" value={filters.country} onChange={(e) => apply({ country: e.target.value })}>
                    <option value="">All countries</option>
                    {TRADE_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="label">I want to meet</label>
                  <select className="input" value={filters.type} onChange={(e) => apply({ type: e.target.value })}>
                    <option value="">Factories &amp; distributors</option>
                    {SUPPLIER_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="label">They sell</label>
                  <select className="input" value={filters.category} onChange={(e) => apply({ category: e.target.value })}>
                    <option value="">All goods</option>
                    {FEATURED_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </form>
            </div>
          </Card>

          {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}

          {loading ? (
            <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div></div>
          ) : suppliers.length === 0 ? (
            <Card className="p-12 text-center">
              <Factory className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-bold text-gray-900 mb-2">No suppliers match those filters</p>
              <p className="text-gray-500 max-w-md mx-auto mb-6">Tell us who you are looking for and we will match you with a factory or distributor in China, the UK, Canada or Germany.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/b2b-shop/rfq?type=factory_meeting" className="btn-primary">Request an introduction</Link>
                <Button variant="secondary" onClick={() => apply({ country: '', type: '', category: '', search: '' })}>Clear filters</Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {suppliers.map((supplier) => (
                <Card key={supplier.id} className="p-6 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-gray-900">{supplier.name}</h3>
                    {supplier.verified ? (
                      <Badge variant="success" className="text-xs shrink-0"><BadgeCheck className="h-3 w-3 mr-1" />Verified</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs shrink-0">Listed</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{supplier.city ? `${supplier.city}, ` : ''}{countryName(supplier.country)}</span>
                    <span>· {supplierTypeLabel(supplier.type)}</span>
                    {supplier.lead_time_days ? <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{supplier.lead_time_days} days lead time</span> : null}
                  </p>
                  <p className="text-sm text-gray-600 flex-1">{supplier.description || ''}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(supplier.categories || '').split(',').filter(Boolean).slice(0, 3).map((cat) => (
                      <Badge key={cat} variant="secondary" className="text-xs">
                        {FEATURED_CATEGORIES.find((c) => c.value === cat)?.label || cat.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                  {supplier.min_order && <p className="mt-3 text-xs text-gray-500">Minimum order: {supplier.min_order}</p>}
                  <div className="mt-5 flex gap-2">
                    <Link
                      to={`/b2b-shop/rfq?type=factory_meeting&supplierId=${supplier.id}&supplierName=${encodeURIComponent(supplier.name)}&origin=${supplier.country}`}
                      className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Handshake className="h-4 w-4" /> Book a meeting
                    </Link>
                    <Link
                      to={`/b2b-shop?country=${supplier.country}`}
                      className="py-3 px-4 bg-white border border-brand-600 text-brand-700 rounded-xl font-medium text-center hover:bg-brand-50 transition-colors block active:scale-95"
                      title={`See products from ${countryName(supplier.country)}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="mt-12 rounded-3xl bg-blue-50 border border-blue-100 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Looking for a specific factory or product in China?</h2>
              <p className="text-gray-600 text-sm">Post an RFQ and verified Chinese suppliers will quote you — or ask us to arrange a factory visit.</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/b2b-shop/rfq?type=rfq" className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
                <MessageSquare className="h-5 w-5" /> Post RFQ
              </Link>
              <Link to="/b2b-shop" className="px-6 py-3 rounded-xl bg-white border border-blue-200 text-blue-700 font-medium hover:bg-blue-100 transition-colors">
                Browse products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
