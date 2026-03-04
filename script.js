/* ══════════════════════════════════════════════════════════════
   Bogotá — Arriendos & Ventas
   Cinematic Stockholm-19 Style
   MapLibre GL · Deck.gl · Chart.js
   ══════════════════════════════════════════════════════════════ */

// ────────────────────────────────────────────────────────────
// 1. DATA
// ────────────────────────────────────────────────────────────

const BARRIOS = [
  { name: 'Chicó', lat: 4.6697, lng: -74.0489, arriendo: 52, venta: 12800 },
  { name: 'Chapinero', lat: 4.6394, lng: -74.0630, arriendo: 45, venta: 10500 },
  { name: 'Usaquén', lat: 4.6966, lng: -74.0324, arriendo: 48, venta: 11200 },
  { name: 'Rosales', lat: 4.6530, lng: -74.0560, arriendo: 55, venta: 13500 },
  { name: 'Teusaquillo', lat: 4.6270, lng: -74.0825, arriendo: 32, venta: 6800 },
  { name: 'La Candelaria', lat: 4.5964, lng: -74.0722, arriendo: 22, venta: 4200 },
  { name: 'Santa Fe', lat: 4.6080, lng: -74.0680, arriendo: 18, venta: 3500 },
  { name: 'Barrios Unidos', lat: 4.6600, lng: -74.0790, arriendo: 28, venta: 5600 },
  { name: 'Suba', lat: 4.7400, lng: -74.0800, arriendo: 25, venta: 4800 },
  { name: 'Engativá', lat: 4.7050, lng: -74.1100, arriendo: 20, venta: 3900 },
  { name: 'Fontibón', lat: 4.6780, lng: -74.1440, arriendo: 22, venta: 4100 },
  { name: 'Kennedy', lat: 4.6280, lng: -74.1520, arriendo: 16, venta: 2800 },
  { name: 'Puente Aranda', lat: 4.6200, lng: -74.1150, arriendo: 19, venta: 3400 },
  { name: 'Antonio Nariño', lat: 4.5880, lng: -74.1040, arriendo: 17, venta: 3100 },
  { name: 'Rafael Uribe', lat: 4.5720, lng: -74.1100, arriendo: 14, venta: 2600 },
  { name: 'Tunjuelito', lat: 4.5760, lng: -74.1350, arriendo: 13, venta: 2400 },
  { name: 'Bosa', lat: 4.5980, lng: -74.1850, arriendo: 12, venta: 2100 },
  { name: 'Ciudad Bolívar', lat: 4.5660, lng: -74.1650, arriendo: 10, venta: 1800 },
  { name: 'San Cristóbal', lat: 4.5600, lng: -74.0890, arriendo: 12, venta: 2200 },
  { name: 'Usme', lat: 4.5100, lng: -74.1100, arriendo: 9, venta: 1500 },
];

