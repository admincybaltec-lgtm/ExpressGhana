import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api, { type LiveAircraft } from '../api/api';
import { Clock, MapPin, Plane, RefreshCw, Radio, Signal } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/layout/PageHeader';
import { PageImageBanner } from '../components/layout/PageImageBanner';
import { FlightOffersSearch } from '../components/FlightOffersSearch';
import { isLiveFlightRegionId, liveFlightRegions, type LiveFlightRegionId } from '../lib/liveFlightRegions';

type LiveAircraftResponse = {
  aircraft: LiveAircraft[];
  region: string;
  checkedAt: string;
  source: string;
};

export function FlightSearch() {
  const [regionId, setRegionId] = useState<LiveFlightRegionId>(() => {
    const queryRegion = new URLSearchParams(window.location.search).get('region') ?? '';
    return isLiveFlightRegionId(queryRegion) ? queryRegion : 'accra';
  });
  const [aircraft, setAircraft] = useState<LiveAircraft[]>([]);
  const [regionLabel, setRegionLabel] = useState('');
  const [checkedAt, setCheckedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentRegion = liveFlightRegions.find((region) => region.id === regionId) ?? liveFlightRegions[0];

  const loadAircraft = useCallback(async (selectedRegion: LiveFlightRegionId, signal?: AbortSignal) => {
    try {
      const { data } = await api.get<LiveAircraftResponse>('/flights/live', {
        params: { region: selectedRegion },
        signal,
      });
      if (!Array.isArray(data.aircraft) || typeof data.checkedAt !== 'string') {
        throw new Error('Unexpected live aircraft response');
      }
      setAircraft(data.aircraft);
      setRegionLabel(data.region);
      setCheckedAt(data.checkedAt);
    } catch (requestError: unknown) {
      if (!signal?.aborted) {
        console.error('Failed to load live aircraft:', requestError);
        setAircraft([]);
        const providerError = axios.isAxiosError<{ error?: string }>(requestError)
          ? requestError.response?.data?.error
          : undefined;
        setError(providerError || 'Live flight data could not be loaded. Check your connection and try again.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadAircraft(regionId, controller.signal);
    return () => controller.abort();
  }, [loadAircraft, regionId]);

  const handleRegionChange = (value: string) => {
    if (isLiveFlightRegionId(value)) {
      setLoading(true);
      setError('');
      setRegionId(value);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setError('');
    void loadAircraft(regionId);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <PageHeader
        title="Flights"
        subtitle="Search scheduled airline offers or track aircraft currently transmitting near selected airports in Ghana."
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Live Flights', href: '/flights' }]}
      />

      <PageImageBanner
        src="/images/airport-aircraft.jpg"
        alt="Aircraft at an airport"
        caption="See current aircraft signals near selected airports in Ghana."
      />

      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl">
        <FlightOffersSearch />

        <Card className="mb-8 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full max-w-sm space-y-2">
              <label className="label" htmlFor="flight-region">Tracking area</label>
              <select
                id="flight-region"
                className="input"
                value={regionId}
                onChange={(event) => handleRegionChange(event.target.value)}
              >
                {liveFlightRegions.map((region) => (
                  <option key={region.id} value={region.id}>{region.label}</option>
                ))}
              </select>
            </div>
            <Button type="button" variant="secondary" disabled={loading} onClick={handleRefresh}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh live data
            </Button>
          </div>
        </Card>

        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-800">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              Live aircraft near {regionLabel || currentRegion.label}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
              {loading ? 'Checking nearby aircraft…' : error ? 'Live data unavailable' : `${aircraft.length} aircraft detected`}
            </h2>
          </div>
          <p className="text-xs text-gray-500">
            {checkedAt ? `Checked ${new Date(checkedAt).toLocaleString()}` : 'Waiting for first live check'}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <p>{error}</p>
            <Button type="button" variant="secondary" disabled={loading} onClick={handleRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" /> Try again
            </Button>
          </div>
        )}

        {loading ? (
          <div role="status" className="flex items-center justify-center rounded-3xl border border-gray-200 bg-white py-20">
            <RefreshCw className="h-7 w-7 animate-spin text-brand-700" />
            <span className="sr-only">Loading live aircraft</span>
          </div>
        ) : aircraft.length === 0 && !error ? (
          <div className="rounded-3xl border border-gray-200 bg-white px-6 py-16 text-center sm:px-10">
            <Radio className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-4 text-xl font-bold text-gray-900">No aircraft signal in this area right now</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
              This means the data feed did not report an aircraft within approximately 100 nautical miles of {regionLabel || currentRegion.label}. Coverage and aircraft broadcasts vary; it does not confirm that no flights are operating.
            </p>
            <Button type="button" variant="secondary" className="mt-6" onClick={() => void loadAircraft(regionId)}>
              <RefreshCw className="mr-2 h-4 w-4" /> Check again
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {aircraft.map((item, index) => {
              const identity = item.registration || item.flight || `Aircraft ${index + 1}`;
              return (
                <Card key={`${identity}-${item.lat}-${item.lon}`} className="p-0">
                  <div className="relative h-40 overflow-hidden bg-slate-950">
                    <img
                      src="/images/flight-wing.jpg"
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-65"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 to-transparent" />
                    <div className="absolute inset-x-5 bottom-4 flex items-end justify-between text-white">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-white/70">Live aircraft</p>
                        <h3 className="mt-1 text-xl font-bold">{identity}</h3>
                      </div>
                      <Plane className="h-6 w-6" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        {item.altitude === 'ground' ? 'On ground' : item.altitude === null ? 'Signal received' : 'Airborne'}
                      </span>
                      {item.type && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">{item.type}</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Altitude</p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {typeof item.altitude === 'number' ? `${item.altitude.toLocaleString()} ft` : item.altitude === 'ground' ? 'Ground' : 'Unavailable'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-xs text-gray-500">Ground speed</p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {item.speed === null ? 'Unavailable' : `${Math.round(item.speed)} kt`}
                        </p>
                      </div>
                    </div>
                    {(item.origin || item.destination) && (
                      <p className="flex items-center gap-2 text-sm text-gray-700">
                        <MapPin className="h-4 w-4 shrink-0 text-brand-700" />
                        {item.origin || 'Unknown'} <span aria-hidden="true">→</span> {item.destination || 'Unknown'}
                      </p>
                    )}
                    <p className="flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                      <Signal className="h-4 w-4 shrink-0" />
                      {item.seen === null ? 'Signal time unavailable' : `Signal received ${item.seen < 1 ? 'just now' : `${Math.round(item.seen)} seconds ago`}`}
                      {item.lat !== null && item.lon !== null && (
                        <span className="ml-auto">{item.lat.toFixed(2)}, {item.lon.toFixed(2)}</span>
                      )}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-blue-950">
          <p className="font-semibold">Live position data, not airline schedules or ticket availability</p>
          <p className="mt-1">
            Aircraft broadcasts can be delayed, incomplete, or unavailable in some areas. For scheduled departures, fares, or booking, check directly with the airline.
          </p>
          <p className="mt-2 flex items-center gap-1 text-xs text-blue-900">
            <Clock className="h-3.5 w-3.5" />
            Data: <a className="font-semibold underline" href="https://adsb.lol/" target="_blank" rel="noreferrer">ADSB.lol</a>
            {' '}under the <a className="font-semibold underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">Open Database License (ODbL)</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
