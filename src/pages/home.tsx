// VIA District Intelligence — Home Dashboard
// Everything for the overview page (layout, map, animation, KPIs, stories and topic cards)
// is contained in this file. Original JSON and GeoJSON remain in public/data for easy updates.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { geoArea, geoMercator, geoPath } from 'd3-geo';

const PAGE_CSS = String.raw`
:root{font-family:Geist,Inter,system-ui,sans-serif;color:#172c2b;background:#f5f7f4;font-synthesis:none;text-rendering:optimizeLegibility;--ink:#172c2b;--muted:#667672;--line:#dfe6e1;--paper:#fff;--canvas:#f5f7f4;--teal:#167c70;--teal-dark:#105b53;--amber:#d69a4b;--soft:#e9f1ed}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;min-width:320px;background:var(--canvas)}button{font:inherit;cursor:pointer}a{color:inherit}
:focus-visible{outline:3px solid #d49b50;outline-offset:3px}
.hm{max-width:1380px;margin:auto;padding:28px 26px 60px;color:var(--ink)}
.hm-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(420px,.98fr);gap:32px;align-items:center;padding:18px 0 28px}
.hm-kicker{display:flex;align-items:center;gap:8px;color:#638078;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}.hm-kicker i{width:8px;height:8px;border-radius:50%;background:#d59a4b}
.hm h1{font:800 clamp(54px,7vw,91px)/.89 Impact,'Arial Narrow',sans-serif;letter-spacing:-.02em;margin:15px 0 14px;color:#173e39;max-width:650px}
.hm-hero-copy>p{font-size:15px;line-height:1.65;color:#61736b;max-width:610px;margin:0}
.hm-selected{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:19px;padding:7px 11px;background:#e8f0eb;border:1px solid #dce8e0;border-radius:99px;font-size:10px;color:#48645a}.hm-selected b{color:#173e39}
.hm-district-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:17px}.hm-district-chips button{background:#fff;border:1px solid #dce5df;border-radius:99px;padding:7px 11px;font-size:10px;color:#53685f;transition:background .18s,border-color .18s,transform .18s}.hm-district-chips button:hover{transform:translateY(-1px);border-color:#9bbcaf}.hm-district-chips button[aria-pressed=true]{background:#173e39;color:#fff;border-color:#173e39}
.hm-map-wrap{background:#fff;border:1px solid var(--line);border-radius:22px;padding:15px 16px 10px;box-shadow:0 15px 50px #1c42300c;min-width:0;overflow:hidden}
.hm-map-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}.hm-map-head>div{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.hm-map-head b{font-size:12px;color:#203c35}
.hm-map-stage{font-size:9px;font-weight:800;letter-spacing:.09em;color:#678176;background:#edf4ef;padding:6px 9px;border-radius:99px}.hm-map-stage.stage-zooming{background:#fff2df;color:#9a6827}.hm-map-stage.stage-vidarbha{background:#e4f1eb;color:#167c70}
.hm-map-replay{border:1px solid #dfe8e2;background:#fff;border-radius:99px;color:#4e6a5e;font-size:10px;font-weight:700;padding:8px 12px;white-space:nowrap;transition:background .2s,transform .2s}.hm-map-replay:hover{background:#edf4ef;transform:translateY(-1px)}
.hm-map-canvas{position:relative;background:radial-gradient(ellipse at center,#f8faf7 0%,#f1f5f1 76%,#edf2ee 100%);border-radius:14px;overflow:hidden;min-height:330px}
.hm-map-wrap .map{display:block;width:100%;height:auto;max-height:430px;min-height:330px;overflow:visible}
.hm-map-wrap .st{fill:#e9eeea;stroke:#fff;stroke-width:1.25;vector-effect:non-scaling-stroke}.hm-map-wrap .st.mh{fill:#dce9df;stroke:#91ab9d;stroke-width:1.8}
.hm-map-wrap .ds{stroke:#fff;stroke-width:1.6;vector-effect:non-scaling-stroke;cursor:pointer;transition:fill .25s,stroke .2s,opacity .2s}.hm-map-wrap .ds:hover{stroke:#173e39;stroke-width:3}.hm-map-wrap .hm-district-hit:focus-visible path{stroke:#173e39;stroke-width:3}.hm-map-wrap .hm-district-hit.dim{opacity:.42}
.hm-map-wrap .india-state-labels{pointer-events:none;transition:opacity 700ms ease}.hm-map-wrap .india-state-labels text{font:800 16px Geist,Inter,sans-serif;letter-spacing:.025em;fill:#60786e;text-anchor:middle;paint-order:stroke;stroke:#f7faf6;stroke-width:5px;stroke-linejoin:round}
.hm-map-wrap .vidarbha-focus-frame{pointer-events:none;transition:opacity 650ms ease}.hm-map-wrap .vidarbha-focus-frame rect{fill:#d69a4b;fill-opacity:.05;stroke:#c68b3e;stroke-width:2;stroke-dasharray:8 7;vector-effect:non-scaling-stroke}.hm-map-wrap .vidarbha-focus-frame text{font:800 16px Geist,Inter,sans-serif;fill:#98692e;letter-spacing:.12em;paint-order:stroke;stroke:#fff;stroke-width:5px}
.hm-map-wrap .vidarbha-district-labels{pointer-events:none}.hm-map-wrap .district-label-callout line{stroke:#507767;stroke-width:2.2;stroke-linecap:round;opacity:.95}.hm-map-wrap .district-label-callout rect{fill:#fff;fill-opacity:.99;stroke:#7da293;stroke-width:1.5;filter:drop-shadow(0 3px 6px rgba(22,55,44,.18))}.hm-map-wrap .district-label-callout text{font:800 19px Geist,Inter,sans-serif;text-anchor:middle;dominant-baseline:central;fill:#173e39;letter-spacing:-.025em}
.hm-map-foot{font-size:9px;color:#74857c;border-top:1px solid #edf1ee;padding-top:10px;margin-top:5px;display:flex;justify-content:space-between;gap:10px}
.hm-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin:25px 0 14px;padding-top:22px;border-top:1px solid var(--line)}.hm-section-head h2{font:800 36px/1 Impact,'Arial Narrow',sans-serif;margin:5px 0 0;color:#173e39}.hm-section-head p{font-size:10px;color:#7c8c83;max-width:390px;margin:0;line-height:1.5}.eyebrow{font-size:10px;line-height:1.35;letter-spacing:.14em;font-weight:800;color:var(--teal);text-transform:uppercase;display:block}
.overview-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:8px 0 22px}.kpi{min-height:100px;background:#fff;border:1px solid var(--line);border-radius:13px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;min-width:0}.kpi>span{font-size:10px;color:#71817a;font-weight:650}.kpi>strong{font:800 27px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--teal-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kpi small{font-size:10px;color:#8a9891}.kpi-ink>strong{color:var(--ink)}.kpi-amber>strong{color:#ad7735}
.story-teasers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.story-teaser{display:flex;flex-direction:column;min-height:210px;text-decoration:none;background:#183e39;color:#fff;border-radius:17px;padding:18px;position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s}.story-teaser:nth-child(2){background:#e9f1eb;color:#173e39}.story-teaser:nth-child(3){background:#f1eadf;color:#4c3b26}.story-teaser:hover{transform:translateY(-3px);box-shadow:0 12px 26px #16382a12}.story-teaser .eyebrow{color:#a8d3c5}.story-teaser:nth-child(2) .eyebrow{color:#3a796b}.story-teaser:nth-child(3) .eyebrow{color:#a97738}.story-teaser h3{font:800 30px/1 Impact,'Arial Narrow',sans-serif;margin:9px 0 7px;max-width:310px}.story-teaser p{font-size:10px;line-height:1.5;opacity:.82;max-width:310px;margin:0}.story-teaser span:last-child{margin-top:auto;padding-top:20px;font-size:10px;font-weight:700}.story-teaser .teaser-number{position:absolute;right:13px;top:10px;font:800 68px/1 Impact,'Arial Narrow',sans-serif;opacity:.1}
.topic-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.topic-card{display:flex;flex-direction:column;gap:9px;min-height:170px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;text-decoration:none;transition:border .2s,transform .2s,box-shadow .2s}.topic-card:hover{border-color:#9bbcaf;transform:translateY(-2px);box-shadow:0 10px 24px #173c3510}.topic-card-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.topic-tag{font-size:8px;font-weight:800;color:#8b9a91;letter-spacing:.12em}.topic-arrow{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:#edf3ef;color:#267568;font-size:13px}.topic-card h3{font:800 24px/1 Impact,'Arial Narrow',sans-serif;margin:2px 0;color:#193e38}.topic-card p{font-size:10px;line-height:1.5;color:#728179;margin:0}.topic-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;padding-top:9px;border-top:1px solid #edf1ee}.topic-card-bottom b{font:700 14px 'Geist Mono',monospace;color:#1a6257}.topic-card-bottom small{font-size:8px;color:#89968f;text-align:right;line-height:1.4}.home-source-note{font-size:9px;line-height:1.6;color:#8a9890;margin-top:20px}
.home-coverage{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:-6px 0 24px}
.home-coverage>div{display:flex;align-items:center;gap:10px;background:#edf3ef;border:1px solid #e0e9e3;border-radius:12px;padding:11px 13px;min-width:0}
.home-coverage b{font:800 22px/1 Impact,'Arial Narrow',sans-serif;color:#1a665b;white-space:nowrap}
.home-coverage span{font-size:9px;line-height:1.4;color:#687b71}
.story-teaser .teaser-stat{display:block;font:800 clamp(25px,3vw,37px)/1 Impact,'Arial Narrow',sans-serif;letter-spacing:-.01em;margin:16px 0 4px;color:inherit}
.story-teaser h3{margin-top:5px}
.topic-card-bottom small{max-width:56%}
.home-period-note{font-size:9px;color:#829189;line-height:1.5;margin:8px 0 0}
@media(max-width:800px){.home-coverage{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.home-coverage{grid-template-columns:1fr 1fr;gap:6px}.home-coverage>div{padding:9px}.home-coverage b{font-size:19px}.story-teaser .teaser-stat{font-size:31px}}

@media(max-width:1050px){.hm-hero{grid-template-columns:1fr 1fr;gap:20px}.topic-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.story-teaser h3{font-size:26px}}
@media(max-width:800px){.hm{padding:18px 16px 45px}.hm-hero{grid-template-columns:1fr;gap:20px}.hm-hero-copy{max-width:730px}.hm h1{font-size:70px}.overview-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.story-teasers{grid-template-columns:1fr 1fr}.story-teaser:last-child{grid-column:span 2}.hm-section-head{align-items:flex-start;flex-direction:column}}
@media(max-width:560px){.hm{padding:16px 12px 38px}.hm h1{font-size:58px}.hm-hero{gap:18px}.hm-map-wrap{padding:10px}.hm-map-head{align-items:flex-start}.hm-map-head>div{align-items:flex-start;flex-direction:column;gap:5px}.hm-map-replay{font-size:9px;padding:7px 9px}.hm-map-canvas{min-height:230px}.hm-map-wrap .map{min-height:230px;max-height:320px}.hm-map-foot{font-size:8px;flex-direction:column;gap:4px}.hm-section-head h2{font-size:31px}.story-teasers{grid-template-columns:1fr}.story-teaser:last-child{grid-column:auto}.story-teaser{min-height:175px}.topic-grid{grid-template-columns:1fr}.topic-card{min-height:145px}.topic-card h3{font-size:22px}.kpi{padding:11px}.kpi>strong{font-size:23px}.overview-kpis{gap:7px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
`;

