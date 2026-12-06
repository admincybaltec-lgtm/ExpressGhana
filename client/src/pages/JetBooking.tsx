import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { type Jet } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Helicopter } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PaymentModal } from '../components/PaymentModal';

export function JetBooking() {
  const { id } = useParams<{ id: string }>();
  const [jet, setJet] = useState<Jet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const { user } = useAuth();

  const [form, setForm] = useState({
    pickup_location: '',
    dropoff_location: '',
    departure_date: '',
    departure_time: '',
    return_date: '',
    return_time: '',
    passenger_count: '1',
    cabin_preference: 'economy',
  });

  useEffect(() => {
    loadJet();
  }, [id]);

  const loadJet = async () => {
    try {
      const res = await api.get(`/jets/${id}`);
      setJet(res.data.jet);
    } catch {
      setError('Failed to load jet details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await api.post('/jet-bookings', {
        jet_id: Number(id),
        ...form,
        passenger_count: Number(form.passenger_count),
      });
      setSuccess(true);
      setShowPayment(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Charter request failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }
  if (!jet) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-20 px-4 text-center">
        <Helicopter className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Jet not found</h3>
        <p className="text-gray-500 mb-6">The jet you're looking for doesn't exist.</p>
        <Link to="/jets" className="btn-primary px-6 py-2">
          Browse Jets
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Request a Private Jet Charter"
        subtitle={`Charter ${jet.model} — ${jet.manufacturer}`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Jets', href: '/jets' },
          { label: 'Book', href: `/jets/${id}/book` },
        ]}
      />

      {success ? (
        <Card className="border-emerald-100 bg-emerald-50 mx-auto max-w-2xl">
          <CardHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                <Helicopter className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Charter request received</h3>
                <p className="text-emerald-700 text-sm">The operator must confirm aircraft and schedule. Your cabin selection is a preference, not guaranteed availability.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Aircraft</p>
                <p className="text-gray-900 font-medium">{jet.model}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Route</p>
                <p className="text-gray-900 font-medium">{form.pickup_location} → {form.dropoff_location}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Estimated amount</p>
                <p className="text-gray-900 font-bold">{formatCurrency(jet.price_per_hour * 2, jet.currency)}</p>
                <p className="mt-1 text-xs text-gray-500">Two-hour estimate; final quote requires operator confirmation.</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Cabin preference</p>
                <p className="text-gray-900 font-medium">{form.cabin_preference.replace('_', ' ')}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-6 pb-6 border-t-0">
            <Button asChild>
              <Link to="/dashboard" className="w-full text-center">
                View My Requests
              </Link>
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="max-w-3xl mx-auto">
          <Card className="mb-8">
            <CardHeader className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-gray-900 font-bold text-lg mb-2">
                    <Helicopter className="w-5 h-5 text-purple-600" /> {jet.model}
                  </div>
                  <p className="text-gray-600 text-sm">{jet.manufacturer} • {jet.registration}</p>
                  <div className="mt-5 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Capacity</span>
                      <span className="font-medium">{jet.capacity} passengers</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Range</span>
                      <span className="font-medium">{jet.range_km} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location</span>
                      <span className="font-medium">{jet.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Amenities</span>
                      <span className="font-medium text-gray-600">{jet.amenities}</span>
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100">
                  <div className="text-right">
                    <span className="text-3xl font-bold text-purple-700">${jet.price_per_hour}</span>
                    <span className="text-sm text-gray-500"> /hr</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">Estimated price per hour</p>
                </div>
              </div>
            </CardHeader>
          </Card>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <span className="text-[10px]">!</span>
              </div>
              {error}
            </div>
          )}

          <Card>
            <CardHeader className="p-6">
              <h3 className="font-bold text-gray-900 mb-2">Request trip details</h3>
              <p className="mb-6 text-sm text-gray-600">Availability, final pricing, and cabin arrangements are subject to operator confirmation.</p>
              {!success && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="label">Pickup Location</label>
                      <Input
                        type="text"
                        required
                        placeholder="e.g. Airport Terminal"
                        value={form.pickup_location}
                        onChange={(e) => setForm({ ...form, pickup_location: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label">Dropoff Location</label>
                      <Input
                        type="text"
                        required
                        placeholder="e.g. City Hotel"
                        value={form.dropoff_location}
                        onChange={(e) => setForm({ ...form, dropoff_location: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="label">Departure Date</label>
                      <Input
                        type="date"
                        required
                        value={form.departure_date}
                        onChange={(e) => setForm({ ...form, departure_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label">Departure Time</label>
                      <Input
                        type="time"
                        required
                        value={form.departure_time}
                        onChange={(e) => setForm({ ...form, departure_time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="label">Return Date (Optional)</label>
                      <Input
                        type="date"
                        value={form.return_date}
                        onChange={(e) => setForm({ ...form, return_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label">Return Time (Optional)</label>
                      <Input
                        type="time"
                        value={form.return_time}
                        onChange={(e) => setForm({ ...form, return_time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="label">Passenger Count</label>
                    <Input
                      type="number"
                      min="1"
                      max={jet.capacity}
                      required
                      value={form.passenger_count}
                      onChange={(e) => setForm({ ...form, passenger_count: e.target.value })}
                    />
                    <p className="text-xs text-gray-500 mt-1">Max capacity: {jet.capacity}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="label" htmlFor="cabin-preference">Cabin preference</label>
                    <select
                      id="cabin-preference"
                      className="input"
                      value={form.cabin_preference}
                      onChange={(e) => setForm({ ...form, cabin_preference: e.target.value })}
                    >
                      <option value="economy">Economy</option>
                      <option value="business">Business</option>
                      <option value="first">First Class</option>
                    </select>
                    <p className="text-xs text-gray-500">This is a request only; private jet cabin layouts vary and require operator confirmation.</p>
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    Submit Charter Request
                  </Button>
                </form>
              )}
            </CardHeader>
          </Card>
        </div>
      )}
      <PaymentModal open={showPayment} onClose={() => setShowPayment(false)} />
    </div>
  );
}
