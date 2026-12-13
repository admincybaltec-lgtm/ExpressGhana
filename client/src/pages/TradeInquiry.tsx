import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { type Supplier, type TradeInquiryType } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Handshake, MessageSquare, Ship, AlertCircle } from 'lucide-react';
import { DESTINATION_COUNTRIES, LOGISTICS_LANES, countryName } from '../lib/trade';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { PageHeader } from '../components/layout/PageHeader';
import { SEO } from '../components/SEO';

const TYPE_META: Record<TradeInquiryType, { title: string; subtitle: string; cta: string; icon: typeof MessageSquare }> = {
  rfq: {
    title: 'Post an RFQ — Source it from China',
    subtitle: 'Tell us what you want to buy. We take it to Chinese factories and suppliers and bring you competing quotes.',
    cta: 'Request supplier quotes',
    icon: MessageSquare,
  },
  factory_meeting: {
    title: 'Meet a Factory or Distributor',
    subtitle: 'Book a video call, office meeting or factory visit with a supplier in China, the UK, Canada or Germany.',
    cta: 'Request this meeting',
    icon: Handshake,
  },
  logistics_quote: {
    title: 'Logistics Point — Get a Shipping Quote',
    subtitle: 'Sea or air freight from China to the UK, Canada, Germany or Ghana, with customs and door delivery.',
    cta: 'Request shipping quote',
    icon: Ship,
  },
};

const CATEGORY_OPTIONS = [
  { value: '', label: 'Select category (optional)' },
  { value: 'consumer_electronics', label: 'Consumer Electronics' },
  { value: 'electrical_electronics', label: 'Electrical & Electronics' },
  { value: 'transportation', label: 'Electric Cars & Vehicles' },
  { value: 'computer_products', label: 'Computer Products' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'bags_cases_boxes', label: 'Bags, Cases & Boxes' },
  { value: 'other', label: 'Other goods' },
];

