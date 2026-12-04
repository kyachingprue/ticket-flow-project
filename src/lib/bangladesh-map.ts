export type MapCoordinates = [number, number];

export type AdminMapTrip = {
  id: string;
  busName: string;
  busType: string;
  departureAt: string;
  status: string;
  route: { origin: string; destination: string };
  operator: { companyName: string };
};

export type AdminMapRoute = {
  key: string;
  origin: string;
  destination: string;
  originCoordinates: MapCoordinates;
  destinationCoordinates: MapCoordinates;
  trips: AdminMapTrip[];
  activeCount: number;
  nextDeparture: string | null;
};

const placeCoordinates: Record<string, MapCoordinates> = {
  barishal: [22.701, 90.3535],
  chattogram: [22.3569, 91.7832],
  chittagong: [22.3569, 91.7832],
  "cox's bazar": [21.4272, 92.0058],
  dhaka: [23.8103, 90.4125],
  khulna: [22.8456, 89.5403],
  mymensingh: [24.7471, 90.4203],
  rajshahi: [24.3745, 88.6042],
  rangpur: [25.7439, 89.2752],
  sylhet: [24.8949, 91.8687]
};

export function getBangladeshPlaceCoordinates(place: string): MapCoordinates | null {
  const key = place.trim().toLocaleLowerCase("en").replace(/[’‘]/g, "'");
  return placeCoordinates[key] ?? null;
}
