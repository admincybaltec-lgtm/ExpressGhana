import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Plane, Helicopter, Car, Clock } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [jetBookings, setJetBookings] = useState<any[]>([]);
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [b, j, p] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/jet-bookings/my'),
        api.get('/pickups/my'),
      ]);
      setBookings(b.data.bookings);
      setJetBookings(j.data.bookings);
      setPickups(p.data.pickups);
      setError('');
    } catch (err) {
      console.error(err);
      setError('We could not load your dashboard data. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const totalSpent = [
    ...bookings.map((b) => b.total_price),
    ...jetBookings.map((b) => b.total_price),
    ...pickups.map((p) => p.total_price),
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard, {user?.name}</h1>
          <p className="text-gray-600">Manage your bookings and trips</p>
        </div>
        {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Flight Bookings" value={bookings.length} icon={Plane} color="bg-blue-100 text-blue-600" />
          <StatCard title="Jet Charters" value={jetBookings.length} icon={Helicopter} color="bg-purple-100 text-purple-600" />
          <StatCard title="Airport Pickups" value={pickups.length} icon={Car} color="bg-emerald-100 text-emerald-600" />
          <StatCard title="Total Spent" value={formatCurrency(totalSpent, 'USD').replace('$', '')} icon={Clock} color="bg-amber-100 text-amber-600" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Recent activity
              </h3>
              <div className="space-y-3">
                {[
                  ...bookings.map((b) => ({ ...b, type: 'flight', icon: Plane, color: 'text-blue-600 bg-blue-50' })),
                  ...jetBookings.map((b) => ({ ...b, type: 'jet', icon: Helicopter, color: 'text-purple-600 bg-purple-50' })),
                  ...pickups.map((p) => ({ ...p, type: 'pickup', icon: Car, color: 'text-emerald-600 bg-emerald-50' })),
                ]
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                  .slice(0, 8)
                  .map((item) => (
                    <div key={`${item.type}-${item.id}`} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                      <div className={`w-8 h-8 rounded ${item.color} flex items-center justify-center`}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{item.booking_reference}</div>
                        <div className="text-xs text-gray-500">{item.type} • {item.created_at.slice(0, 10)}</div>
                      </div>
                      <span className="text-xs font-medium">{item.total_price ? `$${item.total_price}` : ''}</span>
                    </div>
                  ))}
                {bookings.length === 0 && jetBookings.length === 0 && pickups.length === 0 && (
                  <div className="text-center py-8 text-gray-500 text-sm">No recent activity.</div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Account</h3>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                  {user?.name?.charAt(0)}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{user?.name}</div>
                  <div className="text-xs text-gray-500">{user?.email}</div>
                  <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
                </div>
              </div>
              <Link to="/bookings" className="block text-center py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition mb-2">View all bookings</Link>
              <Link to="/pickups" className="block text-center py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition">View pickups</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: any; color: string }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-6 ${color}`}>
      <div className="flex justify-between items-start mb-2">
        <Icon className="w-5 h-5" />
        <span className="text-sm font-medium opacity-70">{title}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
