import { useState, useEffect } from 'react';
import api, { type Pickup } from '../api/api';
import { Car, MapPin, Calendar, Clock, Users } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';
import { PageImageBanner } from '../components/layout/PageImageBanner';

const VEHICLE_TYPES = [
  { value: 'sedan', label: 'Sedan', price: 45 },
  { value: 'suv', label: 'SUV', price: 65 },
  { value: 'van', label: 'Van', price: 90 },
  { value: 'limo', label: 'Limousine', price: 150 },
];

export function Pickups() {
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    pickup_location: '',
    dropoff_location: '',
    pickup_date: '',
    pickup_time: '',
    vehicle_type: 'sedan',
    passenger_count: '1',
  });

  useEffect(() => {
    loadPickups();
  }, []);

  const loadPickups = async () => {
    try {
      const res = await api.get('/pickups/my');
      setPickups(res.data.pickups);
      setError('');
    } catch (err) {
      console.error('Failed to load pickups:', err);
      setError('Unable to load your pickups. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/pickups', {
        ...form,
        passenger_count: Number(form.passenger_count),
      });
      setSuccess('Airport pickup booked! Check your email.');
      loadPickups();
      setForm({ pickup_location: '', dropoff_location: '', pickup_date: '', pickup_time: '', vehicle_type: 'sedan', passenger_count: '1' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking failed');
    }
  };

  const cancelPickup = async (id: number) => {
    if (!confirm('Cancel this pickup?')) return;
    try {
      await api.put(`/pickups/${id}/cancel`);
      loadPickups();
    } catch {
      alert('Failed to cancel pickup');
    }
  };

  const vehicle = VEHICLE_TYPES.find((v) => v.value === form.vehicle_type);

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Airport Pickups"
        subtitle="Reliable ground transportation to and from the airport"
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Pickups', href: '/pickups' }]}
      />

      <PageImageBanner
        src="/images/car-transfer.jpg"
        alt="Car ready for airport transfer"
        caption="Comfortable rides from the airport to your destination."
      />

      <div className="mx-auto max-w-5xl px-4 py-12 space-y-10">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white">
            <div className="flex items-center gap-3">
              <Car className="h-8 w-8" />
              <div>
                <h2 className="text-xl font-bold">Book an Airport Pickup</h2>
                <p className="text-emerald-100 text-sm">Enter your trip details below.</p>
              </div>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>
            )}
            {success && (
              <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">{success}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="label flex items-center gap-1"><MapPin className="h-4 w-4" /> Pickup Location</label>
                  <Input type="text" required placeholder="e.g. JFK Airport" value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="label flex items-center gap-1"><MapPin className="h-4 w-4" /> Dropoff Location</label>
                  <Input type="text" required placeholder="e.g. Manhattan Hotel" value={form.dropoff_location} onChange={(e) => setForm({ ...form, dropoff_location: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="label flex items-center gap-1"><Calendar className="h-4 w-4" /> Date</label>
                  <Input type="date" required value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="label flex items-center gap-1"><Clock className="h-4 w-4" /> Time</label>
                  <Input type="time" required value={form.pickup_time} onChange={(e) => setForm({ ...form, pickup_time: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="label">Vehicle Type</label>
                  <Input
                    type="text"
                    list="vehicle-types"
                    required
                    placeholder="e.g. Sedan, SUV, Van, Limousine or type your own"
                    value={form.vehicle_type}
                    onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
                  />
                  <datalist id="vehicle-types">
                    {VEHICLE_TYPES.map((v) => (
                      <option key={v.value} value={v.label} />
                    ))}
                  </datalist>
                </div>
                <div className="space-y-2">
                  <label className="label flex items-center gap-1"><Users className="h-4 w-4" /> Passengers</label>
                  <Input type="number" min="1" required value={form.passenger_count} onChange={(e) => setForm({ ...form, passenger_count: e.target.value })} />
                </div>
              </div>

              <div className="pt-2">
                <span className="text-sm text-gray-600">Estimated price: <span className="font-bold text-gray-900">{vehicle ? `$${vehicle.price}` : '$45'}</span></span>
              </div>

              <Button type="submit" className="w-full" size="lg">
                <Car className="w-4 h-4 mr-2" /> Book Pickup
              </Button>
            </form>
          </div>
        </Card>

        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">My Pickups</h3>
          {error && <div role="alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}
          {loading ? (
            <Card className="p-12 text-center text-gray-500">Loading pickups...</Card>
          ) : pickups.length === 0 && !error ? (
            <Card className="p-12 text-center">
              <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-bold text-gray-900 mb-2">No airport pickups yet</p>
              <p className="text-gray-500">Start by booking your first airport pickup above.</p>
            </Card>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Reference</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Route</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Date/Time</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Vehicle</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 font-medium text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pickups.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-900 font-medium">{p.booking_reference}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <div>{p.pickup_location}</div>
                          <div className="text-xs text-gray-400 mt-1">{p.dropoff_location}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.pickup_date} {p.pickup_time}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 capitalize">{p.vehicle_type}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(p.total_price, p.currency)}</td>
                        <td className="px-4 py-3 text-sm">
                          <Badge variant={p.status === 'confirmed' ? 'success' : 'default'}>{p.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {p.status === 'confirmed' && (
                            <button onClick={() => cancelPickup(p.id)} className="text-red-600 text-xs hover:underline font-medium">Cancel</button>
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
  );
}