type JsonRecord = Record<string, any>;
type TopicMetric = { file: string; key: string; label: string; unit?: string; period: string; aggregate?: 'sum' | 'average'; extra?: string };

const DIVISION: Record<string, string> = {
  Akola: 'Amravati', Amravati: 'Amravati', Buldhana: 'Amravati', Washim: 'Amravati', Yavatmal: 'Amravati',
  Bhandara: 'Nagpur', Chandrapur: 'Nagpur', Gadchiroli: 'Nagpur', Gondia: 'Nagpur', Nagpur: 'Nagpur', Wardha: 'Nagpur',
};
const DISTRICTS = Object.keys(DIVISION);

const TOPICS: [string, string, string, string][] = [
  ['establishment-indicators', 'Enterprises & jobs', 'Establishments, workers, wages, GVA and women’s participation', 'ECONOMY'],
  ['credit-plan', 'District credit plan', 'Institutional credit planned across districts for 2025–26', 'ECONOMY'],
  ['uam-msme', 'UAM applications', 'Micro, small and medium enterprise applications in the UAM extract', 'ECONOMY'],
  ['uam-msme-units', 'Manufacturing & services', 'Recorded manufacturing and service unit mix in the UAM extract', 'ECONOMY'],
  ['jan-dhan', 'Jan Dhan inclusion', 'Accounts, RuPay cards, zero balances and deposits', 'PEOPLE'],
  ['ration-cards', 'Ration card profile', 'Recorded household card categories and coverage', 'PEOPLE'],
  ['multidimensional-poverty', 'Multidimensional poverty', 'NFHS-4 and NFHS-5 headcount, intensity and MPI', 'PEOPLE'],
  ['health-infrastructure', 'Health infrastructure', 'Primary care facilities, dispensaries and hospitals', 'INFRASTRUCTURE'],
  ['road-length', 'Road network', 'District road length by carriageway breadth', 'INFRASTRUCTURE'],
  ['human-development-index', 'Human development', 'Historical HDI, literacy and enrolment indicators', 'DEVELOPMENT'],
];

