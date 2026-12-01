import { useState, type FormEvent } from 'react';
import axios from 'axios';
import api from '../api/api';
import { ArrowRight, Clock3, Plane, Search } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

type FlightOfferSegment = {
  airline: string;
  flightNumber: string | null;
  origin: string;
  destination: string;
  departingAt: string;
  arrivingAt: string;
  cabinClass: string | null;
};

type FlightOffer = {
  id: string;
  totalAmount: string;
  totalCurrency: string;
  expiresAt: string | null;
  slices: { duration: string | null; segments: FlightOfferSegment[] }[];
};

type FlightOffersResponse = {
  offers: FlightOffer[];
  checkedAt: string;
  source: string;
};

const cabinLabels: Record<string, string> = {
  economy: 'Economy',
  business: 'Business',
  first: 'First Class',
};
const earliestDepartureDate = new Date().toISOString().slice(0, 10);

function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function FlightOffersSearch() {
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    passengers: '1',
    cabinClass: 'economy',
  });
  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [checkedAt, setCheckedAt] = useState('');
  const [source, setSource] = useState('Duffel');
  const [lastSearch, setLastSearch] = useState<{
    origin: string;
    destination: string;
    departureDate: string;
    passengers: number;
    cabinClass: string;
  } | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSearched(true);
    setOffers([]);
    setCheckedAt('');
    const searchCriteria = { ...form, passengers: Number(form.passengers) };
    setLastSearch(searchCriteria);

    try {
      const { data } = await api.post<FlightOffersResponse>('/flights/search', {
        ...searchCriteria,
      });
      if (!Array.isArray(data.offers) || typeof data.checkedAt !== 'string') {
        throw new Error('Unexpected flight offers response');
      }
      setOffers(data.offers);
      setCheckedAt(data.checkedAt);
      setSource(data.source || 'Duffel');
    } catch (requestError: unknown) {
      console.error('Failed to search flight offers:', requestError);
      setOffers([]);
      setCheckedAt('');
      const providerError = axios.isAxiosError<{ error?: string }>(requestError)
        ? requestError.response?.data?.error
        : undefined;
      setError(providerError || 'Flight offers could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="flight-offers-title" className="mb-10">
      <div className="mb-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Airline schedules & fares</p>
        <h2 id="flight-offers-title" className="mt-1 text-2xl font-bold text-gray-900">Find available flight offers</h2>
        <p className="mt-1 text-sm text-gray-600">
          Search provider-returned offers by route, date, passengers, and cabin. Final price and availability are confirmed by the airline at booking.
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <form onSubmit={search} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
          <div className="space-y-2">
            <label className="label" htmlFor="offer-origin">From (IATA code)</label>
            <input
              id="offer-origin"
              className="input uppercase"
              placeholder="ACC"
              autoComplete="off"
              maxLength={3}
              pattern="[A-Za-z]{3}"
              required
              value={form.origin}
              onChange={(event) => setForm({ ...form, origin: event.target.value.toUpperCase() })}
            />
          </div>
          <div className="space-y-2">
            <label className="label" htmlFor="offer-destination">To (IATA code)</label>
            <input
              id="offer-destination"
              className="input uppercase"
              placeholder="LHR"
              autoComplete="off"
              maxLength={3}
              pattern="[A-Za-z]{3}"
              required
              value={form.destination}
              onChange={(event) => setForm({ ...form, destination: event.target.value.toUpperCase() })}
            />
          </div>
          <div className="space-y-2">
            <label className="label" htmlFor="offer-date">Departure date</label>
            <input
              id="offer-date"
              type="date"
              className="input"
              min={earliestDepartureDate}
              required
              value={form.departureDate}
              onChange={(event) => setForm({ ...form, departureDate: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="label" htmlFor="offer-passengers">Passengers</label>
            <input
              id="offer-passengers"
              type="number"
              className="input"
              min="1"
              max="9"
              required
              value={form.passengers}
              onChange={(event) => setForm({ ...form, passengers: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="label" htmlFor="offer-cabin">Cabin class</label>
            <select
              id="offer-cabin"
              className="input"
              value={form.cabinClass}
              onChange={(event) => setForm({ ...form, cabinClass: event.target.value })}
            >
              <option value="economy">Economy</option>
              <option value="business">Business</option>
              <option value="first">First Class</option>
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            <Search className="mr-2 h-4 w-4" />
            {loading ? 'Searching…' : 'Search flights'}
          </Button>
        </form>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading && (
          <div role="status" className="mt-6 flex items-center gap-3 text-sm text-gray-600">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
            Searching airline offers…
          </div>
        )}

        {!loading && searched && !error && offers.length === 0 && (
          <p className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
            No offers were returned for this search. Try another date or route.
          </p>
        )}

        {!loading && offers.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
              <span>
                {offers.length} offers for {lastSearch?.origin} → {lastSearch?.destination}
                {' · '}{cabinLabels[lastSearch?.cabinClass || 'economy']}
                {' · '}{lastSearch?.departureDate}
                {' · '}{lastSearch?.passengers} passenger(s)
              </span>
              <span>Checked {formatTime(checkedAt)} · {source}</span>
            </div>
            {offers.map((offer) => (
              <article key={offer.id} className="rounded-2xl border border-gray-200 p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    {offer.slices.map((slice, sliceIndex) => (
                      <div key={`${offer.id}-slice-${sliceIndex}`} className="space-y-3">
                        {slice.segments.map((segment, segmentIndex) => (
                          <div key={`${offer.id}-${sliceIndex}-${segmentIndex}`} className="flex gap-3">
                            <Plane className="mt-1 h-4 w-4 shrink-0 text-brand-700" />
                            <div>
                              <p className="font-semibold text-gray-900">
                                {segment.airline}{segment.flightNumber ? ` · ${segment.flightNumber}` : ''}
                              </p>
                              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                                <span>{segment.origin} <span className="sr-only">to</span></span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{segment.destination}</span>
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {formatTime(segment.departingAt)} – {formatTime(segment.arrivingAt)}
                                {segment.cabinClass ? ` · ${cabinLabels[segment.cabinClass] || segment.cabinClass}` : ''}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="sm:text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {new Intl.NumberFormat(undefined, {
                        style: 'currency',
                        currency: offer.totalCurrency,
                      }).format(Number(offer.totalAmount))}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">Total for {form.passengers} passenger(s)</p>
                  </div>
                </div>
                <p className="mt-4 flex items-start gap-2 border-t border-gray-100 pt-3 text-xs leading-5 text-gray-500">
                  <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Price and availability can change; confirm with the provider before booking.
                  {offer.expiresAt && ` Offer expiry: ${formatTime(offer.expiresAt)}.`}
                </p>
              </article>
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}
