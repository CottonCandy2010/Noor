import { useEffect, useState } from 'react';

// Kaabah coordinates
const KAABAH_LAT = 21.4225;
const KAABAH_LNG = 39.8262;

function calculateQibla(userLat, userLng) {
  const lat1 = userLat * Math.PI / 180;
  const lat2 = KAABAH_LAT * Math.PI / 180;
  const dLng = (KAABAH_LNG - userLng) * Math.PI / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  let bearing = Math.atan2(y, x) * 180 / Math.PI;
  bearing = (bearing + 360) % 360;
  return bearing;
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function getBearingLabel(bearing) {
  const dirs = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  return dirs[Math.round(bearing / 45) % 8];
}

export default function Qibla({ onBack }) {
  const [loc, setLoc] = useState(null); // { lat, lng, name }
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    let cancelled = false;
    function useGlasgow() {
      if (cancelled) return;
      setLoc({ lat: 55.8642, lng: -4.2518, name: 'Glasgow, Scotland' });
    }
    if (!navigator.geolocation) { useGlasgow(); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (cancelled) return;
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
          .then((r) => r.json())
          .then((data) => {
            if (cancelled) return;
            const name = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Your location';
            setLoc({ lat, lng, name });
          })
          .catch(() => { if (!cancelled) setLoc({ lat, lng, name: 'Your location' }); });
      },
      () => useGlasgow(),
      { timeout: 8000, maximumAge: 300000 }
    );

    // Live compass (device orientation) to rotate the arrow toward Qibla.
    function onOrientation(e) {
      if (e.webkitCompassHeading != null) setHeading(e.webkitCompassHeading);
      else if (e.alpha != null) setHeading(360 - e.alpha);
    }
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', onOrientation);
    }
    return () => {
      cancelled = true;
      if (window.DeviceOrientationEvent) window.removeEventListener('deviceorientation', onOrientation);
    };
  }, []);

  const bearing = loc ? calculateQibla(loc.lat, loc.lng) : null;
  const distance = loc ? calculateDistance(loc.lat, loc.lng, KAABAH_LAT, KAABAH_LNG) : null;
  const direction = bearing != null ? getBearingLabel(bearing) : '';
  // Arrow rotates so it points toward the Qibla relative to the device heading.
  const arrowRotate = bearing != null ? ((bearing - heading + 360) % 360) : 0;

  return (
    <div>
      <div className="subhead">
        <button className="back" onClick={onBack}>‹</button>
        <h2>🧭 Qibla Direction</h2>
      </div>

      <div className="q-area" style={{ textAlign: 'center' }}>
        <div className="muted" style={{ fontSize: 14, fontWeight: 800, marginBottom: 16 }}>📍 {loc?.name || 'Locating…'}</div>

        {/* Compass */}
        <div className="qibla-compass">
          <div className="qibla-rose">
            <span className="qc-n">N</span>
            <span className="qc-e">E</span>
            <span className="qc-s">S</span>
            <span className="qc-w">W</span>
            <div className="qibla-arrow-wrap">
              <div className="qibla-arrow" style={{ transform: `rotate(${arrowRotate}deg)` }}>🕌</div>
            </div>
          </div>
        </div>

        {bearing != null && (
          <>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontWeight: 800, fontSize: 28, marginTop: 20 }}>
              <span id="qibla-bearing">{bearing.toFixed(1)}°</span>
              <span className="muted" style={{ fontSize: 16 }}> · {direction}</span>
            </div>
            <div className="muted" style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
              From {loc?.name} the Qibla faces {direction} toward Makkah al-Mukarramah 🕌
            </div>
            <div className="muted" style={{ fontSize: 13, fontWeight: 800, marginTop: 8 }}>
              Distance to Makkah: <span id="qibla-distance">{distance.toLocaleString()} km</span>
            </div>

            <div style={{ borderTop: '1px dashed var(--sand-line)', marginTop: 18, paddingTop: 14 }}>
              <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>
                🧭 For best accuracy, hold your phone flat and rotate slowly until the arrow points up.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
