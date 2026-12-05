import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { type Vehicle } from '../api/api';
import { Car, Truck, Bus, Search } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';
import { PageImageBanner } from '../components/layout/PageImageBanner';

const VEHICLE_TYPE_INFO: Record<string, { label: string; icon: typeof Car; color: string; image: string }> = {
  car: { label: 'Car', icon: Car, color: 'text-blue-600 bg-blue-50 border-blue-100', image: '/images/car-transfer.jpg' },
  suv: { label: 'SUV', icon: Car, color: 'text-blue-600 bg-blue-50 border-blue-100', image: '/images/car-transfer.jpg' },
  truck: { label: 'Truck', icon: Truck, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', image: '/images/truck.jpg' },
  trailer: { label: 'Trailer', icon: Truck, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', image: '/images/truck.jpg' },
  bus: { label: 'Bus', icon: Bus, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', image: '/images/bus.jpg' },
};

export function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filters, setFilters] = useState({ vehicle_type: '', location: '', minPrice: '', maxPrice: '', capacity: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters.vehicle_type) params.vehicle_type = filters.vehicle_type;
      if (filters.location) params.location = filters.location;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.capacity) params.capacity = filters.capacity;
      const res = await api.get('/vehicles', { params });
      if (!Array.isArray(res.data.vehicles)) throw new Error('Unexpected vehicles response');
      setVehicles(res.data.vehicles);
      setError('');
    } catch (err) {
      console.error('Failed to load vehicles:', err);
      setVehicles([]);
      setError('We could not load vehicles. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Vehicle Rental"
        subtitle="Cars, trucks, trailers, and buses for every need"
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Vehicles', href: '/vehicles' }]}
      />

      <PageImageBanner
        src="/images/car-transfer.jpg"
        alt="Comfortable car ready for a city transfer"
        caption="Choose the right ride for your next journey."
      />

      <Card className="mx-auto mb-8 w-[calc(100%-2rem)] max-w-7xl p-0">
        <div className="p-6">
          <form onSubmit={(e) => { e.preventDefault(); fetchVehicles(); }} className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
            <div className="space-y-2">
              <label className="label">Vehicle Type</label>
              <select className="input" value={filters.vehicle_type} onChange={(e) => setFilters({ ...filters, vehicle_type: e.target.value })}>
                <option value="">All types</option>
                <option value="car">Car</option>
                <option value="suv">SUV</option>
                <option value="truck">Truck</option>
                <option value="trailer">Trailer</option>
                <option value="bus">Bus</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="label">Location</label>
              <input className="input" placeholder="City" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label">Min price/day</label>
              <input type="number" className="input" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label">Max price/day</label>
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
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Car className="w-16 h-16 text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">No vehicles found</h3>
          <p className="text-gray-500 max-w-sm mb-6">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="mx-auto grid w-[calc(100%-2rem)] max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((v) => {
            const info = VEHICLE_TYPE_INFO[v.vehicle_type] || { label: v.vehicle_type, icon: Car, color: 'text-gray-600 bg-gray-50 border-gray-100', image: '/images/car-transfer.jpg' };
            return (
              <Card key={v.id} className="card-hover overflow-hidden flex flex-col h-full">
                <img
                  src={info.image}
                  alt={`Representative ${info.label.toLowerCase()} available for rental`}
                  loading="lazy"
                  className="h-48 w-full object-cover"
                />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900">{v.model}</h3>
                    <Badge variant="brand" className="text-xs">{info.label}</Badge>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">{v.manufacturer} • {v.location}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-4">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-brand-300"></span> {v.capacity} seats
                    </div>
                  </div>
                  {v.features && <p className="mb-4 text-sm leading-5 text-gray-600">{v.features}</p>}
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-gray-900">{formatCurrency(v.price_per_day, v.currency)}</span>
                      <span className="text-sm text-gray-500">/ day</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-t border-gray-100 bg-gray-50">
                  <Link to={`/vehicles/${v.id}/book`} className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95">
                    Book {info.label}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl mt-10 rounded-xl bg-blue-50 border border-blue-100 p-6 text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Need a vehicle not listed?</h3>
        <p className="text-gray-600 mb-4">Request a custom booking for any vehicle.</p>
        <a href="mailto:admin.cybaltec@gmail.com?subject=Custom%20Vehicle%20Booking%20Request" className="inline-block px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">Request Custom Booking</a>
      </div>
    </div>
  );
}