/** Seeded PRNG for reproducible jitter. */
function seededRandom() {
  let s = 42;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** Generate ~150 points clustered around barrio centers. */
function generatePoints() {
  const rng = seededRandom();
  const pts = [];

  BARRIOS.forEach(b => {
    const n = Math.max(4, Math.round(b.arriendo / 6));
    for (let i = 0; i < n; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = rng() * 0.012 + 0.001;
      const spread = 1 - (b.arriendo / 60) * 0.5;
      pts.push({
        name: b.name,
        lat: b.lat + Math.sin(angle) * dist * spread,
        lng: b.lng + Math.cos(angle) * dist * spread,
        arriendo: Math.max(5, b.arriendo + b.arriendo * (rng() - 0.5) * 0.35),
        venta: Math.max(800, b.venta + b.venta * (rng() - 0.5) * 0.30),
        isCenter: i === 0,
      });
    }
  });

  return pts;
}

const points = generatePoints();

// ────────────────────────────────────────────────────────────
// 2. NARRATIVE STATES
// ────────────────────────────────────────────────────────────

const STATES = [
  {
    text: 'Para entender la dinámica inmobiliaria de Bogotá, analizamos los precios de <strong>arriendo</strong> y <strong class="magenta">venta</strong> por m² en 20 localidades, revelando las profundas diferencias entre el norte y el sur.',
    mode: 'intro',
    legend: null,
    view: { lng: -74.08, lat: 4.64, zoom: 11.2, pitch: 60, bearing: 0 },
    stats: null,
  },
  {
    text: 'Los conos representan el precio de <strong>arriendo</strong> por m². El norte — Rosales, Chicó, Usaquén — concentra los valores más elevados, superando los <strong>$50.000 COP/m²</strong>. Conos más altos y anchos indican precios más altos.',
    mode: 'arriendos',
    legend: { title: 'Arriendo por m²', type: 'cyan' },
    view: { lng: -74.075, lat: 4.635, zoom: 11.8, pitch: 65, bearing: -25 },
    stats: null,
  },
  {
    text: 'Las zonas con mayor valor de arriendo coinciden con aquellas que ofrecen <strong>mejor acceso a servicios</strong>, transporte y zonas comerciales. Los cinco barrios más costosos representan el 45% del valor total.',
    mode: 'arriendos-top',
    legend: { title: 'Top 5 Arriendos', type: 'cyan' },
    view: { lng: -74.052, lat: 4.66, zoom: 13.0, pitch: 70, bearing: 20 },
    stats: [
      { label: 'Rosales', pct: '$55 mil', up: true },
      { label: 'Chicó', pct: '$52 mil', up: true },
      { label: 'Usaquén', pct: '$48 mil', up: true },
      { label: 'Chapinero', pct: '$45 mil', up: true },
      { label: 'Teusaquillo', pct: '$32 mil', up: true },
    ],
  },
  {
    text: 'Al analizar los precios de <strong class="magenta">venta</strong> por m², la brecha se amplía dramáticamente. Rosales y Chicó superan los <strong class="magenta">$12 millones COP/m²</strong>, mientras que en el sur bajan de $2.5 millones.',
    mode: 'ventas',
    legend: { title: 'Venta por m²', type: 'magenta' },
    view: { lng: -74.085, lat: 4.63, zoom: 11.6, pitch: 62, bearing: -35 },
    stats: null,
  },
  {
    text: 'La comparación directa muestra que las zonas con arriendos altos también dominan en ventas, pero la <strong>proporción varía</strong>. En el norte el ratio venta/arriendo es de 245×, en el sur de 180×.',
    mode: 'comparison',
    legend: { title: 'Arriendo vs Venta', type: 'dual' },
    view: { lng: -74.08, lat: 4.635, zoom: 11.8, pitch: 65, bearing: 10 },
    stats: [
      { label: 'norte', pct: '+82%', up: true },
      { label: 'centro', pct: '+34%', up: true },
      { label: 'occidente', pct: '+12%', up: true },
      { label: 'sur', pct: '-15%', up: false },
      { label: 'sur-oriente', pct: '-28%', up: false },
    ],
  },
  {
    text: 'Ahora puedes explorar el mapa libremente. Pasa el cursor sobre los conos para ver los detalles de cada barrio. La franja inferior muestra la evolución temporal de los precios.',
    mode: 'explore',
    legend: { title: 'Arriendo vs Venta', type: 'dual' },
    view: { lng: -74.075, lat: 4.635, zoom: 12.0, pitch: 68, bearing: -15 },
    stats: [
      { label: 'Rosales', pct: '$13.5M', up: true },
      { label: 'Chicó', pct: '$12.8M', up: true },
      { label: 'Usaquén', pct: '$11.2M', up: true },
      { label: 'Bosa', pct: '$2.1M', up: false },
      { label: 'Usme', pct: '$1.5M', up: false },
      { label: 'C. Bolívar', pct: '$1.8M', up: false },
    ],
  },
];

// ────────────────────────────────────────────────────────────
// 3. APP STATE
// ────────────────────────────────────────────────────────────

let step = 0;
let deckGL = null;
let map = null;
let viewMode = 'perspective';   // 'perspective' | 'top'

// ────────────────────────────────────────────────────────────
// 4. MAP
// ────────────────────────────────────────────────────────────

const MAP_STYLE = {
  version: 8,
  sources: {
    carto: {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap © CARTO',
    },
  },
  layers: [{ id: 'carto', type: 'raster', source: 'carto' }],
};

function initMap() {
  const v = STATES[0].view;
  map = new maplibregl.Map({
    container: 'map',
    style: MAP_STYLE,
    center: [v.lng, v.lat],
    zoom: v.zoom,
    pitch: v.pitch,
    bearing: v.bearing,
    antialias: true,
  });
  map.on('load', initDeck);
}

// ────────────────────────────────────────────────────────────
// 5. DECK.GL — 3D CONE BUILDER
// ────────────────────────────────────────────────────────────

const CONE = {
  TIERS: 6,       // stacked discs per cone
  DISK: 16,       // polygon sides for smooth circles
  TAPER: 0.85,      // radius reduction from base to tip (85%)
};

const MATERIAL_CYAN = { ambient: 0.35, diffuse: 0.75, shininess: 80, specularColor: [0, 229, 255] };
const MATERIAL_MAGENTA = { ambient: 0.35, diffuse: 0.75, shininess: 80, specularColor: [255, 45, 120] };

/**
 * Build N stacked PathLayers forming 3D ring outlines with vertical connectors.
 *
 * Each tier is a PathLayer with:
 *   - Circular path (ring outline only)
 *   - Decreasing radius (base=100%, tip=15%)
 *   - Stacked vertically with z-altitude
 *   - Vertical lines connecting the rings
 */
function coneLayers(id, data, key, maxR, maxVal, maxH, material, colorFn, hlColor) {
  const layers = [];
  const NUM_VERTICALS = 12; // Number of vertical lines connecting rings

  // Helper to create circular path
  function createCirclePath(lng, lat, radius, altitude) {
    const points = CONE.DISK * 2; // More points for smoother circles
    const path = [];
    const metersToDeg = 0.00001;
    
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      path.push([
        lng + Math.cos(angle) * radius * metersToDeg,
        lat + Math.sin(angle) * radius * metersToDeg,
        altitude
      ]);
    }
    
    return path;
  }

  // Create horizontal rings
  for (let t = 0; t < CONE.TIERS; t++) {
    const frac = t / (CONE.TIERS - 1);               // 0 at base → 1 at tip
    const radius = Math.max(25, maxR * (1 - frac * CONE.TAPER));
    const sliceH = 1 / CONE.TIERS;

    layers.push(new deck.PathLayer({
      id: `${id}-ring-t${t}`,
      data,
      getPath: d => {
        const norm = Math.min(1, d[key] / maxVal);
        const altitude = maxH * norm * sliceH * t;
        return createCirclePath(d.lng, d.lat, radius, altitude);
      },
      getColor: d => colorFn(d, frac),
      getWidth: 8,
      widthUnits: 'pixels',
      widthMinPixels: 2,
      widthMaxPixels: 12,
      pickable: true,
      autoHighlight: true,
      highlightColor: hlColor,
      transitions: {
        getPath: { duration: 1200, easing: x => x * (2 - x) },
      },
    }));
  }

  // Create vertical connectors
  const verticalData = [];
  data.forEach(d => {
    for (let v = 0; v < NUM_VERTICALS; v++) {
      verticalData.push({ ...d, verticalIndex: v });
    }
  });

  layers.push(new deck.PathLayer({
    id: `${id}-verticals`,
    data: verticalData,
    getPath: d => {
      const norm = Math.min(1, d[key] / maxVal);
      const maxAlt = maxH * norm;
      const angle = (d.verticalIndex / NUM_VERTICALS) * Math.PI * 2;
      const metersToDeg = 0.00001;
      const path = [];

      for (let t = 0; t < CONE.TIERS; t++) {
        const frac = t / (CONE.TIERS - 1);
        const radius = Math.max(25, maxR * (1 - frac * CONE.TAPER));
        const altitude = maxAlt * (t / (CONE.TIERS - 1));
        
        path.push([
          d.lng + Math.cos(angle) * radius * metersToDeg,
          d.lat + Math.sin(angle) * radius * metersToDeg,
          altitude
        ]);
      }

      return path;
    },
    getColor: d => {
      const avgFrac = 0.5; // Use middle color for verticals
      return colorFn(d, avgFrac);
    },
    getWidth: 4,
    widthUnits: 'pixels',
    widthMinPixels: 1,
    widthMaxPixels: 6,
    pickable: true,
    autoHighlight: true,
    highlightColor: hlColor,
    transitions: {
      getPath: { duration: 1200, easing: x => x * (2 - x) },
    },
  }));

  return layers;
}

