import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { geoArea, geoMercator, geoPath } from 'd3-geo';

/**
 * VIA × Bharatnomy — District Annual Credit Plan
 * Source JSON: public/data/via/district_wise_annual_credit_plan.json
 * Map GeoJSON: public/data/districts.geojson
 * Reporting period: 2025–26 | Unit: ₹ crore
 *
 * Source values are preserved. Derived ratios are calculated only for display.
 * Crop loan is a subset of Total credit and is never added again to plan totals.
 */

const CSS = String.raw`
:root{--cp-ink:#172f2c;--cp-muted:#687a72;--cp-line:#e0e8e2;--cp-paper:#fff;--cp-bg:#f5f8f5;--cp-teal:#167c70;--cp-deep:#173f39;--cp-amber:#d69a4b;--cp-sage:#8aa99a;--cp-blue:#607983;--cp-radius:17px}
*{box-sizing:border-box}
.cp-page{max-width:1420px;margin:0 auto;padding:18px 26px 54px;color:var(--cp-ink);font-family:Geist,Inter,system-ui,sans-serif}
.cp-page button,.cp-page input,.cp-page select{font:inherit}
.cp-page button{cursor:pointer}
.cp-page button:focus-visible,.cp-page input:focus-visible,.cp-page select:focus-visible{outline:3px solid #d69a4b;outline-offset:2px}
.cp-nav{display:flex;gap:5px;align-items:center;overflow:auto;white-space:nowrap;border-bottom:1px solid var(--cp-line);padding:0 0 12px;margin-bottom:24px}
.cp-nav a{font-size:11px;color:#667970;text-decoration:none;padding:8px 10px;border-radius:7px}
.cp-nav a:hover{background:#eaf1ec;color:var(--cp-ink)}
.cp-nav a.active{background:#e2eee8;color:#145d53;font-weight:750}
.cp-nav a:first-child{border-right:1px solid var(--cp-line);border-radius:0;padding-left:0;padding-right:15px;margin-right:5px;font-weight:750;color:var(--cp-ink)}
.cp-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:25px;padding:6px 0 21px}
.cp-kicker,.cp-eyebrow{font-size:9px;letter-spacing:.15em;text-transform:uppercase;font-weight:850;color:var(--cp-teal)}
.cp-hero h1{font:800 clamp(45px,6vw,76px)/.92 Impact,'Arial Narrow',sans-serif;letter-spacing:-.02em;margin:9px 0 11px;color:var(--cp-ink)}
.cp-hero p{font-size:14px;line-height:1.55;color:#50645b;max-width:820px;margin:0}
.cp-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px}
.cp-meta span,.cp-pill{background:#eaf1ec;border:1px solid #dce7df;border-radius:99px;padding:6px 10px;font-size:9px;color:#52675d}
.cp-index{white-space:nowrap;color:#9ba9a1;font-size:9px;letter-spacing:.15em;font-weight:800}
.cp-index strong{font:800 46px/.9 Impact,'Arial Narrow',sans-serif;color:var(--cp-teal);margin-left:7px}
.cp-index small{font:600 14px Geist,sans-serif;color:#9ba9a1}
.cp-filter{display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap;padding:13px;background:#fff;border:1px solid var(--cp-line);border-radius:13px;margin:0 0 14px;box-shadow:0 4px 18px #183b3008}
.cp-filter label{display:grid;gap:5px;min-width:125px}
.cp-filter label>span{font-size:8px;letter-spacing:.1em;text-transform:uppercase;color:#718279;font-weight:850}
.cp-filter select,.cp-search-input{border:1px solid #dce5de;background:#fbfcfa;color:#29483e;border-radius:8px;padding:9px 10px;font-size:10px;min-width:130px}
.cp-search{position:relative;flex:1;min-width:190px}
.cp-search input{width:100%;min-width:170px;border:1px solid #dce5de;background:#fbfcfa;color:#29483e;border-radius:8px;padding:9px 10px;font-size:10px}
.cp-suggestions{position:absolute;z-index:30;top:calc(100% + 4px);left:0;right:0;max-height:190px;overflow:auto;background:#fff;border:1px solid #dce5de;border-radius:9px;padding:5px;box-shadow:0 12px 30px #183b3020}
.cp-suggestions button{display:block;width:100%;text-align:left;border:0;background:transparent;border-radius:6px;padding:8px;font-size:10px;color:#29483e}
.cp-suggestions button:hover{background:#edf4ef}
.cp-reset,.cp-btn{border:1px solid #d5e1d9;background:#f5f9f6;color:#34584b;border-radius:8px;padding:9px 12px;font-size:10px;font-weight:750}
.cp-reset:hover,.cp-btn:hover{background:#e9f2ec;border-color:#9dbbaa}
.cp-btn.primary{background:var(--cp-deep);border-color:var(--cp-deep);color:#fff}
.cp-btn.primary:hover{background:#24564e}
.cp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 15px}
.cp-kpi{background:#fff;border:1px solid var(--cp-line);border-radius:13px;padding:14px 16px;min-width:0;min-height:100px;display:flex;flex-direction:column;gap:4px}
.cp-kpi span{font-size:9px;font-weight:750;color:#72837a}
.cp-kpi strong{font:800 clamp(22px,2.1vw,30px)/1.08 Impact,'Arial Narrow',sans-serif;color:var(--cp-deep);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-kpi small{font-size:9px;color:#89978f;line-height:1.4}
.cp-kpi.amber strong{color:#a87434}.cp-kpi.ink strong{color:var(--cp-ink)}.cp-kpi.sage strong{color:#477363}
.cp-grid-hero{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(300px,.88fr);gap:14px;margin-bottom:15px;align-items:stretch}
.cp-card{background:#fff;border:1px solid var(--cp-line);border-radius:var(--cp-radius);padding:20px;min-width:0;box-shadow:0 5px 22px #183b3007}
.cp-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:15px}
.cp-card-head h2{font:800 28px/1 Impact,'Arial Narrow',sans-serif;margin:6px 0 7px;color:var(--cp-ink)}
.cp-card-head p{font-size:10px;line-height:1.55;color:#728178;margin:0;max-width:620px}
.cp-head-right{white-space:nowrap}
.cp-select{border:1px solid #dce5de;background:#fbfcfa;border-radius:8px;padding:8px 10px;font-size:10px;color:#29483e;max-width:100%}
.cp-segmented{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 12px}
.cp-segmented button{border:1px solid #dce5de;background:#fff;color:#607168;border-radius:99px;padding:6px 10px;font-size:9px}
.cp-segmented button[aria-pressed=true]{background:var(--cp-deep);border-color:var(--cp-deep);color:#fff}
.cp-rank-list{display:grid;gap:4px}
.cp-rank-row{display:grid;grid-template-columns:22px 86px minmax(60px,1fr) 93px;align-items:center;gap:9px;width:100%;padding:6px 5px;border:1px solid transparent;border-radius:8px;text-align:left;background:transparent;color:var(--cp-ink)}
.cp-rank-row:hover,.cp-rank-row.selected{background:#f0f6f2;border-color:#d4e5da}
.cp-rank-num{font:500 9px 'Geist Mono',monospace;color:#9ba9a1}
.cp-rank-name{font-size:10px;font-weight:750;white-space:nowrap}
.cp-track{height:11px;border-radius:99px;background:#edf2ee;overflow:hidden}
.cp-track i{display:block;height:100%;border-radius:99px;background:var(--cp-teal);min-width:2px;transition:width .45s}
.cp-rank-val{font:500 9px 'Geist Mono',monospace;text-align:right;color:#42584e;white-space:nowrap}
.cp-foot{display:flex;justify-content:space-between;gap:10px;border-top:1px solid #edf1ee;padding-top:9px;margin-top:10px;font-size:8px;color:#89978f}
.cp-story-hero{background:#173f39;color:#fff;border-color:#173f39;display:flex;flex-direction:column}
.cp-story-hero .cp-eyebrow{color:#a8d2c4}
.cp-story-hero h2{font:800 34px/1 Impact,'Arial Narrow',sans-serif;margin:9px 0 12px;color:#fff}
.cp-story-hero p{font-size:11px;line-height:1.65;color:#d8e7df;margin:0 0 9px}
.cp-story-hero strong{color:#fff}
.cp-story-metric{display:flex;align-items:center;gap:13px;border-top:1px solid #49645c;border-bottom:1px solid #49645c;padding:13px 0;margin:9px 0 12px}
.cp-story-metric strong{font:800 34px/1 Impact,'Arial Narrow',sans-serif;color:#e0bd83;white-space:nowrap}
.cp-story-metric span{font-size:9px;line-height:1.45;color:#c1d4ca}
.cp-story-foot{margin-top:auto;background:#f1f6f1;color:#345349;border-radius:9px;padding:11px 12px}
.cp-story-foot b{display:block;font-size:9px;margin-bottom:4px}
.cp-story-foot span{font-size:9px;line-height:1.5;display:block}
.cp-map-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr);gap:14px;margin-bottom:20px}
.cp-map-controls{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:-2px 0 9px}
.cp-map-controls span{font-size:9px;color:#73847a}
.cp-map{display:block;width:100%;height:auto;max-height:400px;overflow:visible}
.cp-map-district{cursor:pointer;outline:none}
.cp-map-district path{stroke:#fff;stroke-width:2;vector-effect:non-scaling-stroke;transition:fill .25s,stroke .2s}
.cp-map-district:hover path,.cp-map-district:focus path,.cp-map-district.selected path{stroke:#173f39;stroke-width:3}
.cp-map-district text{font:700 9px Geist,Inter,sans-serif;text-anchor:middle;fill:#1f3b32;stroke:#fff;stroke-width:3;paint-order:stroke;pointer-events:none}
.cp-map-legend{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:8px;color:#839188;border-top:1px solid #edf1ee;padding-top:9px;margin-top:3px}
.cp-gradient{height:8px;flex:1;max-width:190px;border-radius:99px;background:linear-gradient(90deg,#e8f1ec,#167c70)}
.cp-profile{background:#f0f5f1;border-color:#e0e9e2}
.cp-profile-top{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:7px 0 14px}
.cp-profile-top h2{font:800 36px/1 Impact,'Arial Narrow',sans-serif;margin:0}
.cp-profile-top span{font-size:8px;background:#fff;border:1px solid #dce7df;border-radius:99px;padding:6px 8px;color:#718078}
.cp-profile-focus{background:#173f39;color:#fff;border-radius:11px;padding:13px 14px}
.cp-profile-focus small{display:block;color:#b8d1c6;font-size:8px}
.cp-profile-focus strong{display:block;font:800 30px/1.1 Impact,'Arial Narrow',sans-serif;margin:4px 0}
.cp-profile-focus span{font-size:9px;color:#c1d7cc}
.cp-profile-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:13px 0}
.cp-profile-grid div{border-bottom:1px solid #d9e3dc;padding:0 0 8px}
.cp-profile-grid span{display:block;font-size:8px;color:#718179;margin-bottom:3px}
.cp-profile-grid b{font-size:12px;color:var(--cp-ink)}
.cp-profile-note{font-size:9px;line-height:1.55;color:#718078;margin:0}
.cp-section{margin:24px 0 30px}
.cp-section-intro{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:13px}
.cp-section-intro h2{font:800 35px/1 Impact,'Arial Narrow',sans-serif;margin:6px 0 0;color:var(--cp-ink)}
.cp-section-intro p{font-size:10px;line-height:1.5;color:#77867e;max-width:480px;margin:0}
.cp-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch}
.cp-legend{display:flex;gap:13px;flex-wrap:wrap;margin:0 0 11px}
.cp-legend span{display:inline-flex;align-items:center;gap:5px;font-size:8px;color:#718078}
.cp-legend i{width:9px;height:9px;border-radius:3px;display:inline-block}
.cp-contrib-list{display:grid;gap:8px}
.cp-contrib-row{display:grid;grid-template-columns:78px minmax(55px,1fr) 62px;gap:9px;align-items:center}
.cp-contrib-row label{font-size:9px;font-weight:700;color:#4f6258}
.cp-contrib-track{height:12px;background:#edf2ee;border-radius:99px;overflow:hidden;display:flex}
.cp-contrib-track i{height:100%;display:block}
.cp-contrib-value{text-align:right;font:500 9px 'Geist Mono',monospace;color:#52665c}
.cp-mix-list{display:grid;gap:8px}
.cp-mix-row{display:grid;grid-template-columns:79px minmax(60px,1fr) 80px;align-items:center;gap:8px;width:100%;padding:6px 5px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left;color:var(--cp-ink)}
.cp-mix-row:hover,.cp-mix-row.selected{background:#f0f6f2;border-color:#d4e5da}
.cp-mix-name{font-size:9px;font-weight:750}
.cp-mix-track{height:13px;border-radius:99px;overflow:hidden;background:#edf2ee}
.cp-mix-track i{height:100%;display:block;border-radius:99px}
.cp-mix-value{font:500 8px 'Geist Mono',monospace;text-align:right;color:#5d7066;white-space:nowrap}
.cp-lollipop-list{display:grid;gap:5px}
.cp-lollipop{display:grid;grid-template-columns:20px 82px minmax(50px,1fr) 58px;gap:8px;align-items:center;width:100%;padding:6px 5px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left;color:var(--cp-ink)}
.cp-lollipop:hover,.cp-lollipop.selected{background:#f0f6f2;border-color:#d4e5da}
.cp-lolli-track{height:20px;position:relative}
.cp-lolli-track:before{content:"";position:absolute;left:0;right:0;top:9px;height:1px;background:#dfe8e1}
.cp-lolli-track i{position:absolute;left:0;top:8px;height:3px;background:#a5c2b4;border-radius:99px}
.cp-lolli-track i:after{content:"";position:absolute;right:-5px;top:-3px;width:9px;height:9px;background:var(--cp-teal);border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px var(--cp-teal)}
.cp-lolli-value{font:500 8px 'Geist Mono',monospace;text-align:right;color:#52665c}
.cp-group-list{display:grid;gap:10px}
.cp-group-row{border:1px solid #e6ede7;border-radius:10px;padding:10px;background:#fcfdfb}
.cp-group-title{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:9px;font-weight:800;margin-bottom:7px}
.cp-group-title small{font-size:8px;color:#839188;font-weight:500}
.cp-group-line{display:grid;grid-template-columns:88px minmax(45px,1fr) 75px;gap:8px;align-items:center;margin:5px 0}
.cp-group-line label{font-size:8px;color:#697b71}
.cp-group-line .cp-track{height:8px}
.cp-group-line b{font:500 8px 'Geist Mono',monospace;text-align:right;color:#52665c}
.cp-division{display:grid;gap:12px}
.cp-division-row{display:grid;grid-template-columns:95px minmax(60px,1fr) 88px;gap:10px;align-items:center}
.cp-division-row strong{font-size:10px}.cp-division-row strong small{display:block;font-size:7px;line-height:1.35;color:#849188;font-weight:500;margin-top:3px}
.cp-division-track{height:18px;background:#edf2ee;border-radius:99px;overflow:hidden}
.cp-division-track i{height:100%;display:block;border-radius:99px;background:var(--cp-teal)}
.cp-division-row b{font:500 9px 'Geist Mono',monospace;text-align:right}
.cp-division-foot{font-size:8px;color:#87948c;line-height:1.5;margin-top:10px}
.cp-scatter{height:290px;position:relative;margin:8px 8px 27px 30px;border-left:1px solid #ccd8d0;border-bottom:1px solid #ccd8d0;background:linear-gradient(90deg,transparent 49.7%,#edf1ee 50%,transparent 50.3%),linear-gradient(180deg,transparent 49.7%,#edf1ee 50%,transparent 50.3%)}
.cp-scatter .vmedian,.cp-scatter .hmedian{position:absolute;border-color:#d69a4b;border-style:dashed;z-index:1;pointer-events:none}
.cp-scatter .vmedian{top:0;bottom:0;border-left:1px dashed #d69a4b}
.cp-scatter .hmedian{left:0;right:0;border-top:1px dashed #d69a4b}
.cp-quadrant{position:absolute;font-size:7px;line-height:1.25;letter-spacing:.06em;text-transform:uppercase;font-weight:800;color:#9aa79f;pointer-events:none;max-width:42%}
.cp-quadrant.tl{top:4px;left:5px}.cp-quadrant.tr{top:4px;right:5px;text-align:right}.cp-quadrant.bl{bottom:4px;left:5px}.cp-quadrant.br{bottom:4px;right:5px;text-align:right}
.cp-dot{position:absolute;z-index:2;transform:translate(-50%,50%);border:2px solid #fff;border-radius:50%;background:var(--cp-teal);box-shadow:0 2px 8px #173f3930;color:#fff;font-size:7px;font-weight:800;display:grid;place-items:center;padding:0;transition:transform .15s,background .15s}
.cp-dot:hover,.cp-dot.selected{background:var(--cp-amber);transform:translate(-50%,50%) scale(1.25)}
.cp-axis{font-size:8px;color:#738279;text-align:center;margin-top:6px}
.cp-yaxis{position:absolute;left:-26px;top:50%;transform:translateY(-50%) rotate(-90deg);font-size:8px;color:#738279;white-space:nowrap}
.cp-guided{background:#173f39;border:1px solid #173f39;border-radius:16px;padding:20px;color:#fff;margin:14px 0 20px}
.cp-guided .cp-eyebrow{color:#abd4c6}
.cp-guided h3{font:800 30px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 10px}
.cp-guided p{font-size:11px;line-height:1.65;color:#deebe4;max-width:850px;margin:0}
.cp-guided-progress{height:4px;border-radius:99px;background:#49675e;overflow:hidden;margin:15px 0}
.cp-guided-progress i{height:100%;display:block;background:#dfbd83;transition:width .3s}
.cp-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.cp-guided-actions>span{font-size:8px;color:#c1d6cb}
.cp-guided-actions .cp-btn{background:#f8fbf8;color:#173f39;border-color:#f8fbf8}
.cp-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}
.cp-story-item{background:#fff;border:1px solid var(--cp-line);border-radius:13px;padding:15px;min-width:0}
.cp-story-item .num{font:800 28px/1 Impact,'Arial Narrow',sans-serif;color:#a5bdae}
.cp-story-item h3{font:800 22px/1 Impact,'Arial Narrow',sans-serif;margin:7px 0;color:var(--cp-ink)}
.cp-story-item b{font:800 21px/1 Impact,'Arial Narrow',sans-serif;color:var(--cp-teal);display:block;margin:8px 0}
.cp-story-item p{font-size:9px;line-height:1.55;color:#728178;margin:0}
.cp-compare-picker{display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 13px}
.cp-compare-picker button{border:1px solid #dce5de;background:#fff;color:#607168;border-radius:99px;padding:6px 9px;font-size:8px}
.cp-compare-picker button[aria-pressed=true]{background:var(--cp-deep);border-color:var(--cp-deep);color:#fff}
.cp-table-wrap{overflow:auto;border:1px solid #e6ece7;border-radius:10px}
.cp-table{width:100%;border-collapse:collapse;min-width:720px;font-size:9px}
.cp-table th,.cp-table td{border-bottom:1px solid #e8ede9;padding:9px 10px;text-align:right;white-space:nowrap}
.cp-table th{background:#f6f9f6;color:#6d7d74;font-size:8px}
.cp-table th:first-child,.cp-table td:first-child{text-align:left;font-weight:750}
.cp-table tbody tr:hover{background:#f4f8f4}
.cp-table th button{border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer}
.cp-table th button:hover{color:var(--cp-teal)}
.cp-sort{color:var(--cp-teal);padding-left:3px}
.cp-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:5px 0 12px}
.cp-toolbar input,.cp-toolbar select{border:1px solid #dce5de;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:9px}
.cp-toolbar input{flex:1;min-width:190px}
.cp-toolbar small{font-size:8px;color:#839188;margin-left:auto}
.cp-source{background:#fff;border:1px solid var(--cp-line);border-radius:12px;padding:14px 16px;margin:22px 0 17px}
.cp-source summary{font-size:10px;font-weight:800;color:#4e6258;cursor:pointer}
.cp-source-content{padding-top:10px;font-size:9px;line-height:1.65;color:#78867e}
.cp-source-content p{margin:5px 0}
.cp-source-content b{color:#455b50}
.cp-footer{display:flex;justify-content:space-between;gap:10px;padding:15px 2px;border-top:1px solid var(--cp-line);font-size:8px;color:#87948c}
.cp-footer a{text-decoration:none;color:#48665a;font-weight:750}
.cp-note{font-size:8px;line-height:1.55;color:#849188;margin-top:9px}
.cp-empty{padding:18px;text-align:center;color:#839188;font-size:10px;background:#f8faf8;border:1px dashed #dce5de;border-radius:9px}
@media(max-width:1050px){.cp-grid-hero,.cp-map-grid{grid-template-columns:1fr 1fr}.cp-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:800px){.cp-page{padding:15px 16px 42px}.cp-hero{align-items:flex-start}.cp-index{display:none}.cp-grid-hero,.cp-map-grid,.cp-two-col{grid-template-columns:1fr}.cp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.cp-section-intro{align-items:flex-start;flex-direction:column}.cp-section-intro p{max-width:650px}}
@media(max-width:560px){.cp-page{padding:12px 12px 36px}.cp-hero h1{font-size:52px}.cp-hero p{font-size:12px}.cp-filter{padding:10px;gap:8px}.cp-filter label{flex:1;min-width:calc(50% - 8px)}.cp-filter select{width:100%;min-width:0}.cp-search{min-width:100%;flex:none}.cp-reset{flex:1}.cp-card{padding:15px;border-radius:14px}.cp-card-head h2{font-size:25px}.cp-rank-row{grid-template-columns:18px 64px minmax(35px,1fr) 65px;gap:5px;padding:5px 2px}.cp-rank-name,.cp-rank-val{font-size:8px}.cp-kpi{padding:11px;min-height:88px}.cp-kpi strong{font-size:23px}.cp-profile-top{align-items:flex-start;flex-direction:column}.cp-profile-top h2{font-size:32px}.cp-mix-row{grid-template-columns:66px minmax(35px,1fr) 62px;gap:5px}.cp-mix-name,.cp-mix-value{font-size:7px}.cp-lollipop{grid-template-columns:16px 64px minmax(35px,1fr) 48px;gap:5px;padding:5px 2px}.cp-lollipop .cp-rank-name,.cp-lolli-value{font-size:7px}.cp-group-line{grid-template-columns:72px minmax(35px,1fr) 60px;gap:5px}.cp-group-line label,.cp-group-line b{font-size:7px}.cp-division-row{grid-template-columns:75px minmax(45px,1fr) 68px;gap:6px}.cp-division-row strong,.cp-division-row b{font-size:8px}.cp-scatter{height:230px;margin-left:27px}.cp-story-grid{grid-template-columns:1fr}.cp-guided{padding:15px}.cp-guided h3{font-size:26px}.cp-footer{flex-direction:column}.cp-table{min-width:670px}}
@media(prefers-reduced-motion:reduce){.cp-page *{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;

const DISTRICTS = ['Akola','Amravati','Buldhana','Washim','Yavatmal','Bhandara','Chandrapur','Gadchiroli','Gondia','Nagpur','Wardha'] as const;
type District = typeof DISTRICTS[number];
type Division = 'Amravati' | 'Nagpur';
type MetricKey = 'total_plan'|'total'|'total_credit'|'crop_loan'|'nfs'|'ops'|'nps'|'plan_share'|'crop_share'|'priority_share'|'nps_share';
type CreditRecord = {
  district: District;
  total_credit: number;
  crop_loan: number;
  nfs: number;
  ops: number;
  total: number;
  nps: number;
  total_plan: number;
  plan_share: number;
  crop_share: number;
  priority_share: number;
  nps_share: number;
  division: Division;
};
type GeoFeature = any;

const DIVISION: Record<District, Division> = {
  Akola:'Amravati',Amravati:'Amravati',Buldhana:'Amravati',Washim:'Amravati',Yavatmal:'Amravati',
  Bhandara:'Nagpur',Chandrapur:'Nagpur',Gadchiroli:'Nagpur',Gondia:'Nagpur',Nagpur:'Nagpur',Wardha:'Nagpur'
};
const COLORS: Record<string,string> = {
  total_credit:'#167c70', nfs:'#7ca99a', ops:'#d69a4b', nps:'#607983',
};
const COMPONENTS: {key:'total_credit'|'nfs'|'ops'|'nps';label:string;color:string}[] = [
  {key:'total_credit',label:'Agriculture & allied',color:COLORS.total_credit},
  {key:'nfs',label:'NFS',color:COLORS.nfs},
  {key:'ops',label:'OPS',color:COLORS.ops},
  {key:'nps',label:'NPS',color:COLORS.nps},
];
const METRICS: {key:MetricKey;label:string;kind:'money'|'percent';hint:string}[] = [
  {key:'total_plan',label:'Total Plan',kind:'money',hint:'Full annual district plan'},
  {key:'total',label:'Priority sector total',kind:'money',hint:'Agriculture & allied + NFS + OPS'},
  {key:'total_credit',label:'Agriculture & allied credit',kind:'money',hint:'Total credit under agriculture & allied activities'},
  {key:'crop_loan',label:'Crop loan',kind:'money',hint:'Included within Total credit'},
  {key:'nfs',label:'NFS',kind:'money',hint:'Source category NFS'},
  {key:'ops',label:'OPS',kind:'money',hint:'Source category OPS'},
  {key:'nps',label:'NPS',kind:'money',hint:'Non-priority sector category'},
  {key:'plan_share',label:'Share of Vidarbha plan',kind:'percent',hint:'District total plan ÷ Vidarbha total plan'},
  {key:'crop_share',label:'Crop loan share',kind:'percent',hint:'Crop loan ÷ agriculture & allied total credit'},
  {key:'priority_share',label:'Priority sector share',kind:'percent',hint:'Priority sector total ÷ total plan'},
  {key:'nps_share',label:'NPS share',kind:'percent',hint:'NPS ÷ total plan'},
];

const fmt = (n:number, d=0) => Number.isFinite(n) ? n.toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}) : '—';
const money = (n:number) => Number.isFinite(n) ? `₹${fmt(n)} cr` : '—';
const pct = (n:number) => Number.isFinite(n) ? `${fmt(n,1)}%` : '—';
const sum = (values:number[]) => values.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0);
const median = (values:number[]) => {
  const clean=values.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!clean.length)return NaN;
  const mid=Math.floor(clean.length/2);
  return clean.length%2?clean[mid]:(clean[mid-1]+clean[mid])/2;
};
const norm = (v:unknown) => String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const ALIASES:Record<string,string> = {
  ahmednagar:'ahilyanagar',ahilyanagar:'ahilyanagar',
  aurangabad:'chhatrapatisambhajinagar',chhatrapatisambhajinagar:'chhatrapatisambhajinagar',
  osmanabad:'dharashiv',dharashiv:'dharashiv',
  nandedwaghala:'nanded'
};
const canon=(v:unknown)=>ALIASES[norm(v)]??norm(v);
const findRecord=(records:any[],district:string)=>records.find((r)=>canon(r?.district??r?.DistrictName)===canon(district));
const number=(v:unknown)=>v===null||v===undefined||v===''?NaN:Number(v);
const makeRow=(record:any,name:District):CreditRecord=>{
  const total_credit=number(record?.total_credit),crop_loan=number(record?.crop_loan),nfs=number(record?.nfs),ops=number(record?.ops),total=number(record?.total),nps=number(record?.nps),total_plan=number(record?.total_plan);
  return {
    district:name,total_credit,crop_loan,nfs,ops,total,nps,total_plan,
    plan_share:NaN,
    crop_share:total_credit>0?crop_loan/total_credit*100:NaN,
    priority_share:total_plan>0?total/total_plan*100:NaN,
    nps_share:total_plan>0?nps/total_plan*100:NaN,
    division:DIVISION[name]
  };
};
const metricValue=(r:CreditRecord,key:MetricKey)=>r[key];
const metricMeta=(key:MetricKey)=>METRICS.find((m)=>m.key===key)!;
const metricFormat=(key:MetricKey,value:number)=>metricMeta(key).kind==='percent'?pct(value):money(value);
const fixFeature=(feature:GeoFeature):GeoFeature=>{
  if(geoArea(feature)<2*Math.PI)return feature;
  const g=feature.geometry,rev=(coords:any[])=>coords.map((ring:any[])=>[...ring].reverse());
  return {...feature,geometry:{...g,coordinates:g.type==='Polygon'?rev(g.coordinates):g.coordinates.map(rev)}};
};
function useJSON(url:string){
  const [data,setData]=useState<any>(null);
  const [error,setError]=useState<string|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    setData(null);setError(null);
    fetch(url,{signal:controller.signal})
      .then((response)=>{if(!response.ok)throw new Error(`Could not load ${url} (${response.status})`);return response.json();})
      .then(setData)
      .catch((reason:unknown)=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Unable to load data');});
    return()=>controller.abort();
  },[url]);
  return {data,error};
}

export default function Page(){
  const {data:json,error:dataError}=useJSON('/data/via/district_wise_annual_credit_plan.json');
  const {data:geo,error:geoError}=useJSON('/data/districts.geojson');

  const [division,setDivision]=useState<'All'|Division>('All');
  const [selected,setSelected]=useState<string>('');
  const [districtQuery,setDistrictQuery]=useState('');
  const [suggestionsOpen,setSuggestionsOpen]=useState(false);
  const [rankMetric,setRankMetric]=useState<MetricKey>('total_plan');
  const [mapMetric,setMapMetric]=useState<MetricKey>('total_plan');
  const [rankMode,setRankMode]=useState<'All'|'Top 5'|'Bottom 5'>('All');
  const [compare,setCompare]=useState<string[]>(['Nagpur','Amravati']);
  const [storyStep,setStoryStep]=useState(0);
  const [explorerSearch,setExplorerSearch]=useState('');
  const [explorerFilter,setExplorerFilter]=useState('All indicators');
  const [sortKey,setSortKey]=useState<MetricKey>('total_plan');
  const [sortDir,setSortDir]=useState<'asc'|'desc'>('desc');

  const sourceRows=(json?.data??[]) as any[];
  const allRows=useMemo(()=>{const base=DISTRICTS.map((name)=>makeRow(findRecord(sourceRows,name),name));const grand=sum(base.map((r)=>r.total_plan));return base.map((r)=>({...r,plan_share:grand>0?r.total_plan/grand*100:NaN}));},[json]);
  const rows=useMemo(()=>allRows.filter((r)=>division==='All'||r.division===division),[allRows,division]);
  const focus=rows.find((r)=>r.district===selected)??rows.find((r)=>r.district==='Nagpur')??rows[0];
  const rankedAll=useMemo(()=>[...rows].filter((r)=>Number.isFinite(metricValue(r,rankMetric))).sort((a,b)=>metricValue(b,rankMetric)-metricValue(a,rankMetric)),[rows,rankMetric]);
  const ranked=rankMode==='Top 5'?rankedAll.slice(0,5):rankMode==='Bottom 5'?[...rankedAll].reverse().slice(0,5):rankedAll;
  const rankMax=Math.max(1,...rankedAll.map((r)=>metricValue(r,rankMetric)));
  const visibleForSummary=selected?rows.filter((r)=>r.district===selected):rows;
  const scope=visibleForSummary.length?visibleForSummary:rows;
  const totals=useMemo(()=>({
    total_credit:sum(scope.map((r)=>r.total_credit)),crop_loan:sum(scope.map((r)=>r.crop_loan)),nfs:sum(scope.map((r)=>r.nfs)),ops:sum(scope.map((r)=>r.ops)),total:sum(scope.map((r)=>r.total)),nps:sum(scope.map((r)=>r.nps)),total_plan:sum(scope.map((r)=>r.total_plan))
  }),[scope]);
  const cropShare=totals.total_credit>0?totals.crop_loan/totals.total_credit*100:NaN;
  const priorityShare=totals.total_plan>0?totals.total/totals.total_plan*100:NaN;
  const npsShare=totals.total_plan>0?totals.nps/totals.total_plan*100:NaN;
  const planRanked=[...rows].filter((r)=>Number.isFinite(r.total_plan)).sort((a,b)=>b.total_plan-a.total_plan);
  const planLeader=planRanked[0];
  const leadShare=planLeader&&sum(rows.map((r)=>r.total_plan))>0?planLeader.total_plan/sum(rows.map((r)=>r.total_plan))*100:NaN;
  const topFour=planRanked.slice(0,4);
  const topFourShare=sum(topFour.map((r)=>r.total_plan))/(sum(rows.map((r)=>r.total_plan))||1)*100;

  const mapData=useMemo(()=>{
    if(!geo?.features?.length)return [];
    const set=new Set(DISTRICTS.map(canon));
    const features=(geo.features as GeoFeature[]).map(fixFeature).filter((f)=>{
      const p=f.properties??{};
      const name=p.name??p.district??p.district_name??p.DISTRICT??p.NAME_2??'';
      return set.has(canon(name));
    });
    if(!features.length)return [];
    const collection={type:'FeatureCollection',features} as any;
    const projection=geoMercator().fitSize([660,430],collection);
    const path=geoPath(projection);
    return features.map((feature)=>{
      const p=feature.properties??{};
      const rawName=p.name??p.district??p.district_name??p.DISTRICT??p.NAME_2??'';
      const district=DISTRICTS.find((d)=>canon(d)===canon(rawName))??String(rawName);
      const centroid=path.centroid(feature);
      return {district,d: path(feature)??'',cx:centroid[0],cy:centroid[1]};
    }).filter((f)=>Boolean(f.d));
  },[geo]);

  const mapVals=rows.map((r)=>metricValue(r,mapMetric)).filter(Number.isFinite);
  const mapMax=Math.max(1,...mapVals);
  const mapMin=Math.min(0,...mapVals);
  const fillFor=(r:CreditRecord|undefined)=>{
    if(!r||!Number.isFinite(metricValue(r,mapMetric)))return '#edf1ee';
    const ratio=(metricValue(r,mapMetric)-mapMin)/(mapMax-mapMin||1);
    return `rgba(22,124,112,${0.12+ratio*0.76})`;
  };

  const suggestions=DISTRICTS.filter((name)=>rows.some((r)=>r.district===name)&&name.toLowerCase().includes(districtQuery.toLowerCase()));
  const chooseDistrict=(name:string)=>{
    setSelected(name);setDistrictQuery(name);setSuggestionsOpen(false);
  };
  const reset=()=>{
    setDivision('All');setSelected('');setDistrictQuery('');setSuggestionsOpen(false);
    setRankMetric('total_plan');setMapMetric('total_plan');setRankMode('All');
    setCompare([]);setStoryStep(0);
  };
  const toggleCompare=(name:string)=>{
    setCompare((current)=>current.includes(name)?current.filter((v)=>v!==name):current.length<3?[...current,name]:current);
  };

  const divisionTotals=(['Amravati','Nagpur'] as Division[]).map((name)=>{
    const set=allRows.filter((r)=>r.division===name);
    return {name,count:set.length,plan:sum(set.map((r)=>r.total_plan)),priority:sum(set.map((r)=>r.total)),nps:sum(set.map((r)=>r.nps))};
  });
  const divisionMax=Math.max(1,...divisionTotals.map((d)=>d.plan));

  const cropSorted=[...rows].filter((r)=>Number.isFinite(r.crop_share)).sort((a,b)=>b.crop_share-a.crop_share);
  const scatterRows=rows.filter((r)=>Number.isFinite(r.total_plan)&&Number.isFinite(r.nps_share));
  const medX=median(scatterRows.map((r)=>r.total_plan)),medY=median(scatterRows.map((r)=>r.nps_share));
  const xMin=Math.min(0,...scatterRows.map((r)=>r.total_plan)),xMax=Math.max(1,...scatterRows.map((r)=>r.total_plan));
  const yMin=Math.min(0,...scatterRows.map((r)=>r.nps_share)),yMax=Math.max(1,...scatterRows.map((r)=>r.nps_share));
  const xMedianPos=5+(medX-xMin)/(xMax-xMin||1)*90;
  const yMedianPos=5+(medY-yMin)/(yMax-yMin||1)*90;

  const storySteps=[
    {label:'The size of the plan',title:'Start with the overall envelope',body:`Across ${rows.length} district${rows.length===1?'':'s'} in the active view, the 2025–26 annual credit plan totals ${money(sum(rows.map((r)=>r.total_plan)))}. This is a planning target, not a measure of loans actually disbursed or used.`},
    {label:'Where it is concentrated',title:`${planLeader?.district??'District'} is the largest plan`,body:`${planLeader?.district??'The leading district'} accounts for ${pct(leadShare)} of the displayed district total. The four largest districts together account for ${pct(topFourShare)}. This shows the geography of the plan, not household access or credit uptake.`},
    {label:'Priority vs non-priority',title:'Two broad parts of the plan',body:`Priority sector totals ${money(sum(rows.map((r)=>r.total)))} (${pct(sum(rows.map((r)=>r.total))/(sum(rows.map((r)=>r.total_plan))||1)*100)}), while NPS totals ${money(sum(rows.map((r)=>r.nps)))} (${pct(sum(rows.map((r)=>r.nps))/(sum(rows.map((r)=>r.total_plan))||1)*100)}).`},
    {label:'Components',title:'Priority sector combines three source categories',body:`Within the overall plan, NFS contributes ${money(sum(rows.map((r)=>r.nfs)))}; Agriculture & allied total credit contributes ${money(sum(rows.map((r)=>r.total_credit)))}; OPS contributes ${money(sum(rows.map((r)=>r.ops)))}. These source categories combine into the priority-sector total.`},
    {label:'Crop loan',title:'Crop lending is a subset, not an extra sector',body:`Crop loan totals ${money(sum(rows.map((r)=>r.crop_loan)))} or ${pct(sum(rows.map((r)=>r.crop_loan))/(sum(rows.map((r)=>r.total_credit))||1)*100)} of Agriculture & allied total credit. It is already included in Total credit and is not added again to Total Plan.`},
    {label:'Regional lens',title:'Nagpur division has the larger aggregate plan',body:`Nagpur division totals ${money(divisionTotals[1].plan)} across ${divisionTotals[1].count} districts; Amravati division totals ${money(divisionTotals[0].plan)} across ${divisionTotals[0].count}. These are raw regional totals; the divisions contain different numbers of districts.`}
  ];

  const explorerRows=useMemo(()=>{
    let result=rows.filter((r)=>!explorerSearch||r.district.toLowerCase().includes(explorerSearch.toLowerCase()));
    if(explorerFilter==='Priority share above 60%')result=result.filter((r)=>r.priority_share>60);
    if(explorerFilter==='NPS share above 40%')result=result.filter((r)=>r.nps_share>40);
    if(explorerFilter==='Crop loan share above 50%')result=result.filter((r)=>r.crop_share>50);
    if(explorerFilter==='Plan above district median')result=result.filter((r)=>r.total_plan>median(rows.map((v)=>v.total_plan)));
    return [...result].sort((a,b)=>(sortDir==='asc'?1:-1)*(metricValue(a,sortKey)-metricValue(b,sortKey)));
  },[rows,explorerSearch,explorerFilter,sortKey,sortDir]);
  const sortBy=(key:MetricKey)=>{
    if(sortKey===key)setSortDir((v)=>v==='asc'?'desc':'asc');
    else{setSortKey(key);setSortDir('desc');}
  };
  const exportCSV=()=>{
    const headers=['District','Division','Total credit (₹ crore)','Crop loan (₹ crore)','NFS (₹ crore)','OPS (₹ crore)','Priority sector total (₹ crore)','NPS (₹ crore)','Total plan (₹ crore)','Share of Vidarbha plan (%)','Crop loan share (%)','Priority sector share (%)','NPS share (%)'];
    const body=explorerRows.map((r)=>[r.district,r.division,r.total_credit,r.crop_loan,r.nfs,r.ops,r.total,r.nps,r.total_plan,r.plan_share.toFixed(2),r.crop_share.toFixed(2),r.priority_share.toFixed(2),r.nps_share.toFixed(2)]);
    const csv=[headers,...body].map((line)=>line.map((cell)=>`"${String(cell??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download=`vidarbha-credit-plan-2025-26-${division.toLowerCase()}.csv`;document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  };

  if(dataError||(!json&&!dataError)){
    return <main className="cp-page"><style>{CSS}</style><div className="cp-empty">{dataError?`Credit-plan data could not be loaded: ${dataError}`:'Loading the Annual Credit Plan dataset…'}</div></main>;
  }
  const missingRows=allRows.filter((r)=>![r.total_credit,r.crop_loan,r.nfs,r.ops,r.total,r.nps,r.total_plan].every(Number.isFinite));
  if(sourceRows.length===0){
    return <main className="cp-page"><style>{CSS}</style><div className="cp-empty">The JSON file loaded, but no district records were found under the expected <code>data</code> field.</div></main>;
  }

  const dataValidation=allRows.map((r)=>({
    district:r.district,
    priorityGap:r.total-(r.total_credit+r.nfs+r.ops),
    planGap:r.total_plan-(r.total+r.nps)
  }));
  const reconciliation=dataValidation.every((r)=>r.priorityGap===0&&r.planGap===0);
  const selectedProfile=focus;
  const selectedRank=selectedProfile?rankedAll.findIndex((r)=>r.district===selectedProfile.district)+1:0;

  return <main className="cp-page" style={{'--cp-accent':'#167c70'} as CSSProperties}>
    <style>{CSS}</style>
    <nav className="cp-nav" aria-label="Topic navigation">
      <a href="#/">Overview</a>
      <a href="#/establishment-indicators">Enterprises & jobs</a>
      <a className="active" href="#/credit-plan" aria-current="page">Planned credit</a>
      <a href="#/uam-msme">MSME registrations</a>
      <a href="#/uam-msme-units">Making vs serving</a>
      <a href="#/jan-dhan">Jan Dhan</a>
      <a href="#/ration-cards">Ration cards</a>
      <a href="#/multidimensional-poverty">Poverty</a>
      <a href="#/health-infrastructure">Health</a>
      <a href="#/road-length">Road network</a>
      <a href="#/human-development-index">Human development</a>
    </nav>

    <header className="cp-hero">
      <div>
        <div className="cp-kicker">ECONOMY / VIDARBHA DISTRICT INTELLIGENCE</div>
        <h1>Planned credit</h1>
        <p>How the annual credit plan is distributed across Vidarbha — from agriculture and allied activities to non-farm, other priority and non-priority sectors.</p>
        <div className="cp-meta"><span>FY 2025–26</span><span>₹ crore</span><span>{rows.length} Vidarbha districts</span><span>Economic Survey · Annexure 6.2</span></div>
      </div>
      <div className="cp-index">DATA STORY <strong>02</strong><small> / 10</small></div>
    </header>

    <section className="cp-filter" aria-label="Dashboard filters">
      <label><span>Division</span><select value={division} onChange={(e)=>{setDivision(e.target.value as 'All'|Division);setSelected('');setDistrictQuery('');setCompare([]);}}><option value="All">All Vidarbha</option><option value="Amravati">Amravati division</option><option value="Nagpur">Nagpur division</option></select></label>
      <div className="cp-search">
        <label><span>Find a district</span><input value={districtQuery} placeholder={selected||'Search district…'} onFocus={()=>setSuggestionsOpen(true)} onChange={(e)=>{setDistrictQuery(e.target.value);setSuggestionsOpen(true);setSelected('');}} onKeyDown={(e)=>{if(e.key==='Enter'&&suggestions[0])chooseDistrict(suggestions[0]);if(e.key==='Escape')setSuggestionsOpen(false);}} /></label>
        {suggestionsOpen&&districtQuery&&<div className="cp-suggestions">{suggestions.length?suggestions.map((name)=><button key={name} type="button" onMouseDown={(e)=>e.preventDefault()} onClick={()=>chooseDistrict(name)}>{name} · {DIVISION[name]}</button>):<span className="cp-note">No matching district</span>}</div>}
      </div>
      <label><span>Rank by</span><select value={rankMetric} onChange={(e)=>setRankMetric(e.target.value as MetricKey)}>{METRICS.map((m)=><option key={m.key} value={m.key}>{m.label}</option>)}</select></label>
      <label><span>Ranking</span><select value={rankMode} onChange={(e)=>setRankMode(e.target.value as 'All'|'Top 5'|'Bottom 5')}><option>All</option><option>Top 5</option><option>Bottom 5</option></select></label>
      <button className="cp-reset" type="button" onClick={reset}>Reset view</button>
    </section>

    <section className="cp-kpis" aria-label="Credit plan summary">
      <div className="cp-kpi"><span>{selected?'Selected district plan':'Total annual plan'}</span><strong>{money(totals.total_plan)}</strong><small>{selected||`${scope.length} districts in current view`}</small></div>
      <div className="cp-kpi sage"><span>Priority sector total</span><strong>{money(totals.total)}</strong><small>{pct(priorityShare)} of total plan · includes agriculture & allied, NFS and OPS</small></div>
      <div className="cp-kpi ink"><span>Non-priority sector (NPS)</span><strong>{money(totals.nps)}</strong><small>{pct(npsShare)} of total plan</small></div>
      <div className="cp-kpi amber"><span>Crop loan</span><strong>{money(totals.crop_loan)}</strong><small>{pct(cropShare)} of Agriculture & allied total credit</small></div>
    </section>

    <section className="cp-grid-hero">
      <div className="cp-card">
        <div className="cp-card-head"><div><span className="cp-eyebrow">01 / DISTRICT RANKING</span><h2>{metricMeta(rankMetric).label}</h2><p>{metricMeta(rankMetric).hint}. Select a district to update the map and district profile.</p></div><span className="cp-pill">{rankMode}</span></div>
        <div className="cp-rank-list">
          {ranked.map((r,i)=>{
            const v=metricValue(r,rankMetric);
            const rank=rankMode==='Bottom 5'?rankedAll.length-i:i+1;
            const tooltip=`${r.district} · ${metricMeta(rankMetric).label}: ${metricFormat(rankMetric,v)} · Rank ${rank} of ${rankedAll.length} in ${division==='All'?'Vidarbha':division+' division'}`;
            return <button type="button" key={r.district} className={`cp-rank-row ${selected===r.district?'selected':''}`} title={tooltip} aria-label={tooltip} aria-pressed={selected===r.district} onClick={()=>chooseDistrict(r.district)}>
              <span className="cp-rank-num">{String(rank).padStart(2,'0')}</span><span className="cp-rank-name">{r.district}</span><span className="cp-track"><i style={{width:`${Math.max(1,v/rankMax*100)}%`,background:rankMode==='Bottom 5'?'#d69a4b':'#167c70'}}/></span><b className="cp-rank-val">{metricFormat(rankMetric,v)}</b>
            </button>;
          })}
        </div>
        <div className="cp-foot"><span>Rank 1 = highest, except Bottom 5 view</span><span>₹ crore unless shown as %</span></div>
      </div>
      <aside className="cp-card cp-story-hero">
        <span className="cp-eyebrow">02 / WHAT STANDS OUT</span>
        <h2>{selected?`${selected} in the plan`:`${planLeader?.district??'District'} has the largest plan`}</h2>
        {selectedProfile?<>
          <p>{selectedProfile.district} has a recorded annual plan of <strong>{money(selectedProfile.total_plan)}</strong>, ranking <strong>{selectedRank} of {rankedAll.length}</strong> districts by {metricMeta(rankMetric).label.toLowerCase()}.</p>
          <div className="cp-story-metric"><strong>{pct(selectedProfile.total_plan/(sum(rows.map((r)=>r.total_plan))||1)*100)}</strong><span>of the active {division==='All'?'Vidarbha':division+' division'} plan</span></div>
          <p>Priority sector accounts for <strong>{pct(selectedProfile.priority_share)}</strong> of this district’s plan; NPS accounts for <strong>{pct(selectedProfile.nps_share)}</strong>.</p>
        </>:<p>Choose a district to see its position within the regional plan.</p>}
        <div className="cp-story-foot"><b>Interpretation</b><span>These are planned credit allocations for FY 2025–26. They are not evidence of actual sanction, disbursement, repayment or household-level access.</span></div>
      </aside>
    </section>

    <section className="cp-map-grid">
      <div className="cp-card">
        <div className="cp-card-head"><div><span className="cp-eyebrow">03 / GEOGRAPHIC DISTRIBUTION</span><h2>Where is the plan concentrated?</h2><p>Use the map metric selector independently of the ranking chart. Select any district on the map.</p></div></div>
        <div className="cp-map-controls"><span>Shade map by</span><select className="cp-select" value={mapMetric} onChange={(e)=>setMapMetric(e.target.value as MetricKey)}>{METRICS.map((m)=><option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
        {mapData.length?<svg className="cp-map" viewBox="0 0 660 430" role="group" aria-label="Interactive Vidarbha district map">
          {mapData.map((f)=>{
            const row=allRows.find((r)=>r.district===f.district);
            const v=row?metricValue(row,mapMetric):NaN;
            const active=division==='All'||row?.division===division;
            const label=f.district;
            return <g key={f.district} className={`cp-map-district ${selected===f.district?'selected':''}`} role="button" tabIndex={0} aria-label={`Select ${label}`} onClick={()=>{if(row){if(division!=='All'&&row.division!==division)setDivision(row.division);chooseDistrict(label);}}} onKeyDown={(e)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(row){if(division!=='All'&&row.division!==division)setDivision(row.division);chooseDistrict(label);}}}}>
              <title>{label}: {metricFormat(mapMetric,v)}</title>
              <path d={f.d} fill={active?fillFor(row):'#f1f3f1'} />
              <text x={f.cx} y={f.cy}>{label}</text>
            </g>;
          })}
        </svg>:<div className="cp-empty">{geoError?'District GeoJSON could not be loaded. Check /data/districts.geojson.':'Preparing the district map…'}</div>}
        <div className="cp-map-legend"><span>Lower</span><i className="cp-gradient"/><span>Higher</span><span>Grey = outside selected division / no data</span></div>
      </div>
      <aside className="cp-card cp-profile">
        <span className="cp-eyebrow">DISTRICT PROFILE</span>
        <div className="cp-profile-top"><h2>{focus?.district??'Select district'}</h2><span>{focus?.division??'Vidarbha'} division</span></div>
        <div className="cp-profile-focus"><small>Total annual plan · FY 2025–26</small><strong>{focus?money(focus.total_plan):'—'}</strong><span>{focus?`Rank ${[...rows].sort((a,b)=>b.total_plan-a.total_plan).findIndex((r)=>r.district===focus.district)+1} of ${rows.length} in current view`:'No district selected'}</span></div>
        {focus&&<div className="cp-profile-grid">
          <div><span>Agriculture & allied</span><b>{money(focus.total_credit)}</b></div>
          <div><span>Of which: crop loan</span><b>{money(focus.crop_loan)}</b></div>
          <div><span>NFS</span><b>{money(focus.nfs)}</b></div>
          <div><span>OPS</span><b>{money(focus.ops)}</b></div>
          <div><span>Priority sector total</span><b>{money(focus.total)}</b></div>
          <div><span>NPS</span><b>{money(focus.nps)}</b></div>
          <div><span>Crop loan / agri. credit</span><b>{pct(focus.crop_share)}</b></div>
          <div><span>NPS / total plan</span><b>{pct(focus.nps_share)}</b></div>
          <div><span>Share of Vidarbha plan</span><b>{pct(focus.plan_share)}</b></div>
        </div>}
        <p className="cp-profile-note">Crop loan is already included in Agriculture & allied Total credit. It is shown separately for analysis, not added twice.</p>
      </aside>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">04 / PLAN STRUCTURE</span><h2>What is the plan made of?</h2></div><p>Priority sector is the sum of Agriculture & allied Total credit, NFS and OPS. NPS is shown separately. Crop loan sits inside Agriculture & allied Total credit.</p></div>
      <div className="cp-two-col">
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">A / REGIONAL COMPOSITION</span><h2>Vidarbha plan mix</h2><p>Share of the region-wide plan by source category.</p></div></div>
          <div className="cp-legend">{COMPONENTS.map((p)=><span key={p.key}><i style={{background:p.color}}/>{p.label}</span>)}</div>
          <div className="cp-contrib-list">
            {COMPONENTS.map((p)=>{
              const v=sum(rows.map((r)=>r[p.key]));
              return <div className="cp-contrib-row" key={p.key}><label>{p.label}</label><div className="cp-contrib-track"><i style={{width:`${v/(sum(rows.map((r)=>r.total_plan))||1)*100}%`,background:p.color}}/></div><b className="cp-contrib-value">{pct(v/(sum(rows.map((r)=>r.total_plan))||1)*100)}</b></div>;
            })}
          </div>
          <div className="cp-foot"><span>Total plan: {money(sum(rows.map((r)=>r.total_plan)))}</span><span>Shares sum to approximately 100%</span></div>
        </div>
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">B / DISTRICT MIX</span><h2>How each district differs</h2><p>Each row is scaled to 100% of that district’s Total Plan. Select a row to focus the district.</p></div></div>
          <div className="cp-legend">{COMPONENTS.map((p)=><span key={p.key}><i style={{background:p.color}}/>{p.label}</span>)}</div>
          <div className="cp-mix-list">
            {[...rows].sort((a,b)=>b.total_plan-a.total_plan).map((r)=>{
              const tip=`${r.district}: Agriculture & allied ${money(r.total_credit)}; NFS ${money(r.nfs)}; OPS ${money(r.ops)}; NPS ${money(r.nps)}; Total plan ${money(r.total_plan)}`;
              return <button key={r.district} type="button" className={`cp-mix-row ${selected===r.district?'selected':''}`} title={tip} onClick={()=>chooseDistrict(r.district)}>
                <span className="cp-mix-name">{r.district}</span>
                <span className="cp-mix-track">{COMPONENTS.map((p)=><i key={p.key} title={`${p.label}: ${money(r[p.key])}`} style={{width:`${Math.max(0,r[p.key]/(r.total_plan||1)*100)}%`,background:p.color}}/>)}</span>
                <b className="cp-mix-value">{money(r.total_plan)}</b>
              </button>;
            })}
          </div>
        </div>
      </div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">05 / SECTOR PRIORITIES</span><h2>How does the mix vary?</h2></div><p>Compare the split between priority sector and NPS, then inspect the crop-loan component within Agriculture & allied credit.</p></div>
      <div className="cp-two-col">
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">A / PRIORITY VS NPS</span><h2>Priority sector and NPS shares</h2><p>Each bar compares two parts of the district’s total plan, not actual utilisation.</p></div></div>
          <div className="cp-legend"><span><i style={{background:'#167c70'}}/>Priority sector</span><span><i style={{background:'#607983'}}/>NPS</span></div>
          <div className="cp-group-list">
            {[...rows].sort((a,b)=>b.total_plan-a.total_plan).map((r)=><button key={r.district} type="button" className="cp-group-row" onClick={()=>chooseDistrict(r.district)} title={`${r.district}: Priority ${money(r.total)} (${pct(r.priority_share)}), NPS ${money(r.nps)} (${pct(r.nps_share)})`}>
              <div className="cp-group-title"><span>{r.district}</span><small>Total plan {money(r.total_plan)}</small></div>
              <div className="cp-group-line"><label>Priority</label><span className="cp-track"><i style={{width:`${r.priority_share}%`}}/></span><b>{pct(r.priority_share)}</b></div>
              <div className="cp-group-line"><label>NPS</label><span className="cp-track"><i style={{width:`${r.nps_share}%`,background:'#607983'}}/></span><b>{pct(r.nps_share)}</b></div>
            </button>)}
          </div>
        </div>
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">B / AGRICULTURE & ALLIED</span><h2>Where is crop lending more prominent?</h2><p>Crop loan as a share of Agriculture & allied Total credit. This is a within-category ratio, not a share of the full plan.</p></div></div>
          <div className="cp-lollipop-list">
            {cropSorted.map((r,i)=>{
              const tip=`${r.district}: Crop loan ${money(r.crop_loan)} of Agriculture & allied Total credit ${money(r.total_credit)} = ${pct(r.crop_share)}`;
              return <button key={r.district} type="button" className={`cp-lollipop ${selected===r.district?'selected':''}`} title={tip} onClick={()=>chooseDistrict(r.district)}>
                <span className="cp-rank-num">{String(i+1).padStart(2,'0')}</span><span className="cp-rank-name">{r.district}</span><span className="cp-lolli-track"><i style={{width:`${r.crop_share}%`}}/></span><b className="cp-lolli-value">{pct(r.crop_share)}</b>
              </button>;
            })}
          </div>
          <div className="cp-foot"><span>Numerator: crop loan</span><span>Denominator: total credit under Agriculture & allied</span></div>
        </div>
      </div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">06 / REGIONAL COMPARISON</span><h2>Amravati and Nagpur divisions</h2></div><p>Raw aggregate plan values and simple average per district for each division. The average is unweighted and is not adjusted for population, business count or credit demand.</p></div>
      <div className="cp-two-col">
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">A / TOTAL PLAN</span><h2>Plan size by division</h2><p>Sum of the district annual plans within each division.</p></div></div>
          <div className="cp-division">
            {divisionTotals.map((d)=><div key={d.name} className="cp-division-row"><strong>{d.name}<small>{d.count} districts · avg. {money(d.plan/d.count)} / district</small></strong><span className="cp-division-track"><i style={{width:`${d.plan/divisionMax*100}%`,background:d.name==='Nagpur'?'#167c70':'#d69a4b'}}/></span><b>{money(d.plan)}</b></div>)}
          </div>
          <p className="cp-division-foot">Nagpur division: {divisionTotals[1].count} districts. Amravati division: {divisionTotals[0].count} districts. Aggregate values depend on both district size and composition.</p>
        </div>
        <div className="cp-card">
          <div className="cp-card-head"><div><span className="cp-eyebrow">B / COMPOSITION</span><h2>What differs between divisions?</h2><p>Each division’s plan is broken into priority sector and NPS.</p></div></div>
          <div className="cp-legend"><span><i style={{background:'#167c70'}}/>Priority sector</span><span><i style={{background:'#607983'}}/>NPS</span></div>
          {divisionTotals.map((d)=><div key={d.name} style={{marginBottom:17}}>
            <div className="cp-group-title"><span>{d.name}</span><small>{d.count} districts · {money(d.plan)}</small></div>
            <div className="cp-contrib-track" style={{height:18}}>
              <i style={{width:`${d.priority/(d.plan||1)*100}%`,background:'#167c70'}}/>
              <i style={{width:`${d.nps/(d.plan||1)*100}%`,background:'#607983'}}/>
            </div>
            <div className="cp-foot"><span>Priority {pct(d.priority/(d.plan||1)*100)}</span><span>NPS {pct(d.nps/(d.plan||1)*100)}</span></div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">07 / DISTRICT RELATIONSHIP</span><h2>Plan size and NPS share</h2></div><p>Each dot is a district. The dashed lines mark the median plan size and median NPS share for the current view; bubble size reflects Agriculture & allied Total credit.</p></div>
      <div className="cp-card">
        <div className="cp-scatter" role="group" aria-label="Scatter plot of total plan and NPS share">
          <div className="cp-yaxis">NPS share of total plan (%)</div>
          <div className="vmedian" style={{left:`${xMedianPos}%`}}/>
          <div className="hmedian" style={{bottom:`${yMedianPos}%`}}/>
          <span className="cp-quadrant tl">Lower plan<br/>Higher NPS share</span>
          <span className="cp-quadrant tr">Higher plan<br/>Higher NPS share</span>
          <span className="cp-quadrant bl">Lower on both</span>
          <span className="cp-quadrant br">Higher plan<br/>Lower NPS share</span>
          {scatterRows.map((r)=>{
            const x=5+(r.total_plan-xMin)/(xMax-xMin||1)*90;
            const y=5+(r.nps_share-yMin)/(yMax-yMin||1)*90;
            const maxCredit=Math.max(1,...scatterRows.map((v)=>v.total_credit));
            const size=10+Math.sqrt(r.total_credit/maxCredit)*10;
            const tip=`${r.district}: Total plan ${money(r.total_plan)}; NPS share ${pct(r.nps_share)}; Agriculture & allied ${money(r.total_credit)}`;
            return <button key={r.district} type="button" className={`cp-dot ${selected===r.district?'selected':''}`} style={{left:`${x}%`,bottom:`${y}%`,width:size,height:size}} title={tip} aria-label={tip} onClick={()=>chooseDistrict(r.district)}>{r.district.slice(0,1)}</button>;
          })}
        </div>
        <div className="cp-axis">Total annual plan (₹ crore) →</div>
        <div className="cp-foot"><span>Vertical and horizontal guides = current-view medians</span><span>Bubble size = Agriculture & allied Total credit</span></div>
      </div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">08 / SIX-PART DATA STORY</span><h2>What the district plan tells us</h2></div><p>Six observations from the 2025–26 plan. They describe allocation patterns only; they do not measure delivery or outcomes.</p></div>
      <div className="cp-story-grid">
        <article className="cp-story-item"><span className="num">01</span><h3>Concentration</h3><b>{pct(leadShare)}</b><p>{planLeader?.district??'The leading district'} accounts for this share of the total plan in the current view. Top four share: {pct(topFourShare)}.</p></article>
        <article className="cp-story-item"><span className="num">02</span><h3>Priority sector</h3><b>{pct(sum(rows.map((r)=>r.total))/(sum(rows.map((r)=>r.total_plan))||1)*100)}</b><p>Priority sector share of the full plan, combining Agriculture & allied Total credit, NFS and OPS.</p></article>
        <article className="cp-story-item"><span className="num">03</span><h3>NPS share</h3><b>{pct(sum(rows.map((r)=>r.nps))/(sum(rows.map((r)=>r.total_plan))||1)*100)}</b><p>Non-priority sector’s share of the plan. This is not an assessment of credit quality or access.</p></article>
        <article className="cp-story-item"><span className="num">04</span><h3>Crop loan</h3><b>{pct(sum(rows.map((r)=>r.crop_loan))/(sum(rows.map((r)=>r.total_credit))||1)*100)}</b><p>Crop loan as a share of Agriculture & allied Total credit; it is a subset, not an additional component.</p></article>
        <article className="cp-story-item"><span className="num">05</span><h3>Division gap</h3><b>{money(Math.abs(divisionTotals[1].plan-divisionTotals[0].plan))}</b><p>Difference in aggregate plan between Nagpur and Amravati divisions. The district counts differ (6 versus 5).</p></article>
        <article className="cp-story-item"><span className="num">06</span><h3>District spread</h3><b>{fmt(Math.max(...rows.map((r)=>r.total_plan))/(Math.min(...rows.map((r)=>r.total_plan))||1),1)}×</b><p>Ratio of the largest to smallest district plan in the current view. The plan is not adjusted for population, business count or credit demand.</p></article>
      </div>
    </section>

    <section className="cp-guided">
      <span className="cp-eyebrow">GUIDED STORY / {String(storyStep+1).padStart(2,'0')} OF 06</span>
      <h3>{storySteps[storyStep].title}</h3>
      <p>{storySteps[storyStep].body}</p>
      <div className="cp-guided-progress"><i style={{width:`${(storyStep+1)/storySteps.length*100}%`}}/></div>
      <div className="cp-guided-actions"><span>{storySteps[storyStep].label}</span><div style={{display:'flex',gap:7}}><button className="cp-btn" type="button" disabled={storyStep===0} onClick={()=>setStoryStep((v)=>Math.max(0,v-1))}>Previous</button><button className="cp-btn" type="button" onClick={()=>setStoryStep((v)=>(v+1)%storySteps.length)}>{storyStep===storySteps.length-1?'Restart':'Next story'}</button></div></div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">09 / DISTRICT COMPARISON</span><h2>Compare up to three districts</h2></div><p>Select districts below. Values are source amounts in ₹ crore; shares are calculated from the same district plan totals.</p></div>
      <div className="cp-card">
        <div className="cp-compare-picker">{rows.map((r)=><button key={r.district} type="button" aria-pressed={compare.includes(r.district)} onClick={()=>toggleCompare(r.district)}>{r.district}</button>)}</div>
        <div className="cp-table-wrap"><table className="cp-table"><thead><tr><th>Measure</th>{(compare.length?compare:[focus?.district??'—']).map((name)=><th key={name}>{name}</th>)}</tr></thead><tbody>
          {[
            ['Total credit','total_credit'],['Of which: crop loan','crop_loan'],['NFS','nfs'],['OPS','ops'],['Priority sector total','total'],['NPS','nps'],['Total plan','total_plan']
          ].map(([label,key])=><tr key={key}><td>{label}</td>{(compare.length?compare:[focus?.district??'—']).map((name)=>{const r=rows.find((v)=>v.district===name);return <td key={name}>{r?money(r[key as keyof CreditRecord] as number):'—'}</td>;})}</tr>)}
          <tr><td>Crop loan share of Agriculture & allied credit</td>{(compare.length?compare:[focus?.district??'—']).map((name)=>{const r=rows.find((v)=>v.district===name);return <td key={name}>{r?pct(r.crop_share):'—'}</td>;})}</tr>
          <tr><td>Priority sector share of Total plan</td>{(compare.length?compare:[focus?.district??'—']).map((name)=>{const r=rows.find((v)=>v.district===name);return <td key={name}>{r?pct(r.priority_share):'—'}</td>;})}</tr>
          <tr><td>NPS share of Total plan</td>{(compare.length?compare:[focus?.district??'—']).map((name)=>{const r=rows.find((v)=>v.district===name);return <td key={name}>{r?pct(r.nps_share):'—'}</td>;})}</tr>
          <tr><td>Share of Vidarbha plan</td>{(compare.length?compare:[focus?.district??'—']).map((name)=>{const r=rows.find((v)=>v.district===name);return <td key={name}>{r?pct(r.plan_share):'—'}</td>;})}</tr>
        </tbody></table></div>
        <p className="cp-note">Select up to three district buttons. The table falls back to the focused district when none are selected.</p>
      </div>
    </section>

    <section className="cp-section">
      <div className="cp-section-intro"><div><span className="cp-eyebrow">10 / DATA EXPLORER</span><h2>Explore the underlying district figures</h2></div><p>Search, filter and sort the 11 Vidarbha district records. Download the currently filtered table as CSV.</p></div>
      <div className="cp-card">
        <div className="cp-toolbar">
          <input type="search" placeholder="Search district…" value={explorerSearch} onChange={(e)=>setExplorerSearch(e.target.value)}/>
          <select value={explorerFilter} onChange={(e)=>setExplorerFilter(e.target.value)}>
            <option>All indicators</option>
            <option>Priority share above 60%</option>
            <option>NPS share above 40%</option>
            <option>Crop loan share above 50%</option>
            <option>Plan above district median</option>
          </select>
          <small>{explorerRows.length} districts · {division==='All'?'All Vidarbha':division+' division'}</small>
          <button className="cp-btn primary" type="button" onClick={exportCSV} disabled={!explorerRows.length}>Download CSV</button>
        </div>
        <div className="cp-table-wrap"><table className="cp-table"><thead><tr>
          <th>District</th>
          {(['total_plan','plan_share','total','total_credit','crop_loan','nfs','ops','nps','crop_share','priority_share','nps_share'] as MetricKey[]).map((key)=><th key={key}><button type="button" onClick={()=>sortBy(key)}>{metricMeta(key).label}{sortKey===key&&<span className="cp-sort">{sortDir==='asc'?'↑':'↓'}</span>}</button></th>)}
        </tr></thead><tbody>
          {explorerRows.map((r)=><tr key={r.district} onClick={()=>chooseDistrict(r.district)} style={{cursor:'pointer',background:selected===r.district?'#edf5f0':undefined}}>
            <td>{r.district}</td><td>{money(r.total_plan)}</td><td>{pct(r.plan_share)}</td><td>{money(r.total)}</td><td>{money(r.total_credit)}</td><td>{money(r.crop_loan)}</td><td>{money(r.nfs)}</td><td>{money(r.ops)}</td><td>{money(r.nps)}</td><td>{pct(r.crop_share)}</td><td>{pct(r.priority_share)}</td><td>{pct(r.nps_share)}</td>
          </tr>)}
          {!explorerRows.length&&<tr><td colSpan={12}>No districts match the current search and filters.</td></tr>}
        </tbody></table></div>
      </div>
    </section>

    <details className="cp-source">
      <summary>Source, definitions and methodology</summary>
      <div className="cp-source-content">
        <p><b>Source:</b> Economic Survey of Maharashtra 2025–26, Annexure 6.2 — Districtwise Annual Credit Plan (2025–26).</p>
        <p><b>Reporting period:</b> Financial year 2025–26. <b>Unit:</b> ₹ crore. <b>Coverage:</b> 36 Maharashtra districts in the source; this dashboard filters to the 11 Vidarbha districts shown in the project map.</p>
        <p><b>Source structure:</b> Agriculture & allied activities — Total credit (of which, crop loan); NFS — Non-Farm Sector; OPS — Other Priority Sector; Priority Sector Total; NPS — Non-Priority Sector; Total Plan.</p>
        <p><b>Underlying source:</b> State Level Bankers’ Committee (SLBC), Maharashtra State. The Economic Survey describes the Annual Credit Plan as being prepared and monitored by the convener bank of the State Level Bankers’ Committee.</p>
        <p><b>Arithmetic:</b> For all 11 Vidarbha records, Priority Sector Total equals Total credit + NFS + OPS, and Total Plan equals Priority Sector Total + NPS. Crop loan is a subset of Total credit and is not double-counted. The source notes that figures may not add due to rounding; published totals are retained rather than recomputed or overwritten.</p>
        <p><b>Interpretation:</b> These are annual plan figures, not actual credit disbursement, outstanding loans, sanction amounts, repayment, beneficiaries or household-level access. No per-capita or business-normalised measure is available in this dataset.</p>
        <p><b>Method:</b> Regional shares are calculated as sums of source values divided by the sum of Total Plan for the selected district set. Crop loan share uses Total credit under Agriculture & allied as its denominator. Division totals are raw aggregates and Amravati and Nagpur divisions contain five and six districts respectively.</p>
        <p><b>Data checks:</b> JSON validation reports {json?.validation?.extracted_district_rows??sourceRows.length} extracted district rows, {json?.validation?.duplicate_district_keys?.length??0} duplicate district keys and readiness marked {json?.validation?.ready_for_dashboard?'ready':'not confirmed'}. {missingRows.length?`${missingRows.length} Vidarbha district records have missing numeric values.`:reconciliation?'All 11 Vidarbha district rows contain the expected numeric fields and reconcile to their source totals.':'Source totals are retained as published; see arithmetic checks.'}</p>
        <p><b>Data preparation timestamp:</b> {json?.metadata?.converted_at?new Date(json.metadata.converted_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}):'Not supplied'} (conversion timestamp, not the reporting period).</p>
      </div>
    </details>

    <footer className="cp-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
  </main>;
}
