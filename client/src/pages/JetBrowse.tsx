import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { type Jet } from '../api/api';
import { Helicopter, Search } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/layout/PageHeader';
import { PageImageBanner } from '../components/layout/PageImageBanner';

export function JetBrowse() {
  const [jets, setJets] = useState<Jet[]>([]);
  const [filters, setFilters] = useState({ location: '', minPrice: '', maxPrice: '', capacity: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJets();
  }, []);

  const fetchJets = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters.location) params.location = filters.location;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.capacity) params.capacity = filters.capacity;
      const res = await api.get('/jets', { params });
      if (!Array.isArray(res.data.jets)) throw new Error('Unexpected jets response');
      setJets(res.data.jets);
      setError('');
    } catch (err) {
      console.error('Failed to load jets:', err);
      setJets([]);
      setError('We could not load jets. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Private Jets"
        subtitle="Browse aircraft currently listed for private charter requests."
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Jets', href: '/jets' }]}
      />

      <PageImageBanner
        src="/images/private-jet.jpg"
        alt="Private jet parked on an airport runway at sunset"
        caption="Private charter, with the space and flexibility to travel on your terms."
      />

      <div className="mx-auto mb-6 w-[calc(100%-2rem)] max-w-7xl rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        These aircraft are sample catalogue listings, not verified live inventory. Aircraft identity, date availability, cabin layout, and final pricing must be confirmed by an operator.
      </div>

      <Card className="mx-auto mb-8 w-[calc(100%-2rem)] max-w-7xl p-0">
        <div className="p-6">
          <form onSubmit={(e) => { e.preventDefault(); fetchJets(); }} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <label className="label">Location</label>
              <input
                className="input"
                placeholder="City/airport"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="label">Min price/hr</label>
              <input type="number" className="input" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label">Max price/hr</label>
              <input type="number" className="input" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label">Capacity</label>
              <input type="number" placeholder="Passengers" className="input" value={filters.capacity} onChange={(e) => setFilters({ ...filters, capacity: e.target.value })} />
            </div>
            <Button type="submit" className="w-full">
              <Search className="w-4 h-4 mr-2" /> Search
            </Button>
          </form>
        </div>
      </Card>

      {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      ) : jets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Helicopter className="w-16 h-16 text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">No jets found</h3>
          <p className="text-gray-500 max-w-sm mb-6">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="mx-auto grid w-[calc(100%-2rem)] max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {jets.map((jet) => (
            <Card key={jet.id} className="card-hover overflow-hidden flex flex-col h-full">
              <img
                src="/images/private-jet.jpg"
                alt="Representative private jet on an airport runway"
                loading="lazy"
                className="h-48 w-full object-cover"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900">{jet.model}</h3>
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">Sample listing</span>
                </div>
                <p className="text-sm text-gray-500 mb-4">{jet.manufacturer} • {jet.registration} • {jet.location}</p>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-brand-300"></span> {jet.capacity} seats
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-brand-300"></span> {jet.range_km.toLocaleString()} km range
                  </div>
                </div>
                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-gray-900">{formatCurrency(jet.price_per_hour, jet.currency)}</span>
                    <span className="text-sm text-gray-500">/ hour</span>
                  </div>
                  {jet.amenities && <p className="mt-2 text-sm leading-5 text-gray-600">{jet.amenities}</p>}
                </div>
              </div>
              <div className="p-4 border-t border-gray-100 bg-gray-50">
                <p className="mb-3 text-xs leading-5 text-gray-500">Aircraft and schedule are confirmed by the operator after your request.</p>
                <Link to={`/jets/${jet.id}/book`} className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95">
                  Request a charter quote
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl mt-10 rounded-xl bg-blue-50 border border-blue-100 p-6 text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Don't see your preferred aircraft?</h3>
        <p className="text-gray-600 mb-4">Request a custom charter for any jet not listed above.</p>
        <a href="mailto:admin.cybaltec@gmail.com?subject=Custom%20Charter%20Request" className="inline-block px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">Request Custom Charter</a>
      </div>
    </div>
  );
}