// ────────────────────────────────────────────────────────────
// 6. LAYER BUILDER
// ────────────────────────────────────────────────────────────

const A = { MAX_R: 300, MAX_V: 60, MAX_H: 9000 };   // arriendos scale
const V = { MAX_R: 320, MAX_V: 14000, MAX_H: 10000 };   // ventas scale

function buildLayers(mode) {
  if (mode === 'intro') return [];

  if (mode === 'arriendos') {
    return coneLayers('arr', points, 'arriendo', A.MAX_R, A.MAX_V, A.MAX_H,
      MATERIAL_CYAN,
      (d, f) => {
        const t = Math.min(1, (d.arriendo - 5) / 55);
        return [0, 160 + t * 69 | 0, 255, 220 - f * 100 | 0];
      },
      [0, 229, 255, 60]
    );
  }

  if (mode === 'arriendos-top') {
    const top5 = new Set(
      [...BARRIOS].sort((a, b) => b.arriendo - a.arriendo).slice(0, 5).map(d => d.name)
    );
    const bright = points.filter(d => top5.has(d.name));
    const dim = points.filter(d => !top5.has(d.name));

    return [
      ...coneLayers('top5', bright, 'arriendo', A.MAX_R, A.MAX_V, A.MAX_H,
        MATERIAL_CYAN,
        (_d, f) => [0, 229, 255, 220 - f * 80 | 0],
        [0, 229, 255, 60]
      ),
      new deck.PathLayer({
        id: 'dim',
        data: dim,
        getPath: d => {
          const radius = 50;
          const points = CONE.DISK * 2;
          const path = [];
          const metersToDeg = 0.00001;
          const altitude = d.arriendo * 15;
          
          for (let i = 0; i <= points; i++) {
            const angle = (i / points) * Math.PI * 2;
            path.push([
              d.lng + Math.cos(angle) * radius * metersToDeg,
              d.lat + Math.sin(angle) * radius * metersToDeg,
              altitude
            ]);
          }
          return path;
        },
        getColor: [0, 229, 255, 25],
        getWidth: 6,
        widthUnits: 'pixels',
        widthMinPixels: 2,
        pickable: true,
        transitions: { getPath: { duration: 1200, easing: x => x * (2 - x) } },
      }),
    ];
  }

  if (mode === 'ventas') {
    return coneLayers('ven', points, 'venta', V.MAX_R, V.MAX_V, V.MAX_H,
      MATERIAL_MAGENTA,
      (d, f) => {
        const t = Math.min(1, (d.venta - 800) / 13000);
        return [255, 30 + t * 15 | 0, 80 + t * 40 | 0, 220 - f * 100 | 0];
      },
      [255, 45, 120, 60]
    );
  }

  // comparison & explore
  const OFF = 0.002;
  return [
    ...coneLayers('cmpA', points.map(d => ({ ...d, lng: d.lng - OFF })),
      'arriendo', A.MAX_R * 0.7, A.MAX_V, A.MAX_H * 0.8,
      MATERIAL_CYAN,
      (_d, f) => [0, 229, 255, 200 - f * 80 | 0],
      [0, 229, 255, 60]
    ),
    ...coneLayers('cmpV', points.map(d => ({ ...d, lng: d.lng + OFF })),
      'venta', V.MAX_R * 0.7, V.MAX_V, V.MAX_H * 0.8,
      MATERIAL_MAGENTA,
      (_d, f) => [255, 45, 120, 200 - f * 80 | 0],
      [255, 45, 120, 60]
    ),
  ];
}

