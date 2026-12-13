import axios, { AxiosError } from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  avatar?: string;
};

export type Flight = {
  id: number;
  flight_number: string;
  airline: string;
  origin: string;
  destination: string;
  departure_date: string;
  departure_time: string;
  arrival_time: string;
  price: number | null;
  currency: string;
  total_seats: number | null;
  available_seats: number | null;
  aircraft_type?: string;
  status: string;
  source?: string;
  booking_url?: string;
  stops?: number;
  duration?: string;
};

export type LiveAircraft = {
  flight: string | null;
  registration: string | null;
  type: string | null;
  altitude: number | 'ground' | null;
  speed: number | null;
  lat: number | null;
  lon: number | null;
  seen: number | null;
  origin: string | null;
  destination: string | null;
};

export type Booking = {
  id: number;
  user_id: number;
  flight_id: number;
  passenger_name: string;
  passenger_email: string;
  seat_number?: string;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
  flight_number?: string;
  airline?: string;
  origin?: string;
  destination?: string;
  departure_date?: string;
  departure_time?: string;
  arrival_time?: string;
};

export type Jet = {
  id: number;
  registration: string;
  model: string;
  manufacturer: string;
  capacity: number;
  range_km: number;
  speed_kmh: number;
  price_per_hour: number;
  currency: string;
  location: string;
  amenities?: string;
  images?: string;
  status: string;
};

export type JetBooking = {
  id: number;
  user_id: number;
  jet_id: number;
  pickup_location: string;
  dropoff_location: string;
  departure_date: string;
  departure_time: string;
  return_date?: string;
  return_time?: string;
  passenger_count: number;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
  model?: string;
  manufacturer?: string;
  registration?: string;
};

export type Pickup = {
  id: number;
  user_id: number;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  vehicle_type: string;
  passenger_count: number;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
};

export type Freight = {
  id: number;
  user_id: number;
  service_type: string;
  cargo_type: string;
  description?: string;
  weight_kg?: number;
  dimensions?: string;
  origin: string;
  destination: string;
  pickup_date: string;
  delivery_date?: string;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
};

export type Helicopter = {
  id: number;
  registration: string;
  model: string;
  manufacturer: string;
  capacity: number;
  range_km: number;
  speed_kmh: number;
  price_per_hour: number;
  currency: string;
  location: string;
  amenities?: string;
  images?: string;
  status: string;
};

export type HelicopterBooking = {
  id: number;
  user_id: number;
  helicopter_id: number;
  pickup_location: string;
  dropoff_location: string;
  departure_date: string;
  departure_time: string;
  return_date?: string;
  return_time?: string;
  passenger_count: number;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
  model?: string;
  manufacturer?: string;
  registration?: string;
};

export type Vehicle = {
  id: number;
  vehicle_type: string;
  registration: string;
  model: string;
  manufacturer: string;
  capacity: number;
  price_per_day: number;
  currency: string;
  location: string;
  features?: string;
  images?: string;
  status: string;
};

export type VehicleBooking = {
  id: number;
  user_id: number;
  vehicle_id: number;
  vehicle_type: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  return_date?: string;
  return_time?: string;
  passenger_count: number;
  status: string;
  total_price: number;
  currency: string;
  booking_reference: string;
  created_at: string;
  model?: string;
  manufacturer?: string;
  registration?: string;
};

export type Product = {
  id: number;
  name: string;
  description?: string;
  category: string;
  price: number;
  currency: string;
  unit: string;
  stock_quantity: number;
  min_order_quantity: number;
  images?: string;
  specifications?: string;
  status: string;
  supplier_name?: string;
  supplier_type?: string;
  country?: string;
  city?: string;
  verified?: number;
  lead_time_days?: number;
  created_at: string;
  updated_at: string;
};

export type Supplier = {
  id: number;
  name: string;
  type: string;
  country: string;
  city?: string;
  categories?: string;
  description?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  verified?: number;
  min_order?: string;
  lead_time_days?: number;
  images?: string;
  status: string;
  created_at: string;
};

export type CountryCount = {
  code: string;
  products: number;
  suppliers: number;
  factories: number;
};

export type TradeInquiryType = 'rfq' | 'factory_meeting' | 'logistics_quote';

export type TradeInquiry = {
  id: number;
  type: TradeInquiryType;
  reference: string;
  contact_name: string;
  email: string;
  product_name?: string;
  destination_country?: string;
  status: string;
  created_at: string;
};

export type ProductCategory = {
  value: string;
  label: string;
  count: number;
};

export type Stats = {
  users: number;
  flights: number;
  bookings: number;
  jets: number;
  jetBookings: number;
  pickups: number;
};
