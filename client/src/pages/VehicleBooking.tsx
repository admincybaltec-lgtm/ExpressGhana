import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { type Vehicle } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Car, Truck, Bus } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PaymentModal } from '../components/PaymentModal';

const VEHICLE_TYPE_ICONS: Record<string, any> = {
  car: Car,
  truck: Truck,
  trailer: Truck,
  bus: Bus,
};

export function VehicleBooking() {
  const { id } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const [form, setForm] = useState({
    pickup_location: '',
    dropoff_location: '',
    pickup_date: '',
    pickup_time: '',
    return_date: '',
    return_time: '',
    passenger_count: '1',
  });

  useEffect(() => {
    loadVehicle();
  }, [id]);

  const loadVehicle = async () => {
    try {
      const res = await api.get(`/vehicles/${id}`);
      setVehicle(res.data.vehicle);
    } catch {
      setError('Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await api.post('/vehicle-bookings', {
        vehicle_id: Number(id),
        vehicle_type: vehicle?.vehicle_type,
        ...form,
        passenger_count: Number(form.passenger_count),
      });
      setSuccess(true);
      setShowPayment(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }
  if (!vehicle) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-20 px-4 text-center">
        <Car className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Vehicle not found</h3>
        <p className="text-gray-500 mb-6">The vehicle you're looking for doesn't exist.</p>
        <Link to="/vehicles" className="btn-primary px-6 py-2">
          Browse Vehicles
        </Link>
      </div>
    );
  }

  const Icon = VEHICLE_TYPE_ICONS[vehicle.vehicle_type] || Car;

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title="Book Vehicle"
        subtitle={`Rent ${vehicle.model} — ${vehicle.manufacturer}`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Vehicles', href: '/vehicles' },
          { label: 'Book', href: `/vehicles/${id}/book` },
        ]}
      />

      {success ? (
        <Card className="border-emerald-100 bg-emerald-50 mx-auto max-w-2xl">
          <CardHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Vehicle Rental Confirmed!</h3>
                <p className="text-emerald-700 text-sm">Your vehicle rental has been confirmed. Check your email.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Vehicle</p>
                <p className="text-gray-900 font-medium">{vehicle.model}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Route</p>
                <p className="text-gray-900 font-medium">{form.pickup_location} → {form.dropoff_location}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">Total</p>
                <p className="text-gray-900 font-bold">${vehicle.price_per_day} USD</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-6 pb-6 border-t-0">
            <Button asChild>
              <Link to="/bookings" className="w-full text-center">
                View My Bookings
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
                    <Icon className="w-5 h-5 text-brand-600" /> {vehicle.model}
                  </div>
                  <p className="text-gray-600 text-sm">{vehicle.manufacturer} • {vehicle.registration}</p>
                  <div className="mt-5 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="font-medium capitalize">{vehicle.vehicle_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Capacity</span>
                      <span className="font-medium">{vehicle.capacity} passengers</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location</span>
                      <span className="font-medium">{vehicle.location}</span>
                    </div>
                    {vehicle.features && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Features</span>
                        <span className="font-medium text-gray-600">{vehicle.features}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-6 bg-brand-50 rounded-2xl border border-brand-100">
                  <div className="text-right">
                    <span className="text-3xl font-bold text-brand-700">${vehicle.price_per_day}</span>
                    <span className="text-sm text-gray-500"> /day</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">Estimated price per day</p>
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
              <h3 className="font-bold text-gray-900 mb-6">Rental Details</h3>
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
                      <label className="label">Pickup Date</label>
                      <Input
                        type="date"
                        required
                        value={form.pickup_date}
                        onChange={(e) => setForm({ ...form, pickup_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="label">Pickup Time</label>
                      <Input
                        type="time"
                        required
                        value={form.pickup_time}
                        onChange={(e) => setForm({ ...form, pickup_time: e.target.value })}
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
                      max={vehicle.capacity}
                      required
                      value={form.passenger_count}
                      onChange={(e) => setForm({ ...form, passenger_count: e.target.value })}
                    />
                    <p className="text-xs text-gray-500 mt-1">Max capacity: {vehicle.capacity}</p>
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    Book {vehicle.vehicle_type}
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