// ────────────────────────────────────────────────────────────
// 7. TOOLTIP
// ────────────────────────────────────────────────────────────

function getTooltip({ object: d }) {
  if (!d) return null;
  return {
    html: `<div class="tooltip-name">${d.name}</div>
           <div class="tooltip-row"><span class="tooltip-label">Arriendo/m²</span><span class="tooltip-value">$${Math.round(d.arriendo)} mil</span></div>
           <div class="tooltip-row"><span class="tooltip-label">Venta/m²</span><span class="tooltip-value">$${Math.round(d.venta).toLocaleString()} mil</span></div>`,
    className: 'deck-tooltip',
  };
}

// ────────────────────────────────────────────────────────────
// 8. DECK INIT & UPDATE
// ────────────────────────────────────────────────────────────

function initDeck() {
  const v = STATES[step].view;
  deckGL = new deck.DeckGL({
    container: 'deck-canvas',
    mapStyle: null,
    initialViewState: {
      longitude: v.lng, latitude: v.lat,
      zoom: v.zoom, pitch: v.pitch, bearing: v.bearing,
    },
    controller: true,
    layers: buildLayers(STATES[step].mode),
    getTooltip,
    onViewStateChange: ({ viewState: vs }) => {
      map.jumpTo({
        center: [vs.longitude, vs.latitude],
        zoom: vs.zoom, bearing: vs.bearing, pitch: vs.pitch,
      });
    },
  });
}

