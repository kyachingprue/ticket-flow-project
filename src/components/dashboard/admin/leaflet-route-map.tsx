"use client";

import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMap
} from "react-leaflet";
import {
  type AdminMapRoute,
  type MapCoordinates
} from "@/lib/bangladesh-map";

const bangladeshCenter: MapCoordinates = [23.8, 90.35];

function MapView({ routes, selectedRoute }: { routes: AdminMapRoute[]; selectedRoute: string | null }) {
  const map = useMap();

  useEffect(() => {
    const focusRoute = routes.find((route) => route.key === selectedRoute);
    if (focusRoute) {
      map.fitBounds(
        [focusRoute.originCoordinates, focusRoute.destinationCoordinates],
        { padding: [48, 48], maxZoom: 8, animate: true }
      );
      return;
    }

    const coordinates = routes.flatMap((route) => [
      route.originCoordinates,
      route.destinationCoordinates
    ]);
    if (coordinates.length > 0) {
      map.fitBounds(coordinates, { padding: [36, 36], maxZoom: 8, animate: true });
    } else {
      map.setView(bangladeshCenter, 7);
    }
  }, [map, routes, selectedRoute]);

  return null;
}

function routeColor(route: AdminMapRoute) {
  if (route.activeCount > 0) return "#2563eb";
  if (route.trips.some((trip) => trip.status === "CANCELLED")) return "#dc2626";
  return "#64748b";
}

export function LeafletRouteMap({
  routes,
  selectedRoute,
  onSelectRoute
}: {
  routes: AdminMapRoute[];
  selectedRoute: string | null;
  onSelectRoute: (routeKey: string) => void;
}) {
  const locations = useMemo(() => {
    const points = new Map<string, { name: string; coordinates: MapCoordinates; trips: number }>();
    for (const route of routes) {
      const originKey = route.origin.toLocaleLowerCase("en");
      const destinationKey = route.destination.toLocaleLowerCase("en");
      const origin = points.get(originKey) ?? { name: route.origin, coordinates: route.originCoordinates, trips: 0 };
      origin.trips += route.trips.length;
      points.set(originKey, origin);
      const destination = points.get(destinationKey) ?? { name: route.destination, coordinates: route.destinationCoordinates, trips: 0 };
      destination.trips += route.trips.length;
      points.set(destinationKey, destination);
    }
    return Array.from(points.values());
  }, [routes]);

  return (
    <MapContainer
      center={bangladeshCenter}
      zoom={7}
      minZoom={5}
      maxZoom={17}
      scrollWheelZoom={false}
      maxBounds={[[19.2, 87], [27.5, 93.5]]}
      maxBoundsViscosity={0.75}
      className="h-full w-full bg-[#e8f1f5]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <MapView routes={routes} selectedRoute={selectedRoute} />
      {routes.map((route) => (
        <Polyline
          key={route.key}
          positions={[route.originCoordinates, route.destinationCoordinates]}
          pathOptions={{
            color: routeColor(route),
            weight: selectedRoute === route.key ? 6 : 3,
            opacity: selectedRoute === route.key ? 1 : 0.62,
            lineCap: "round"
          }}
          eventHandlers={{ click: () => onSelectRoute(route.key) }}
        >
          <Popup>
            <div className="min-w-44">
              <p className="font-bold">{route.origin} to {route.destination}</p>
              <p className="mt-1 text-sm">{route.trips.length} trip{route.trips.length === 1 ? "" : "s"} · {route.activeCount} active</p>
              <p className="mt-1 text-xs text-gray-600">
                {Array.from(new Set(route.trips.map((trip) => trip.operator.companyName))).join(", ")}
              </p>
            </div>
          </Popup>
        </Polyline>
      ))}
      {locations.map((location) => (
        <CircleMarker
          key={location.name}
          center={location.coordinates}
          radius={7}
          pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#0f766e", fillOpacity: 1 }}
        >
          <Popup>
            <p className="font-bold">{location.name}</p>
            <p className="mt-1 text-sm">{location.trips} trip connections</p>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
