import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { User, Plane, Helicopter, Briefcase } from 'lucide-react';

type Tab = 'stats' | 'users' | 'flights' | 'bookings' | 'jets' | 'pickups';

export function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>({});
  const [activeTab, setActiveTab] = useState<Tab>('stats');
  const [users, setUsers] = useState<any[]>([]);
  const [flights, setFlights] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [jetBookings, setJetBookings] = useState<any[]>([]);
  const [pickups, setPickups] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') void loadStats();
  }, [user?.role]);

  async function loadStats() {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data);
      setError('');
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      setError('Unable to load admin dashboard data. Please try again.');
    }
  }

  const loadList = async (endpoint: string, setter: (data: any[]) => void, key: string) => {
    try {
      const res = await api.get(endpoint);
      const data = res.data[key] || res.data;
      setter(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      console.error(`Failed to load admin data from ${endpoint}:`, err);
      setError('Unable to load the selected admin data. Please try again.');
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'stats', label: 'Overview' },
    { key: 'users', label: 'Users' },
    { key: 'flights', label: 'Flights' },
    { key: 'bookings', label: 'Flight Bookings' },
    { key: 'jets', label: 'Jet Bookings' },
    { key: 'pickups', label: 'Pickups' },
  ];

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900">Access denied</h2>
          <p className="text-gray-600">Admin access required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600">Manage flights, jets, bookings and users</p>
          </div>
          {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}
          <Link to="/" className="text-sm text-gray-600 hover:underline">← Back to site</Link>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <StatCard title="Users" value={stats.users || 0} icon={User} color="bg-blue-100 text-blue-600" />
          <StatCard title="Flights" value={stats.flights || 0} icon={Plane} color="bg-indigo-100 text-indigo-600" />
          <StatCard title="Private Jets" value={stats.jets || 0} icon={Helicopter} color="bg-purple-100 text-purple-600" />
          <StatCard title="All Bookings" value={stats.bookings || 0} icon={Briefcase} color="bg-emerald-100 text-emerald-600" />
        </div>

        <div className="flex gap-2 mb-6 border-b border-gray-200 pb-2 overflow-x-auto">
          {tabs.map((tab) => {
            const load = () => {
              setActiveTab(tab.key);
              if (tab.key === 'users') loadList('/admin/users', setUsers, 'users');
              if (tab.key === 'flights') loadList('/admin/flights', setFlights, 'flights');
              if (tab.key === 'bookings') loadList('/admin/bookings', setBookings, 'bookings');
              if (tab.key === 'jets') loadList('/admin/jet-bookings', setJetBookings, 'bookings');
              if (tab.key === 'pickups') loadList('/admin/pickups', setPickups, 'pickups');
            };
            return (
              <button
                key={tab.key}
                onClick={load}
                className={`px-3 py-2 text-sm font-medium border-b-2 ${activeTab === tab.key ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'stats' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-4">System overview</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Registered users</span>
                  <span className="font-medium">{stats.users}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Active flights</span>
                  <span className="font-medium">{stats.flights}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Private jets</span>
                  <span className="font-medium">{stats.jets}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-100">
                  <span className="text-gray-500 text-sm">Flight bookings</span>
                  <span className="font-medium">{stats.bookings}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Jet charters</span>
                  <span className="font-medium">{stats.jetBookings}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Airport pickups</span>
                  <span className="font-medium">{stats.pickups}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <AdminTable title="Users" columns={['ID', 'Name', 'Email', 'Role', 'Joined']} rows={users.map((u: any) => [u.id, u.name, u.email, u.role, u.created_at.slice(0, 10)])} />
        )}
        {activeTab === 'flights' && (
          <AdminTable title="Flights" columns={['#', 'Flight', 'Airline', 'Route', 'Date', 'Price', 'Seats']} rows={flights.map((f: any) => [f.id, f.flight_number, f.airline, `${f.origin} → ${f.destination}`, f.departure_date, `$${f.price}`, `${f.available_seats}/${f.total_seats}`])} />
        )}
        {activeTab === 'bookings' && (
          <AdminTable title="Flight Bookings" columns={['Ref', 'User', 'Flight', 'Route', 'Status', 'Price']} rows={bookings.map((b: any) => [b.booking_reference, b.user_name, b.flight_number, `${b.origin} → ${b.destination}`, b.status, `$${b.total_price}`])} />
        )}
        {activeTab === 'jets' && (
          <AdminTable title="Jet Charter Requests" columns={['Ref', 'User', 'Jet', 'Route', 'Date', 'Passengers', 'Cabin Preference', 'Status', 'Estimate']} rows={jetBookings.map((b: any) => [b.booking_reference, b.user_name, `${b.model} (${b.registration})`, `${b.pickup_location} → ${b.dropoff_location}`, b.departure_date, b.passenger_count, b.cabin_preference || 'economy', b.status, `${b.total_price} ${b.currency}`])} />
        )}
        {activeTab === 'pickups' && (
          <AdminTable title="Pickups" columns={['Ref', 'User', 'Route', 'Date', 'Vehicle', 'Price', 'Status']} rows={pickups.map((p: any) => [p.booking_reference, p.user_name, `${p.pickup_location} → ${p.dropoff_location}`, p.pickup_date, p.vehicle_type, `$${p.total_price}`, p.status])} />
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: { title: string; value: number; icon: any; color: string }) {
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

function AdminTable({ title, columns, rows }: { title: string; columns: string[]; rows: any[][] }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 font-medium text-gray-600 uppercase">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-gray-50">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 text-gray-600">{cell}</td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">No records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