function flyTo() {
  if (!deckGL) return;
  const s = STATES[step];
  deckGL.setProps({
    layers: buildLayers(s.mode),
    initialViewState: {
      longitude: s.view.lng,
      latitude: s.view.lat,
      zoom: s.view.zoom,
      pitch: viewMode === 'top' ? 0 : s.view.pitch,
      bearing: viewMode === 'top' ? 0 : s.view.bearing,
      transitionDuration: 2000,
      transitionInterpolator: new deck.FlyToInterpolator(),
    },
  });
}

// ────────────────────────────────────────────────────────────
// 9. NARRATIVE UI
// ────────────────────────────────────────────────────────────

function updateUI() {
  const s = STATES[step];

  // Text fade
  const txt = document.getElementById('narrative-text');
  txt.style.opacity = 0;
  setTimeout(() => { txt.innerHTML = s.text; txt.style.opacity = 1; }, 250);

  // Buttons
  document.getElementById('btn-prev').disabled = step === 0;
  document.getElementById('btn-next').disabled = step === STATES.length - 1;

  // Legend
  const legendEl = document.getElementById('map-legend');
  if (s.legend) {
    legendEl.style.opacity = '1';
    document.getElementById('legend-title').textContent = s.legend.title;
    document.getElementById('legend-gradient').className = 'legend-gradient ' + s.legend.type;
  } else {
    legendEl.style.opacity = '0';
  }

  // Stats
  const statsEl = document.getElementById('timeline-stats');
  statsEl.innerHTML = s.stats
    ? s.stats.map(r => `<div class="stat-row"><span class="stat-pct ${r.up ? 'up' : 'down'}">${r.pct}</span><span class="stat-label">${r.label}</span></div>`).join('')
    : '';

  flyTo();
}

// ────────────────────────────────────────────────────────────
// 10. EVENT LISTENERS
// ────────────────────────────────────────────────────────────