const TOPIC_METRICS: Record<string, TopicMetric> = {
  'establishment-indicators': { file: '1789033680295_maharashtra', key: 'number_of_establishments', label: 'recorded establishments', period: 'Source year not stated' },
  'credit-plan': { file: 'district_wise_annual_credit_plan', key: 'total_plan', label: 'planned credit', unit: '₹ cr', period: '2025–26' },
  'jan-dhan': { file: 'district_wise_pm_jan_dhan_numbers', key: 'total_accounts_opened', label: 'Jan Dhan accounts', period: '30 Sep 2025' },
  'uam-msme': { file: 'uam_msme', key: 'TotalNoOfApplication', label: 'UAM applications', period: 'Feb 2022 source extract' },
  'uam-msme-units': { file: 'uam_msme_manufacturing_and_service_unit', key: 'TotalManufacturingUnit', label: 'manufacturing & service units', period: '11 Feb 2022 extract', extra: 'TotalServiceUnit' },
  'road-length': { file: 'district_wise_road_length', key: 'total_road_length_km', label: 'recorded road length', unit: 'km', period: '2024–25' },
  'health-infrastructure': { file: 'district_wise_health_infrastructure_in_state', key: 'primary_health_centres', label: 'primary health centres', period: 'Up to Dec 2025' },
  'human-development-index': { file: 'district_wise_human_development_index', key: 'hdi_2011', label: 'historical HDI', period: '2011', aggregate: 'average' },
  'multidimensional-poverty': { file: 'district_wise_multi_dimensional_pverty_index', key: 'nfhs5_headcount_ratio_percent', label: 'NFHS-5 headcount ratio', unit: '%', period: 'NFHS-5', aggregate: 'average' },
  'ration-cards': { file: 'district_wise_collection_of_ration_card_holders', key: 'total_ration_cards', label: 'ration cards', period: '31 Dec 2025' },
};

