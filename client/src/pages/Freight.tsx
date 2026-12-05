import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { type Freight } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Truck, Package, Briefcase } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';
import { PageImageBanner } from '../components/layout/PageImageBanner';

const SERVICE_TYPES = [
  { value: 'freight', label: 'Freight Shipping', icon: Truck },
  { value: 'cargo', label: 'Cargo Transport', icon: Package },
  { value: 'clearing_forwarding', label: 'Clearing & Forwarding', icon: Briefcase },
];

const CARGO_TYPES = [
  { value: 'general', label: 'General Cargo' },
  { value: 'perishable', label: 'Perishable Goods' },
  { value: 'hazardous', label: 'Hazardous Materials' },
  { value: 'oversized', label: 'Oversized Items' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'machinery', label: 'Machinery' },
];

export function Freight() {
  const [freights, setFreights] = useState<Freight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    service_type: 'freight',
    cargo_type: 'general',
    description: '',
    weight_kg: '',
    dimensions: '',
    origin: '',
    destination: '',
    pickup_date: '',
    delivery_date: '',
  });

  useEffect(() => {
    loadFreights();
  }, []);

  const loadFreights = async () => {
    try {
      const res = await api.get('/freights/my');
      setFreights(res.data.freights);
      setError('');
    } catch (err) {
      console.error('Failed to load freights:', err);
      setError('Unable to load your freight bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/freights', {
        ...form,
        weight_kg: Number(form.weight_kg) || 0,
      });
      setSuccess('Freight booking created! Check your email.');
      loadFreights();
      setForm({ service_type: 'freight', cargo_type: 'general', description: '', weight_kg: '', dimensions: '', origin: '', destination: '', pickup_date: '', delivery_date: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking failed');
    }
  };

  const cancelFreight = async (id: number) => {
    if (!confirm('Cancel this freight booking?')) return;
    try {
      await api.put(`/freights/${id}/cancel`);
      loadFreights();
    } catch {
      alert('Failed to cancel freight booking');
    }
  };

  const ServiceIcon = SERVICE_TYPES.find((s) => s.value === form.service_type)?.icon || Truck;

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Freight & Cargo"
        subtitle="Shipping, cargo, clearing and forwarding services"
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Freight', href: '/freight' }]}
      />

      <PageImageBanner
        src="/images/cargo-port.jpg"
        alt="Cargo ship and freight containers at a port"
        caption="Move your cargo from origin to destination with confidence."
      />

      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl pb-16">
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-4 lg:col-span-3">
            <Card>
              <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-6">Book Freight Service</h3>
                {error && (
                  <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>
                )}
                {success && (
                  <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">{success}</div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="label">Service Type</label>
                    <Select
                      label=""
                      options={SERVICE_TYPES.map(s => ({ value: s.value, label: s.label }))}
                      value={form.service_type}
                      onChange={(e) => setForm({ ...form, service_type: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label">Cargo Type</label>
                    <Select
                      label=""
                      options={CARGO_TYPES.map(c => ({ value: c.value, label: c.label }))}
                      value={form.cargo_type}
                      onChange={(e) => setForm({ ...form, cargo_type: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label">Origin</label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. Accra Port"
                      value={form.origin}
                      onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label">Destination</label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. Kumasi Warehouse"
                      value={form.destination}
                      onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="label">Pickup Date</label>
                      <Input
                        type="date"
                        required
                        value={form.pickup_date}
                        onChange={(e) => setForm({ ...form, pickup_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label">Delivery Date</label>
                      <Input
                        type="date"
                        value={form.delivery_date}
                        onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="label">Weight (kg)</label>
                    <Input
                      type="number"
                      min="0"
                      required
                      value={form.weight_kg}
                      onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label">Dimensions</label>
                    <Input
                      type="text"
                      placeholder="e.g. 2x1x1 m"
                      value={form.dimensions}
                      onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label">Description</label>
                    <Input as="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    <ServiceIcon className="w-4 h-4 mr-2" /> Book Freight
                  </Button>
                </form>
              </div>
            </Card>
          </div>

          <div className="md:col-span-8 lg:col-span-9">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-gray-900">My Freight Bookings</h3>
            </div>
            {error && <div role="alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}
            {loading ? (
              <Card className="p-12 text-center text-gray-500">Loading freight bookings...</Card>
            ) : freights.length === 0 && !error ? (
              <Card className="p-12 text-center">
                <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-bold text-gray-900 mb-2">No freight bookings yet</p>
                <p className="text-gray-500">Start by creating your first freight booking.</p>
              </Card>
            ) : (
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Reference</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Service</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Route</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Weight</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 font-medium text-gray-500 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {freights.map((f) => (
                        <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm text-gray-900 font-medium">{f.booking_reference}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 capitalize">{f.service_type}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            <div>{f.origin}</div>
                            <div className="text-xs text-gray-400 mt-1">{f.destination}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{f.pickup_date}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{f.weight_kg} kg</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(f.total_price, f.currency)}</td>
                          <td className="px-4 py-3 text-sm">
                            <Badge variant={f.status === 'confirmed' ? 'success' : 'default'}>{f.status}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {f.status === 'pending' && (
                              <button onClick={() => cancelFreight(f.id)} className="text-red-600 text-xs hover:underline font-medium">Cancel</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
