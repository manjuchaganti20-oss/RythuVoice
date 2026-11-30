import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Info,
  Layers,
  MapPin,
  RotateCcw,
  Satellite,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function computePolygonAcres(points) {
  if (!Array.isArray(points) || points.length < 3) return { acres: 0, hectares: 0 };
  const earthRadius = 6378137;
  const toRad = (deg) => (deg * Math.PI) / 180;
  let areaSqMeters = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    areaSqMeters +=
      toRad(p2[1] - p1[1]) *
      (2 + Math.sin(toRad(p1[0])) + Math.sin(toRad(p2[0])));
  }
  areaSqMeters = Math.abs((areaSqMeters * earthRadius * earthRadius) / 2);
  const hectares = areaSqMeters / 10000;
  const acres = areaSqMeters / 4046.8564224;
  return {
    acres: Number(acres.toFixed(2)),
    hectares: Number(hectares.toFixed(2)),
  };
}

export function SatelliteFarmView({ language, profile, weather }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const polygonLayerRef = useRef(null);
  const markersLayerRef = useRef(null);

  const defaultLat = weather?.latitude || 16.5062;
  const defaultLon = weather?.longitude || 80.648;

  const [center, setCenter] = useState([defaultLat, defaultLon]);
  const [baseLayer, setBaseLayer] = useState('satellite');
  const [boundaryPoints, setBoundaryPoints] = useState([
    [defaultLat + 0.0009, defaultLon - 0.001],
    [defaultLat + 0.0009, defaultLon + 0.001],
    [defaultLat - 0.0008, defaultLon + 0.001],
    [defaultLat - 0.0008, defaultLon - 0.001],
  ]);
  const [gpsNotice, setGpsNotice] = useState(null);

  useEffect(() => {
    if (weather?.latitude && weather?.longitude) {
      setCenter([weather.latitude, weather.longitude]);
    }
  }, [weather?.latitude, weather?.longitude]);

  const initialCenterRef = useRef(center);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: initialCenterRef.current,
      zoom: 16,
      zoomControl: true,
    });

    const markersGroup = L.layerGroup().addTo(map);
    const polyGroup = L.layerGroup().addTo(map);

    map.on('click', (e) => {
      setBoundaryPoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
    });

    mapInstanceRef.current = map;
    markersLayerRef.current = markersGroup;
    polygonLayerRef.current = polyGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      polygonLayerRef.current = null;
    };
  }, []);

  // Update tile layer when toggled
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl =
      baseLayer === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution =
      baseLayer === 'satellite'
        ? 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics (Archived periodic imagery)'
        : '&copy; OpenStreetMap contributors';

    const layer = L.tileLayer(tileUrl, { attribution, maxZoom: 19 });
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [baseLayer]);

  // Center map smoothly on location change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView(center, 16);
  }, [center]);

  // Redraw boundary polygon and corner markers
  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    const polyGroup = polygonLayerRef.current;
    if (!markersGroup || !polyGroup) return;

    markersGroup.clearLayers();
    polyGroup.clearLayers();

    boundaryPoints.forEach((pt) => {
      L.circleMarker(pt, {
        radius: 6,
        color: '#14532D',
        fillColor: '#FACC15',
        fillOpacity: 1,
        weight: 2,
      }).addTo(markersGroup);
    });

    if (boundaryPoints.length >= 3) {
      L.polygon(boundaryPoints, {
        color: '#FACC15',
        fillColor: '#22C55E',
        fillOpacity: 0.25,
        weight: 2.5,
      }).addTo(polyGroup);
    }
  }, [boundaryPoints]);

  const areaStats = useMemo(() => computePolygonAcres(boundaryPoints), [boundaryPoints]);

  const proxyChartData = useMemo(() => {
    return (weather?.daily || []).slice(0, 7).map((d) => ({
      date: d.date.slice(5),
      rainMm: Number(d.precipitationMm || 0),
      heatC: Math.round(d.tempMax || 32),
    }));
  }, [weather]);

  const handleUseGps = () => {
    setGpsNotice(null);
    if (!navigator.geolocation) {
      setGpsNotice('GPS geolocation is not available in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCenter([lat, lon]);
        setBoundaryPoints([
          [lat + 0.0008, lon - 0.0009],
          [lat + 0.0008, lon + 0.0009],
          [lat - 0.0008, lon + 0.0009],
          [lat - 0.0008, lon - 0.0009],
        ]);
      },
      () => {
        setGpsNotice('Location permission denied — click anywhere on the map to mark farm corners.');
      }
    );
  };

  const handleLoadSamplePlot = () => {
    setBoundaryPoints([
      [defaultLat + 0.001, defaultLon - 0.0011],
      [defaultLat + 0.001, defaultLon + 0.0011],
      [defaultLat - 0.0009, defaultLon + 0.0011],
      [defaultLat - 0.0009, defaultLon - 0.0011],
    ]);
    setCenter([defaultLat, defaultLon]);
  };

  const copy =
    language === 'te'
      ? {
          title: 'శాటిలైట్ పొలం మ్యాపింగ్ & సరిహద్దు',
          subtitle: 'మీ పొలం సరిహద్దులను మ్యాప్‌పై గీయండి, విస్తీర్ణం అంచనా వేయండి మరియు వాతావరణ ఒత్తిడిని పరిశీలించండి.',
          limitNotice: 'గమనిక: ఇక్కడ చూపే శాటిలైట్ చిత్రాలు ఆర్కైవ్ చేసినవి (రియల్-టైమ్ కాదు) — మేఘాలు మరియు అప్‌డేట్ ఆలస్యం కారణంగా పాత తేదీ చిత్రాలు కనిపించవచ్చు. లైవ్ NDVI ఉపగ్రహ డేటా లేనప్పుడు వాతావరణ తేమ సూచిక మాత్రమే చూపబడుతుంది.',
          satBtn: 'శాటిలైట్ చిత్రం',
          streetBtn: 'రోడ్డు మ్యాప్',
          gpsBtn: 'నా GPS స్థానం',
          sampleBtn: 'నమూనా పొలం గీయండి',
          clearBtn: 'క్లియర్ చేయండి',
          areaLabel: 'అంచనా పొలం విస్తీర్ణం',
          clickHint: 'మీ పొలం మూలలను జోడించడానికి మ్యాప్‌పై క్లిక్ చేయండి (కనీసం 3 బిందువులు).',
          proxyTitle: '7-రోజుల వర్షం & ఉష్ణోగ్రత ఒత్తిడి అంచనా (Open-Meteo)',
        }
      : language === 'hi'
        ? {
            title: 'सैटेलाइट खेत मैपिंग और सीमा',
            subtitle: 'नक्शे पर अपने खेत की सीमा चिह्नित करें, क्षेत्रफल मापें और मौसम तनाव की स्थिति देखें।',
            limitNotice: 'सीमाएं व स्पष्टीकरण: यहाँ दिखाई गई सैटेलाइट छवियाँ ऐतिहासिक/संग्रहीत (archived) हैं, रियल-टाइम नहीं। बादल या अपडेट देरी के कारण छवि कुछ सप्ताह/महीने पुरानी हो सकती है। लाइव NDVI सेंसर न होने पर केवल मौसम नमी संकेतक दिखाया जाता है।',
            satBtn: 'सैटेलाइट व्यू',
            streetBtn: 'सड़क मानचित्र',
            gpsBtn: 'मेरा GPS स्थान',
            sampleBtn: 'सैंपल खेत लोड करें',
            clearBtn: 'साफ़ करें',
            areaLabel: 'अनुमानित खेत क्षेत्रफल',
            clickHint: 'सीमा बनाने के लिए मानचित्र पर कम से कम 3 कोने क्लिक करें।',
            proxyTitle: '7-दिन वर्षा व ताप तनाव संकेतक (Open-Meteo)',
          }
        : {
            title: 'Satellite Farm Boundary & Monitoring',
            subtitle: 'Plot farm plot corners on Esri World Imagery, measure area, and review weather moisture context.',
            limitNotice: 'Imagery Limitations: Satellite base tiles use archived Esri World Imagery (typically updated periodically — NOT real-time). Cloud cover or capture dates may lag current field stages, and the moisture chart reflects Open-Meteo rainfall/temperature stress indicators rather than live hyperspectral NDVI.',
            satBtn: 'Satellite Imagery',
            streetBtn: 'Street Map',
            gpsBtn: 'Center on GPS',
            sampleBtn: 'Load Sample Plot',
            clearBtn: 'Clear Boundary',
            areaLabel: 'Measured Boundary Area',
            clickHint: 'Tap on the map to add boundary corners (minimum 3 points to enclose a field).',
            proxyTitle: '7-Day Moisture & Heat-Stress Proxy (Open-Meteo)',
          };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] flex items-center gap-2.5">
          <Satellite className="w-7 h-7 text-[#22C55E]" />
          <span>{copy.title}</span>
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{copy.subtitle}</p>
      </div>

      {/* Explicit Satellite & Real-time Limitations Banner */}
      <div className="rounded-2xl bg-amber-50/90 border border-amber-300/80 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">{copy.limitNotice}</p>
      </div>

      {/* Toolbar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBaseLayer('satellite')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
              baseLayer === 'satellite'
                ? 'bg-[#14532D] text-white'
                : 'bg-white/80 text-[#14532D] border border-[#14532D]/20'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{copy.satBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setBaseLayer('street')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
              baseLayer === 'street'
                ? 'bg-[#14532D] text-white'
                : 'bg-white/80 text-[#14532D] border border-[#14532D]/20'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{copy.streetBtn}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseGps}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#F8FAF0] border border-[#14532D]/20 text-xs font-bold text-[#14532D] inline-flex items-center gap-1.5 hover:bg-white"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{copy.gpsBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleLoadSamplePlot}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#FACC15] text-[#14532D] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#fde047]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{copy.sampleBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setBoundaryPoints([])}
            className="min-h-[40px] px-3.5 rounded-xl border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-red-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{copy.clearBtn}</span>
          </button>
        </div>
      </div>

      {gpsNotice && (
        <p className="text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2">
          {gpsNotice}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Leaflet Map */}
        <section className="lg:col-span-8 glass-panel rounded-3xl p-3 sm:p-4 space-y-2">
          <div
            ref={mapContainerRef}
            className="w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden border border-[#14532D]/15 z-0"
          />
          <p className="text-xs text-[#1F2937]/75 flex items-center gap-1.5 px-1">
            <Info className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
            <span>{copy.clickHint}</span>
          </p>
        </section>

        {/* Boundary Stats & Moisture/Heat Chart */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <p className="text-xs font-bold text-[#14532D]/75">{copy.areaLabel}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F8FAF0] border border-[#14532D]/15 p-3">
                <p className="text-xs text-[#1F2937]/70">Acres</p>
                <p className="font-mono-num text-2xl font-bold text-[#14532D]">
                  {areaStats.acres}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8FAF0] border border-[#14532D]/15 p-3">
                <p className="text-xs text-[#1F2937]/70">Hectares</p>
                <p className="font-mono-num text-2xl font-bold text-[#14532D]">
                  {areaStats.hectares}
                </p>
              </div>
            </div>
            <div className="text-xs text-[#1F2937]/75 space-y-1 pt-2 border-t border-[#14532D]/10 font-mono-num">
              <p>Corners plotted: {boundaryPoints.length}</p>
              <p>
                Center: {center[0].toFixed(4)}, {center[1].toFixed(4)}
              </p>
              <p>
                Region: {profile.district || weather?.locationName || 'Vijayawada'}
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#14532D]">{copy.proxyTitle}</h2>
            {proxyChartData.length > 0 ? (
              <div className="h-[190px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart data={proxyChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#14532D" strokeOpacity={0.08} vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#1F2937' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#1F2937' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        borderColor: 'rgba(20, 83, 45, 0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="heatC"
                      name="Max Temp (°C)"
                      stroke="#14532D"
                      fill="#22C55E"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="rainMm"
                      name="Rain (mm)"
                      stroke="#0284C7"
                      fill="#0284C7"
                      fillOpacity={0.22}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-[#1F2937]/70">
                Fetch weather on the Weather page to populate local rainfall &amp; heat stress context.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
