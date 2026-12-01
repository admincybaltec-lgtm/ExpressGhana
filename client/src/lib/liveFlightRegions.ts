export const liveFlightRegions = [
  { id: 'accra', label: 'Accra (ACC)', latitude: 5.6052, longitude: -0.1668 },
  { id: 'kumasi', label: 'Kumasi (KMS)', latitude: 6.7146, longitude: -1.5908 },
  { id: 'tamale', label: 'Tamale (TML)', latitude: 9.5572, longitude: -0.8632 },
  { id: 'takoradi', label: 'Takoradi (TKD)', latitude: 4.8961, longitude: -1.7748 },
] as const;

export type LiveFlightRegionId = (typeof liveFlightRegions)[number]['id'];

export function isLiveFlightRegionId(value: string): value is LiveFlightRegionId {
  return liveFlightRegions.some((region) => region.id === value);
}