const STATE_LABELS = new Set([
  'Rajasthan', 'Gujarat', 'Madhya Pradesh', 'Uttar Pradesh', 'Maharashtra',
  'Chhattisgarh', 'Telangana', 'Karnataka', 'Odisha', 'West Bengal', 'Tamil Nadu', 'Assam',
]);
const STATE_LABEL_OFFSETS: Record<string, [number, number]> = {
  Rajasthan: [0, -2], Gujarat: [-8, 0], 'Madhya Pradesh': [0, -8], 'Uttar Pradesh': [-8, -7],
  Maharashtra: [0, 15], Chhattisgarh: [13, -4], Telangana: [14, 2], Karnataka: [-8, 7],
  Odisha: [11, 1], 'West Bengal': [13, -2], 'Tamil Nadu': [8, 6], Assam: [13, -1],
};
const DISTRICT_LABEL_OFFSETS: Record<string, [number, number]> = {
  Akola: [-48, -15], Amravati: [0, -39], Bhandara: [48, -25], Buldhana: [-42, 22],
  Chandrapur: [47, -9], Gadchiroli: [47, 29], Gondia: [48, 34], Nagpur: [-37, -36],
  Wardha: [22, -35], Washim: [33, 29], Yavatmal: [-7, 39],
};
const INDIA_VIEWBOX = [0, 0, 1000, 680] as const;

function numberFormat(value: number, decimals = 0) {
  return Number.isFinite(value)
    ? value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : '—';
}
function compact(value: number, decimals = 1) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 10_000_000) return `${numberFormat(value / 10_000_000, decimals)} cr`;
  if (Math.abs(value) >= 100_000) return `${numberFormat(value / 100_000, decimals)} lakh`;
  if (Math.abs(value) >= 1_000) return `${numberFormat(value / 1_000, decimals)}k`;
  return numberFormat(value, decimals);
}
function average(values: number[]) {
  const valid = values.filter(Number.isFinite);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : NaN;
}

function toNumber(value: unknown): number {
  if (value == null || value === '') return NaN;
  const parsed = Number(String(value).replace(/,/g, '').trim());
  return Number.isFinite(parsed) ? parsed : NaN;
}

function readMetric(row: JsonRecord | null | undefined, key: string, extra?: string): number {
  if (!row) return NaN;
  const primary = toNumber(row[key]);
  if (!Number.isFinite(primary)) return NaN;
  if (!extra) return primary;
  const secondary = toNumber(row[extra]);
  return Number.isFinite(secondary) ? primary + secondary : NaN;
}

function sumDistrictMetric(json: any, key: string, extra?: string, selected = ''): number {
  const records = recordsFrom(json);
  if (selected) return readMetric(findDistrictRecord(records, selected), key, extra);
  const values = DISTRICTS.map((district) => readMetric(findDistrictRecord(records, district), key, extra));
  const valid = values.filter(Number.isFinite);
  return valid.length ? valid.reduce((total, value) => total + value, 0) : NaN;
}

function normalize(value: unknown) {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}
const DISTRICT_ALIASES: Record<string, string> = {
  ahmednagar: 'ahilyanagar', ahilyanagar: 'ahilyanagar',
  aurangabad: 'chhatrapatisambhajinagar', chhatrapatisambhajinagar: 'chhatrapatisambhajinagar',
  osmanabad: 'dharashiv', dharashiv: 'dharashiv', nandedwaghala: 'nanded',
};
function canonicalDistrict(value: unknown) {
  const key = normalize(value);
  return DISTRICT_ALIASES[key] ?? key;
}
function recordsFrom(json: any): JsonRecord[] {
  return json?.important_indicators ?? json?.data ?? [];
}
function findDistrictRecord(records: JsonRecord[], district: string) {
  const target = canonicalDistrict(district);
  return records.find((record) => {
    if (record.StateName && normalize(record.StateName) !== 'maharashtra') return false;
    return canonicalDistrict(record.district ?? record.DistrictName) === target;
  });
}

