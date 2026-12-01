import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { type Booking } from '../api/api';
import { Plane } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.bookings);
      setError('');
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setError('Unable to load your bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id: number) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.put(`/bookings/${id}/cancel`);
      loadBookings();
    } catch {
      alert('Failed to cancel booking');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Flight Bookings</h1>
          <Link to="/flights" className="text-sm text-brand-600 hover:underline">Book another flight</Link>
        </div>

        {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}
        {error ? null : bookings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <Plane className="w-12 h-12 text-gray-300 mx-auto mb-5" />
            <h3 className="text-gray-900 font-medium mb-2">No bookings yet</h3>
            <p className="text-gray-500 text-sm">You haven't booked any flights yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {bookings.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                    {b.booking_reference.slice(-2)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{b.flight_number || 'Flight'}</div>
                    <div className="text-sm text-gray-600">
                      {b.origin} → {b.destination} • {b.departure_date}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{b.passenger_name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-gray-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Confirmed
                  </div>
                  <div className="font-bold text-gray-900">{formatCurrency(b.total_price, b.currency)}</div>
                  <button
                    onClick={() => cancelBooking(b.id)}
                    className="text-sm text-red-600 hover:underline font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
