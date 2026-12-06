
"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

// markers: [{ lat, lng, title, text, href }]
// picked: { lat, lng }
// me: { lat, lng }

export default function MapView({
  markers = [],
  picked,
  me,
  onPick,
  center = [23.8103, 90.4125],
  zoom = 12,
  height = 360,
}) {
  const el = useRef(null);
  const state = useRef(null);
  const latest = useRef({});

  // FIX: Update the ref inside an effect, not during render.
  useEffect(() => {
    latest.current = { markers, picked, me, onPick };
  }, [markers, picked, me, onPick]);

  function draw() {
    const s = state.current;
    if (!s) return;

    const { L, map, layer } = s;
    const { markers, picked, me } = latest.current;

    layer.clearLayers();
    const bounds = [];

    markers.forEach((p) => {
      L.circleMarker([p.lat, p.lng], {
        radius: 10,
        color: "#1e3a8a",
        fillColor: "#3b82f6",
        fillOpacity: 0.9,
      })
        .addTo(layer)
        .bindPopup(
          `<strong>${esc(p.title)}</strong><br>${esc(p.text || "")}${
            p.href ? `<br><a href="${esc(p.href)}">Open</a>` : ""
          }`
        );

      bounds.push([p.lat, p.lng]);
    });

    if (me) {
      L.circleMarker([me.lat, me.lng], {
        radius: 8,
        color: "#166534",
        fillColor: "#22c55e",
        fillOpacity: 1,
      }).addTo(layer);

      bounds.push([me.lat, me.lng]);
    }

    if (picked) {
      L.circleMarker([picked.lat, picked.lng], {
        radius: 9,
        color: "#7f1d1d",
        fillColor: "#ef4444",
        fillOpacity: 1,
      }).addTo(layer);

      map.panTo([picked.lat, picked.lng]);
    } else if (bounds.length) {
      map.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 16,
      });
    }
  }

  useEffect(() => {
    let dead = false;

    (async () => {
      const L = (await import("leaflet")).default;

      if (dead || state.current) return;

      const map = L.map(el.current).setView(
        picked ? [picked.lat, picked.lng] : center,
        picked ? 15 : zoom
      );

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const layer = L.layerGroup().addTo(map);

      map.on("click", (e) =>
        latest.current.onPick?.(e.latlng.lat, e.latlng.lng)
      );

      state.current = { L, map, layer };
      draw();
    })();

    return () => {
      dead = true;
      state.current?.map.remove();
      state.current = null;
    };
  }, []);

  useEffect(draw, [markers, picked, me]);

  return (
    <div
      ref={el}
      style={{ height }}
      className="rounded-lg border border-gray-400"
      role="region"
      aria-label="Map"
    />
  );
}