function useJSON(url: string) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(null);
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load ${url} (${response.status})`);
        return response.json();
      })
      .then(setData)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Unable to load data');
      });
    return () => controller.abort();
  }, [url]);
  return data ? { ...data, __loadError: error } : error ? { __loadError: error } : null;
}

function fixGeoFeature(feature: any): any {
  if (geoArea(feature) < 2 * Math.PI) return feature;
  const geometry = feature.geometry;
  const reverseRings = (rings: any[]) => rings.map((ring) => [...ring].reverse());
  return {
    ...feature,
    geometry: {
      ...geometry,
      coordinates: geometry.type === 'Polygon'
        ? reverseRings(geometry.coordinates)
        : geometry.coordinates.map(reverseRings),
    },
  };
}

function IndiaMap({ selected, onSelect }: { selected: string; onSelect: (name: string) => void }) {
  const india = useJSON('/data/india-states.geojson');
  const vidarbha = useJSON('/data/districts.geojson');
  const svgRef = useRef<SVGSVGElement>(null);
  const [stage, setStage] = useState<'india' | 'zooming' | 'vidarbha'>('india');
  const [replayKey, setReplayKey] = useState(0);

  const mapModel = useMemo(() => {
    if (!india?.features || !vidarbha?.features) return null;
    const states = india.features.map(fixGeoFeature);
    const districts = vidarbha.features.map(fixGeoFeature);
    const projection = geoMercator().fitExtent(
      [[24, 22], [976, 658]],
      { type: 'FeatureCollection', features: states } as any,
    );
    const path = geoPath(projection);
    const [[minX, minY], [maxX, maxY]] = path.bounds({
      type: 'FeatureCollection', features: districts,
    } as any);

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    let targetWidth = (maxX - minX) * 1.34;
    let targetHeight = (maxY - minY) * 1.42;
    const aspect = INDIA_VIEWBOX[2] / INDIA_VIEWBOX[3];
    if (targetWidth / targetHeight < aspect) targetWidth = targetHeight * aspect;
    else targetHeight = targetWidth / aspect;

    const targetViewBox = [
      centerX - targetWidth / 2,
      centerY - targetHeight / 2,
      targetWidth,
      targetHeight,
    ];
    const zoomFactor = INDIA_VIEWBOX[2] / targetWidth;

    const stateLabels = states
      .filter((feature: any) => STATE_LABELS.has(feature.properties?.name))
      .map((feature: any) => {
        const [x, y] = path.centroid(feature);
        const [dx, dy] = STATE_LABEL_OFFSETS[feature.properties.name] ?? [0, 0];
        return { name: String(feature.properties.name), x: x + dx, y: y + dy };
      });

    const districtLabels = districts.map((feature: any) => {
      const name = String(feature.properties?.name ?? '');
      const [x, y] = path.centroid(feature);
      const [dx, dy] = DISTRICT_LABEL_OFFSETS[name] ?? [0, 0];
      const width = Math.max(76, Math.min(142, name.length * 10 + 22));
      return { name, x, y, dx, dy, width };
    });

    return {
      states, districts, path, targetViewBox, zoomFactor, stateLabels, districtLabels,
      focusRect: {
        x: minX - (maxX - minX) * 0.08,
        y: minY - (maxY - minY) * 0.08,
        width: (maxX - minX) * 1.16,
        height: (maxY - minY) * 1.16,
      },
    };
  }, [india?.features, vidarbha?.features]);

  // Start with all of India, pause briefly, then smoothly zoom to Vidarbha over 3 seconds.
  useEffect(() => {
    if (!mapModel || !svgRef.current) return;
    const svg = svgRef.current;
    const fullView = [...INDIA_VIEWBOX];
    const targetView = mapModel.targetViewBox;
    const viewBoxText = (values: number[]) => values.map((value) => value.toFixed(2)).join(' ');

    svg.setAttribute('viewBox', viewBoxText(fullView));
    setStage('india');

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      svg.setAttribute('viewBox', viewBoxText(targetView));
      setStage('vidarbha');
      return;
    }

    let frame = 0;
    const startTimer = window.setTimeout(() => {
      setStage('zooming');
      const startedAt = performance.now();
      const duration = 3000;
      const animate = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentView = fullView.map((value, index) =>
          value + (targetView[index] - value) * eased,
        );
        svg.setAttribute('viewBox', viewBoxText(currentView));

        if (progress < 1) {
          frame = window.requestAnimationFrame(animate);
        } else {
          svg.setAttribute('viewBox', viewBoxText(targetView));
          setStage('vidarbha');
        }
      };
      frame = window.requestAnimationFrame(animate);
    }, 850);

    return () => {
      window.clearTimeout(startTimer);
      window.cancelAnimationFrame(frame);
    };
  }, [mapModel, replayKey]);

  if (!india?.features || !vidarbha?.features || !mapModel) {
    const error = india?.__loadError || vidarbha?.__loadError;
    return <div className="hm-map-canvas"><p style={{ padding: 24, color: '#71817a', fontSize: 12, textAlign: 'center' }}>{error || 'Loading India map…'}</p></div>;
  }

  return (
    <div className="hm-map-inner">
      <div className="hm-map-head">
        <div>
          <b>Explore the geography</b>
          <span className={`hm-map-stage stage-${stage}`}>
            {stage === 'india' ? 'INDIA · NATIONAL VIEW' : stage === 'zooming' ? 'MOVING INTO VIDARBHA' : 'VIDARBHA · 11 DISTRICTS'}
          </span>
        </div>
        <button type="button" className="hm-map-replay" onClick={() => setReplayKey((value) => value + 1)} title="Replay the India to Vidarbha map journey">
          Replay journey ↻
        </button>
      </div>

      <div className={`hm-map-canvas map-stage-${stage}`}>
        <svg
          ref={svgRef}
          viewBox="0 0 1000 680"
          className="map"
          role="group"
          aria-label="Map of India zooming into the eleven districts of Vidarbha"
          preserveAspectRatio="xMidYMid meet"
        >
          <g className="india-states-layer">
            {mapModel.states.map((feature: any) => {
              const name = String(feature.properties?.name ?? '');
              return (
                <path key={name} d={mapModel.path(feature) ?? ''} className={`st ${name === 'Maharashtra' ? 'mh' : ''}`}>
                  <title>{name}</title>
                </path>
              );
            })}
          </g>

          <g className="vidarbha-district-layer">
            {mapModel.districts.map((feature: any) => {
              const name = String(feature.properties?.name ?? '');
              const isSelected = selected === name;
              return (
                <g
                  key={name}
                  className={`hm-district-hit ${selected && !isSelected ? 'dim' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${name} district`}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(name)}
                  onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect(name);
                    }
                  }}
                >
                  <path d={mapModel.path(feature) ?? ''} className="ds" style={{ fill: isSelected ? '#D69A4B' : '#82B19B' }}>
                    <title>{`${name} · Vidarbha district · Select to explore indicators`}</title>
                  </path>
                </g>
              );
            })}
          </g>

          <g className="vidarbha-focus-frame" opacity={stage === 'india' ? 1 : 0}>
            <rect x={mapModel.focusRect.x} y={mapModel.focusRect.y} width={mapModel.focusRect.width} height={mapModel.focusRect.height} rx="9" />
            <text x={mapModel.focusRect.x + 5} y={mapModel.focusRect.y - 12}>VIDARBHA REGION</text>
          </g>

          <g className="india-state-labels" opacity={stage === 'india' ? 1 : 0}>
            {mapModel.stateLabels.map((label: any) => (
              <text key={label.name} x={label.x} y={label.y}>{label.name}</text>
            ))}
          </g>

          <g
            className="vidarbha-district-labels"
            opacity={stage === 'india' ? 0 : 1}
            style={{
              transition: 'opacity 900ms ease',
              transitionDelay: stage === 'zooming' ? '1500ms' : '0ms',
            }}
          >
            {mapModel.districtLabels.map((label: any) => (
              <g
                key={label.name}
                transform={`translate(${label.x} ${label.y}) scale(${1 / mapModel.zoomFactor})`}
                className="district-label-callout"
              >
                <line x1="0" y1="0" x2={label.dx} y2={label.dy} />
                <g transform={`translate(${label.dx} ${label.dy})`}>
                  <rect x={-label.width / 2} y="-17" width={label.width} height="34" rx="9" />
                  <text x="0" y="1">{label.name}</text>
                </g>
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className="hm-map-foot">
        <span>{stage === 'india' ? 'Starting with the full Indian geography' : stage === 'zooming' ? 'A 3-second journey from India to Vidarbha' : 'All 11 district names are shown · Select any district'}</span>
        <span>India → Maharashtra → Vidarbha</span>
      </div>
    </div>
  );
}

function Kpi({ label, value, detail, tone = 'teal' }: { label: string; value: string; detail?: string; tone?: 'teal' | 'amber' | 'ink' }) {
  return <div className={`kpi kpi-${tone}`}><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>;
}

function TopicCard({ id, title, about, selected }: { id: string; title: string; about: string; selected: string }) {
  const config = TOPIC_METRICS[id];
  const json = useJSON(`/data/via/${config.file}.json`);
  const records = recordsFrom(json);
  const matchingRows = DISTRICTS.map((district) => findDistrictRecord(records, district)).filter(Boolean);

  const getDistrictValue = (district: string) =>
    readMetric(findDistrictRecord(records, district), config.key, config.extra);

  const values = selected ? [getDistrictValue(selected)] : DISTRICTS.map(getDistrictValue).filter(Number.isFinite);
  const value = config.aggregate === 'average'
    ? average(values)
    : values.filter(Number.isFinite).reduce((total, current) => total + current, 0);
  const display = Number.isFinite(value)
    ? config.unit === '₹ cr' ? `₹${numberFormat(value)} cr`
      : config.unit === '%' ? `${numberFormat(value, 1)}%`
        : config.unit === 'km' ? `${numberFormat(value)} km`
          : compact(value)
    : 'Data unavailable';
  const coverage = selected
    ? Number.isFinite(value) ? 'Selected district' : 'No district value'
    : `${matchingRows.length} of 11 district records`;

  return (
    <a className="topic-card" href={`#/${id}`}>
      <div className="topic-card-top">
        <span className="topic-tag">{TOPICS.find(([slug]) => slug === id)?.[3] ?? 'DATA'}</span>
        <span className="topic-arrow">↗</span>
      </div>
      <h3>{title}</h3>
      <p>{about}</p>
      <div className="topic-card-bottom">
        <b>{display}</b>
        <small>{config.label}<br />{config.period} · {coverage}</small>
      </div>
    </a>
  );
}

