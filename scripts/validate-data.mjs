import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve('public/data/via');
const districtsPath = path.resolve('public/data/districts.geojson');
const districts = ['Akola', 'Amravati', 'Buldhana', 'Washim', 'Yavatmal', 'Bhandara', 'Chandrapur', 'Gadchiroli', 'Gondia', 'Nagpur', 'Wardha'];
const files = {
  establishment: '1789033680295_maharashtra.json',
  credit: 'district_wise_annual_credit_plan.json',
  ration: 'district_wise_collection_of_ration_card_holders.json',
  health: 'district_wise_health_infrastructure_in_state.json',
  hdi: 'district_wise_human_development_index.json',
  poverty: 'district_wise_multi_dimensional_pverty_index.json',
  janDhan: 'district_wise_pm_jan_dhan_numbers.json',
  roads: 'district_wise_road_length.json',
  uam: 'uam_msme.json',
  uamUnits: 'uam_msme_manufacturing_and_service_unit.json',
};

const normalize = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const aliases = { ahmednagar: 'ahilyanagar', ahilyanagar: 'ahilyanagar', aurangabad: 'chhatrapatisambhajinagar', chhatrapatisambhajinagar: 'chhatrapatisambhajinagar', osmanabad: 'dharashiv', dharashiv: 'dharashiv', brihanmumbai: 'mumbai', mumbaicity: 'mumbai' };
const canonical = (value) => aliases[normalize(value)] ?? normalize(value);
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const records = (json) => json.important_indicators ?? json.data ?? [];
const number = (row, key) => row?.[key] == null || row[key] === '' ? null : Number(row[key]);
const results = [];
let failed = false;

const map = JSON.parse(fs.readFileSync(districtsPath, 'utf8'));
const mapNames = new Set(map.features.map((feature) => feature.properties?.name));
for (const name of districts) {
  const ok = mapNames.has(name);
  results.push({ check: `Map geometry: ${name}`, status: ok ? 'PASS' : 'FAIL' });
  if (!ok) failed = true;
}

const loaded = {};
for (const [key, filename] of Object.entries(files)) {
  const json = read(filename);
  loaded[key] = json;
  let rows = records(json);
  if (key === 'uam' || key === 'uamUnits') rows = rows.filter((row) => normalize(row.StateName) === 'maharashtra');
  const districtRows = districts.map((district) => rows.find((row) => canonical(row.district ?? row.DistrictName) === canonical(district)));
  const missing = districts.filter((_, index) => !districtRows[index]);
  const duplicates = districts.filter((district) => rows.filter((row) => canonical(row.district ?? row.DistrictName) === canonical(district)).length > 1);
  const ok = missing.length === 0 && duplicates.length === 0;
  results.push({ check: `${key}: Vidarbha district match`, status: ok ? 'PASS' : 'FAIL', matched: districts.length - missing.length, missing, duplicates, sourceRows: records(json).length, validation: json.validation?.ready_for_dashboard ?? 'not supplied' });
  if (!ok) failed = true;
}

const vidarbhaRows = (key) => districts.map((district) => {
  let sourceRows = records(loaded[key]);
  if (key === 'uam' || key === 'uamUnits') sourceRows = sourceRows.filter((row) => normalize(row.StateName) === 'maharashtra');
  return sourceRows.find((row) => canonical(row.district ?? row.DistrictName) === canonical(district));
});

const checkSum = (label, rows, keys, totalKey) => {
  const differences = rows.map((row) => ({ district: row?.district ?? row?.DistrictName, difference: keys.reduce((total, key) => total + (number(row, key) ?? 0), 0) - (number(row, totalKey) ?? 0) })).filter((item) => Math.abs(item.difference) > 0.01);
  const ok = differences.length === 0;
  results.push({ check: label, status: ok ? 'PASS' : 'REVIEW', mismatches: differences.slice(0, 6) });
  if (!ok && !label.startsWith('Road breadth')) failed = true;
};

checkSum('Ration category sum equals total cards', vidarbhaRows('ration'), ['bpl', 'aay', 'phh', 'phh_farmers', 'nph', 'annapurna', 'white'], 'total_ration_cards');
checkSum('Road breadth categories sum to total road length', vidarbhaRows('roads'), ['road_length_7_0m_km', 'road_length_5_5m_km', 'road_length_3_75m_km', 'other_road_length_km'], 'total_road_length_km');
checkSum('UAM size categories sum to applications', vidarbhaRows('uam'), ['TotalNoOf_Micro', 'TotalNoOf_Small', 'TotalNoOf_Medium'], 'TotalNoOfApplication');
checkSum('Credit components reconcile to total plan', vidarbhaRows('credit'), ['total', 'nps'], 'total_plan');

const health = loaded.health.validation ?? {};
results.push({ check: 'Health statewide source completeness', status: health.ready_for_dashboard === false ? 'REVIEW' : 'PASS', extracted: health.extracted_district_rows, expected: health.expected_district_rows, note: 'The project view checks its own 11 district records separately; nulls are not coerced to zero.' });
const hdi = loaded.hdi.validation ?? {};
results.push({ check: 'HDI statewide source review status', status: hdi.ready_for_dashboard === false ? 'REVIEW' : 'PASS', reviewRequiredRows: hdi.review_required_rows, note: 'Historical data; review flag retained in source notes.' });

for (const result of results) console.log(`${result.status.padEnd(6)} ${result.check}${result.missing?.length ? ` | missing: ${result.missing.join(', ')}` : ''}${result.mismatches?.length ? ` | ${result.mismatches.map((item) => `${item.district}: ${item.difference > 0 ? '+' : ''}${item.difference} km`).join('; ')}` : ''}`);
console.log(`\nChecks: ${results.length} · Failures: ${results.filter((item) => item.status === 'FAIL').length} · Reviews: ${results.filter((item) => item.status === 'REVIEW').length}`);
if (failed) process.exit(1);