export function TradeInquiry() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const rawType = searchParams.get('type') as TradeInquiryType | null;
  const type: TradeInquiryType = rawType && rawType in TYPE_META ? rawType : 'rfq';
  const meta = TYPE_META[type];

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [submittedRef, setSubmittedRef] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    product_name: searchParams.get('productName') || '',
    category: searchParams.get('category') || '',
    quantity: searchParams.get('quantity') || '',
    unit: '',
    origin_country: searchParams.get('origin') || 'CN',
    destination_country: searchParams.get('destination') || '',
    target_budget: '',
    supplier_id: searchParams.get('supplierId') || '',
    product_id: searchParams.get('productId') || '',
    meeting_mode: 'video_call',
    logistics_mode: 'sea',
    weight_kg: '',
    preferred_date: '',
    company_name: '',
    contact_name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: '',
  });

  useEffect(() => {
    if (type === 'factory_meeting') {
      api.get('/trade/suppliers').then((r) => setSuppliers(r.data.suppliers || [])).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSupplierChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const supplierId = e.target.value;
    const supplier = suppliers.find((s) => String(s.id) === supplierId);
    setForm((prev) => ({
      ...prev,
      supplier_id: supplierId,
      origin_country: supplier?.country || prev.origin_country,
    }));
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/trade/inquiries', {
        type,
        ...form,
        supplier_id: form.supplier_id ? Number(form.supplier_id) : undefined,
        product_id: form.product_id ? Number(form.product_id) : undefined,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : undefined,
        destination_country: form.destination_country || undefined,
      });
      setSubmittedRef(res.data.inquiry.reference);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      const first = err.response?.data?.errors?.[0];
      setError(err.response?.data?.error || (first ? `${first.path}: ${first.msg}` : 'Could not send your request. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title="Request received" subtitle="Our trade team will be in touch shortly." breadcrumb={[{ label: 'Home', href: '/' }, { label: 'B2B Marketplace', href: '/b2b-shop' }]} />
        <div className="mx-auto max-w-2xl px-4 py-12">
          <Card className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank you — reference {submittedRef}</h2>
            <p className="text-gray-600 mb-2">
             {submittedRef.startsWith('MEET')
                ? 'We will confirm your meeting with the factory or distributor and send the time and link by email.'
                : submittedRef.startsWith('LOG')
                  ? 'We will price your shipment and reply with sea/air options, transit time and total cost.'
                  : 'We will send your request to Chinese suppliers and reply with competing quotes.'}
            </p>
            <p className="text-sm text-gray-500 mb-8">A confirmation is on its way to {form.email}. Quote this reference in any follow-up.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/b2b-shop" className="btn-primary">Back to marketplace</Link>
              <Link to="/b2b-shop/suppliers" className="btn-secondary">Meet more suppliers</Link>
              <Link to="/freight" className="btn-secondary">Book freight</Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const Icon = meta.icon;

  return (
    <>
      <SEO title={`${meta.title} | B2B Marketplace`} description={meta.subtitle} />
      <div className="min-h-screen bg-gray-50">
        <PageHeader
          title={meta.title}
          subtitle={meta.subtitle}
          breadcrumb={[{ label: 'Home', href: '/' }, { label: 'B2B Marketplace', href: '/b2b-shop' }, { label: meta.title, href: '' }]}
        />

        <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
          {/* Switch between the three trade points */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(TYPE_META) as TradeInquiryType[]).map((t) => {
              const m = TYPE_META[t];
              const active = t === type;
              return (
                <Link
                  key={t}
                  to={`/b2b-shop/rfq?type=${t}`}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 bg-white transition hover:shadow-md ${active ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200'}`}
                >
                  <m.icon className={`h-7 w-7 shrink-0 ${active ? 'text-blue-700' : 'text-gray-400'}`} />
                  <span>
                    <span className="block font-bold text-gray-900 text-sm">{t === 'rfq' ? 'Buy from China (RFQ)' : t === 'factory_meeting' ? 'Meet factory / distributor' : 'Logistics quote'}</span>
                    <span className="block text-xs text-gray-500">{active ? 'You are here' : 'Switch to this'}</span>
                  </span>
                </Link>
              );
            })}
          </div>

          {type === 'logistics_quote' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {LOGISTICS_LANES.map((lane) => (
                <button
                  key={lane.toCode}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, origin_country: 'CN', destination_country: lane.toCode }))}
                  className={`text-left rounded-2xl border p-4 bg-white transition hover:shadow-md ${form.destination_country === lane.toCode ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200'}`}
                >
                  <span className="block font-bold text-gray-900 text-sm">China → {lane.to}</span>
                  <span className="block text-xs text-gray-500 mt-1">Sea {lane.seaDays} · Air {lane.airDays}</span>
                </button>
              ))}
            </div>
          )}

          <Card className="overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex items-center gap-3">
              <Icon className="h-8 w-8" />
              <div>
                <h2 className="text-xl font-bold">{meta.title}</h2>
                <p className="text-blue-100 text-sm">{meta.subtitle}</p>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              {error && (
                <div role="alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                {type === 'factory_meeting' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">Factory / distributor to meet</label>
                      <Select
                        label=""
                        options={[
                          { value: '', label: 'Supplier introduction — match me' },
                          ...suppliers.map((s) => ({
                            value: String(s.id),
                            label: `${s.name} (${countryName(s.country) || s.country})`,
                          })),
                        ]}
                        value={form.supplier_id}
                        onChange={handleSupplierChange}
                      />
                      {searchParams.get('supplierName') && (
                        <p className="text-xs text-gray-500">Meeting requested with: {searchParams.get('supplierName')}</p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">How do you want to meet?</label>
                      <Select
                        label=""
                        options={[
                          { value: 'video_call', label: 'Video call' },
                          { value: 'office_meeting', label: 'Office / showroom meeting' },
                          { value: 'factory_visit', label: 'Visit the factory in China' },
                        ]}
                        value={form.meeting_mode}
                        onChange={set('meeting_mode')}
                      />
                    </div>
                    <Input label="Preferred date" type="date" value={form.preferred_date} onChange={set('preferred_date')} />
                  </div>
                )}

                {type !== 'factory_meeting' && (
                  <div className="space-y-1">
                    <Input
                      label={type === 'logistics_quote' ? 'What are you shipping?' : 'What do you want to buy?'}
                      required={type === 'rfq'}
                      placeholder={type === 'logistics_quote' ? 'e.g. Electric car, 1 unit — or 3 cartons of electronics' : 'e.g. Electric SUV, LED lighting, phone accessories...'}
                      value={form.product_name}
                      onChange={set('product_name')}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <Select label="" options={CATEGORY_OPTIONS} value={form.category} onChange={set('category')} />
                  </div>
                  {type === 'rfq' && (
                    <Input label="Target budget (optional)" placeholder="e.g. $5,000" value={form.target_budget} onChange={set('target_budget')} />
                  )}
                  {type === 'logistics_quote' && (
                    <>
                      <div className="space-y-1">
                        <label className="block text-sm font-medium text-gray-700">Shipping by</label>
                        <Select
                          label=""
                          options={[
                            { value: 'sea', label: 'Sea freight (cheapest)' },
                            { value: 'air', label: 'Air freight (fastest)' },
                            { value: 'courier', label: 'Courier / express' },
                            { value: 'road', label: 'Road freight' },
                          ]}
                          value={form.logistics_mode}
                          onChange={set('logistics_mode')}
                        />
                      </div>
                      <Input label="Total weight (kg)" type="number" min="0" step="any" value={form.weight_kg} onChange={set('weight_kg')} />
                    </>
                  )}
                  {type !== 'logistics_quote' && (
                    <div className="grid grid-cols-2 gap-3">
                      <Input label="Quantity" type="text" placeholder="e.g. 500" value={form.quantity} onChange={set('quantity')} />
                      <Input label="Unit" placeholder="pieces / cartons / units" value={form.unit} onChange={set('unit')} />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">From (origin)</label>
                    <Select
                      label=""
                      options={DESTINATION_COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
                      value={form.origin_country}
                      onChange={set('origin_country')}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">To (deliver to)</label>
                    <Select
                      label=""
                      options={[
                        { value: '', label: 'Select destination country' },
                        ...DESTINATION_COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
                      ]}
                      value={form.destination_country}
                      onChange={set('destination_country')}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Details</label>
                  <Input
                    as="textarea"
                    rows={4}
                    placeholder={
                      type === 'logistics_quote'
                        ? 'Pickup city/factory in China, delivery address, packaging, deadline...'
                        : type === 'factory_meeting'
                          ? 'What will you discuss? Products, quantities, inspection, payment terms...'
                          : 'Specifications, quantity, quality/certification needs, delivery country and deadline...'
                    }
                    value={form.message}
                    onChange={set('message')}
                  />
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="font-bold text-gray-900 mb-4">Your contact details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Full name *" required value={form.contact_name} onChange={set('contact_name')} />
                    <Input label="Email *" type="email" required value={form.email} onChange={set('email')} />
                    <Input label="Phone / WhatsApp" value={form.phone} onChange={set('phone')} />
                    <Input label="Company (optional)" value={form.company_name} onChange={set('company_name')} />
                  </div>
                  {!user && (
                    <p className="mt-3 text-xs text-gray-500">
                      No account needed. We reply by email — or <Link to="/register" className="text-brand-700 font-medium hover:underline">create an account</Link> to track this request with your bookings.
                    </p>
                  )}
                </div>

                <Button type="submit" className="w-full" size="lg" isLoading={submitting} disabled={submitting}>
                  <Icon className="w-4 h-4 mr-2" /> {meta.cta}
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