function OverviewMetrics({ selected }: { selected: string }) {
  const units = useJSON('/data/via/uam_msme_manufacturing_and_service_unit.json');
  const janDhan = useJSON('/data/via/district_wise_pm_jan_dhan_numbers.json');
  const rationCards = useJSON('/data/via/district_wise_collection_of_ration_card_holders.json');
  const roads = useJSON('/data/via/district_wise_road_length.json');

  const unitValue = sumDistrictMetric(units, 'TotalManufacturingUnit', 'TotalServiceUnit', selected);
  const janValue = sumDistrictMetric(janDhan, 'total_accounts_opened', undefined, selected);
  const rationValue = sumDistrictMetric(rationCards, 'total_ration_cards', undefined, selected);
  const roadValue = sumDistrictMetric(roads, 'total_road_length_km', undefined, selected);

  return (
    <>
      <div className="overview-kpis">
        <Kpi
          label={selected ? `${selected} · UAM units` : 'Manufacturing + service units'}
          value={compact(unitValue)}
          detail="UAM extract · 11 Feb 2022"
        />
        <Kpi
          label={selected ? `${selected} · Jan Dhan accounts` : 'Jan Dhan accounts'}
          value={compact(janValue)}
          detail="As on 30 September 2025"
          tone="ink"
        />
        <Kpi
          label={selected ? `${selected} · ration cards` : 'Ration cards recorded'}
          value={compact(rationValue)}
          detail="As on 31 December 2025"
          tone="amber"
        />
        <Kpi
          label={selected ? `${selected} · road length` : 'Recorded road network'}
          value={Number.isFinite(roadValue) ? `${numberFormat(roadValue)} km` : '—'}
          detail="Road length · 2024–25"
        />
      </div>
      <div className="home-coverage" aria-label="Dashboard coverage">
        <div><b>10</b><span>topic dashboards<br />across four themes</span></div>
        <div><b>11</b><span>Vidarbha districts<br />in the district explorer</span></div>
        <div><b>2</b><span>administrative divisions<br />Amravati and Nagpur</span></div>
      </div>
    </>
  );
}