document.getElementById('btn-next').addEventListener('click', () => {
  if (step < STATES.length - 1) { step++; updateUI(); }
});
document.getElementById('btn-prev').addEventListener('click', () => {
  if (step > 0) { step--; updateUI(); }
});

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    if (step < STATES.length - 1) { step++; updateUI(); }
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    if (step > 0) { step--; updateUI(); }
  }
});

// View toggle
document.getElementById('btn-top').addEventListener('click', () => {
  viewMode = 'top';
  document.getElementById('btn-top').classList.add('active');
  document.getElementById('btn-perspective').classList.remove('active');
  flyTo();
});
document.getElementById('btn-perspective').addEventListener('click', () => {
  viewMode = 'perspective';
  document.getElementById('btn-perspective').classList.add('active');
  document.getElementById('btn-top').classList.remove('active');
  flyTo();
});

// Info modal
document.getElementById('info-btn').addEventListener('click', () =>
  document.getElementById('info-modal').classList.add('active')
);
document.getElementById('info-close').addEventListener('click', () =>
  document.getElementById('info-modal').classList.remove('active')
);
document.getElementById('info-modal').addEventListener('click', e => {
  if (e.target === e.currentTarget) e.currentTarget.classList.remove('active');
});

// ────────────────────────────────────────────────────────────
// 11. TIMELINE CHART
// ────────────────────────────────────────────────────────────

function initTimeline() {
  const labels = [
    'Ene 20', 'Abr 20', 'Jul 20', 'Oct 20', 'Ene 21', 'Abr 21', 'Jul 21', 'Oct 21',
    'Ene 22', 'Abr 22', 'Jul 22', 'Oct 22', 'Ene 23', 'Abr 23', 'Jul 23', 'Oct 23',
    'Ene 24', 'Abr 24', 'Jul 24', 'Oct 24', 'Ene 25',
  ];
  const arrT = [26, 27, 27.5, 28, 28.5, 29, 29.5, 30, 30.5, 31, 32, 33, 33.5, 34, 35, 35.5, 36, 37, 37.5, 38, 38.5];
  const venT = [4200, 4350, 4400, 4500, 4600, 4700, 4800, 4950, 5050, 5200, 5350, 5500, 5600, 5700, 5850, 5950, 6100, 6250, 6350, 6450, 6500];

  const font = { family: 'Roboto Mono', weight: '300' };

  new Chart(document.getElementById('timelineChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Arriendo', data: arrT, borderColor: 'rgba(0,229,255,.75)', backgroundColor: 'rgba(0,229,255,.04)', borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 3, tension: .35, fill: true, yAxisID: 'y' },
        { label: 'Venta', data: venT, borderColor: 'rgba(255,45,120,.75)', backgroundColor: 'rgba(255,45,120,.04)', borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 3, tension: .35, fill: true, yAxisID: 'y1' },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,.92)', borderColor: 'rgba(255,255,255,.1)', borderWidth: 1,
          titleFont: { ...font, size: 9 }, bodyFont: { ...font, size: 10 },
          padding: 8, cornerRadius: 0, displayColors: true, boxWidth: 6, boxHeight: 6,
        },
      },
      scales: {
        x: { ticks: { color: 'rgba(255,255,255,.28)', font: { ...font, size: 8 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 7 }, grid: { color: 'rgba(255,255,255,.03)', drawBorder: false } },
        y: { position: 'right', ticks: { color: 'rgba(0,229,255,.4)', font: { ...font, size: 8 }, maxTicksLimit: 3 }, grid: { color: 'rgba(255,255,255,.02)', drawBorder: false } },
        y1: { position: 'left', ticks: { color: 'rgba(255,45,120,.4)', font: { ...font, size: 8 }, maxTicksLimit: 3 }, grid: { drawOnChartArea: false, drawBorder: false } },
      },
    },
  });
}

// ────────────────────────────────────────────────────────────
// 12. BOOT
// ────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  initTimeline();
  document.getElementById('btn-prev').disabled = true;
  document.getElementById('narrative-text').style.transition = 'opacity .3s ease';
});