function FeaturedStories({ selected }: { selected: string }) {
  const units = useJSON('/data/via/uam_msme_manufacturing_and_service_unit.json');
  const poverty = useJSON('/data/via/district_wise_multi_dimensional_pverty_index.json');
  const credit = useJSON('/data/via/district_wise_annual_credit_plan.json');

  const unitRecords = recordsFrom(units);
  const povertyRecords = recordsFrom(poverty);
  const creditRecords = recordsFrom(credit);

  const selectedUnits = selected ? findDistrictRecord(unitRecords, selected) : null;
  const regionalManufacturing = sumDistrictMetric(units, 'TotalManufacturingUnit');
  const regionalServices = sumDistrictMetric(units, 'TotalServiceUnit');
  const manufacturing = selected ? toNumber(selectedUnits?.TotalManufacturingUnit) : regionalManufacturing;
  const services = selected ? toNumber(selectedUnits?.TotalServiceUnit) : regionalServices;
  const serviceShare = Number.isFinite(manufacturing) && Number.isFinite(services) && manufacturing + services > 0
    ? services / (manufacturing + services) * 100
    : NaN;

  const povertyRows = selected
    ? [findDistrictRecord(povertyRecords, selected)].filter(Boolean)
    : DISTRICTS.map((district) => findDistrictRecord(povertyRecords, district)).filter(Boolean);
  const nfhs4Values = povertyRows.map((row: any) => toNumber(row?.nfhs4_headcount_ratio_percent)).filter(Number.isFinite);
  const nfhs5Values = povertyRows.map((row: any) => toNumber(row?.nfhs5_headcount_ratio_percent)).filter(Number.isFinite);
  const nfhs4 = average(nfhs4Values);
  const nfhs5 = average(nfhs5Values);
  const povertyDifference = nfhs4 - nfhs5;

  const totalCredit = sumDistrictMetric(credit, 'total_plan');
  const featuredCreditDistrict = selected || 'Nagpur';
  const featuredCredit = toNumber(findDistrictRecord(creditRecords, featuredCreditDistrict)?.total_plan);
  const creditShare = Number.isFinite(featuredCredit) && totalCredit > 0 ? featuredCredit / totalCredit * 100 : NaN;

  const unitValue = Number.isFinite(serviceShare) ? `${numberFormat(serviceShare, 1)}%` : '—';
  const povertyValue = Number.isFinite(nfhs4) && Number.isFinite(nfhs5)
    ? `${numberFormat(nfhs4, 1)}% → ${numberFormat(nfhs5, 1)}%`
    : '—';
  const creditValue = Number.isFinite(creditShare) ? `${numberFormat(creditShare, 1)}%` : '—';

  return (
    <section>
      <div className="hm-section-head">
        <div><span className="eyebrow">READ THE REGION THROUGH ITS NUMBERS</span><h2>Three signals in the data</h2></div>
        <p>{selected ? `A district view for ${selected}. Choose “All Vidarbha” to return to regional comparisons.` : 'Cross-dataset findings with their source periods and calculation basis stated clearly.'}</p>
      </div>
      <div className="story-teasers">
        <a href="#/uam-msme-units" className="story-teaser">
          <span className="teaser-number">01</span>
          <span className="eyebrow">UAM · MANUFACTURING & SERVICES</span>
          <strong className="teaser-stat">{unitValue}</strong>
          <h3>Share of service units</h3>
          <p>{selected
            ? `${numberFormat(services)} service units out of ${numberFormat(manufacturing + services)} combined manufacturing and service units recorded for ${selected}.`
            : `${numberFormat(regionalServices)} service units out of ${numberFormat(regionalManufacturing + regionalServices)} combined recorded units across Vidarbha. February 2022 extract; unit counts are not output or employment.`}</p>
          <span>Explore the unit mix →</span>
        </a>
        <a href="#/multidimensional-poverty" className="story-teaser">
          <span className="teaser-number">02</span>
          <span className="eyebrow">PEOPLE · NFHS-4 TO NFHS-5</span>
          <strong className="teaser-stat">{povertyValue}</strong>
          <h3>Headcount ratio comparison</h3>
          <p>{Number.isFinite(povertyDifference)
            ? `${numberFormat(Math.abs(povertyDifference), 1)} percentage-point ${povertyDifference >= 0 ? 'decrease' : 'increase'}${selected ? ` for ${selected}` : ' in the simple average across 11 districts'}. This is not a population-weighted regional estimate.`
            : 'NFHS-4 and NFHS-5 district headcount ratios are not available for this selection.'}</p>
          <span>Explore poverty indicators →</span>
        </a>
        <a href="#/credit-plan" className="story-teaser">
          <span className="teaser-number">03</span>
          <span className="eyebrow">FINANCE · DISTRICT CREDIT PLAN</span>
          <strong className="teaser-stat">{creditValue}</strong>
          <h3>{selected ? `${selected}’s share of planned credit` : 'Nagpur’s share of planned credit'}</h3>
          <p>{Number.isFinite(featuredCredit) && Number.isFinite(totalCredit)
            ? `${featuredCreditDistrict} accounts for ₹${numberFormat(featuredCredit)} crore of the ₹${numberFormat(totalCredit)} crore Vidarbha total in the 2025–26 district credit plan.`
            : 'The supplied 2025–26 district credit-plan values are not available.'}</p>
          <span>Explore planned credit →</span>
        </a>
      </div>
      <p className="home-period-note">Interpretation note: UAM figures are a February 2022 snapshot; NFHS-4 and NFHS-5 are survey rounds; credit values are planned amounts for 2025–26. These are different measures and periods, not one common time series.</p>
    </section>
  );
}

export default function Home() {
  const [selected, setSelected] = useState('');
  const chooseDistrict = (name: string) => setSelected((current) => current === name ? '' : name);
  const groups = ['ECONOMY', 'PEOPLE', 'INFRASTRUCTURE', 'DEVELOPMENT'];

  return (
    <main className="hm">
      <style>{PAGE_CSS}</style>

      <section className="hm-hero">
        <div className="hm-hero-copy">
          <div className="hm-kicker"><i />BHARATNOMY × VIA · DISTRICT INTELLIGENCE</div>
          <h1>{selected || 'Vidarbha'}, told through its data.</h1>
          <p>A map-first view of Vidarbha built from ten district-level datasets. Explore the economy, households, public infrastructure and human development across all eleven districts — with each figure labelled by its source period.</p>

          <div className="hm-selected">
            <b>{selected || 'All 11 districts'}</b>
            <span>·</span>
            <span>{selected ? `${DIVISION[selected]} division` : 'Amravati and Nagpur divisions'}</span>
            <span>·</span>
            <span>District-level view</span>
          </div>

          <div className="hm-district-chips">
            <button type="button" aria-pressed={!selected} onClick={() => setSelected('')}>All Vidarbha</button>
            {DISTRICTS.map((name) => (
              <button key={name} type="button" aria-pressed={selected === name} onClick={() => setSelected(name)}>{name}</button>
            ))}
          </div>
        </div>

        <div className="hm-map-wrap">
          <IndiaMap selected={selected} onSelect={chooseDistrict} />
        </div>
      </section>

      <OverviewMetrics selected={selected} />

      <FeaturedStories selected={selected} />

      {groups.map((group) => (
        <section key={group}>
          <div className="hm-section-head">
            <div>
              <span className="eyebrow">{group}</span>
              <h2>{group === 'ECONOMY' ? 'How the region works' : group === 'PEOPLE' ? 'How households are served' : group === 'INFRASTRUCTURE' ? 'What supports daily life' : 'A longer view of development'}</h2>
            </div>
            <p>{group === 'ECONOMY' ? 'Establishments, enterprise applications, manufacturing and services, and planned finance.' : group === 'PEOPLE' ? 'Banking access, recorded ration-card categories and multidimensional poverty.' : group === 'INFRASTRUCTURE' ? 'Road networks and district-wise public health facilities.' : 'Historical development indicators with their original reference periods.'}</p>
          </div>
          <div className="topic-grid">
            {TOPICS.filter(([, , , category]) => category === group).map(([id, title, about]) => (
              <TopicCard key={id} id={id} title={title} about={about} selected={selected} />
            ))}
          </div>
        </section>
      ))}

      <p className="home-source-note">
        All homepage metrics and topic-card totals are calculated from the supplied district datasets for the 11 Vidarbha districts, not from the whole of Maharashtra. Source periods differ: some indicators are 2025 records or plans, while UAM data and human-development indicators are historical snapshots. Figures from different periods are not comparable as a growth series. Open each topic page for its source, coverage, definitions and methodology.
      </p>
    </main>
  );
}
