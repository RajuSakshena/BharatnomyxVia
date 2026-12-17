// SELF-CONTAINED PAGE: page layout, filter state, map/profile, chart components, tooltip logic and story copy live here.
// Source data remains in public/data so the original datasets stay auditable and easy to replace.
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode, type KeyboardEvent } from 'react';
import { geoArea, geoMercator, geoPath } from 'd3-geo';

const PAGE_CSS = String.raw`:root{font-family:Geist,Inter,system-ui,sans-serif;color:#172c2b;background:#f5f7f4;font-synthesis:none;text-rendering:optimizeLegibility;font-weight:400;--ink:#172c2b;--muted:#667672;--line:#dfe6e1;--paper:#fff;--canvas:#f5f7f4;--teal:#167c70;--teal-dark:#105b53;--amber:#d69a4b;--slate:#71838c;--soft:#e9f1ed;--radius:17px}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;min-width:320px;background:var(--canvas)}
button,select{font:inherit}
button{cursor:pointer}
a{color:inherit}
:focus-visible{outline:3px solid #d49b50;outline-offset:3px}
.top{height:62px;display:flex;align-items:center;justify-content:space-between;padding:0 max(24px,calc((100vw - 1380px)/2));background:rgba(255,255,255,.92);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:50;backdrop-filter:blur(14px)}
.top a{text-decoration:none;color:var(--ink);font-weight:800;letter-spacing:.045em;font-size:13px;display:flex;align-items:center;gap:10px}
.brand-mark{width:28px;height:28px;background:var(--ink);color:#fff;border-radius:8px;display:grid;place-items:center;font:800 16px Impact,'Arial Narrow',sans-serif;letter-spacing:0}
.top span{font-size:10px;color:var(--muted);font-weight:600;letter-spacing:.1em;text-transform:uppercase}
.top .top-right{font-size:11px;color:var(--muted);font-weight:500;letter-spacing:0}
.wait,.loading-shell{max-width:760px;margin:80px auto;text-align:center;color:var(--muted);padding:24px}
.loading-mark{margin:auto auto 12px;width:45px;height:45px;border-radius:13px;background:var(--ink);color:#fff;display:grid;place-items:center;font:800 23px Impact,'Arial Narrow',sans-serif}
.loading-track{height:4px;background:#e4ebe6;max-width:280px;border-radius:99px;margin:18px auto;overflow:hidden}.loading-track i{display:block;width:38%;height:100%;background:var(--teal);animation:load 1.25s ease-in-out infinite}@keyframes load{0%{transform:translateX(-110%)}100%{transform:translateX(300%)}}
.eyebrow{font-size:10px;line-height:1.35;letter-spacing:.14em;font-weight:800;color:var(--teal);text-transform:uppercase;display:block}

/* Shared district story pages */
.page-shell{max-width:1380px;margin:0 auto;padding:20px 26px 54px;color:var(--ink)}
.topic-nav{display:flex;align-items:center;gap:5px;overflow-x:auto;white-space:nowrap;border-bottom:1px solid var(--line);padding:0 0 12px;margin-bottom:25px;scrollbar-width:thin}
.topic-nav a{font-size:11px;color:#63726d;text-decoration:none;padding:8px 11px;border-radius:7px;transition:background .2s,color .2s}
.topic-nav a:hover{background:#e9efeb;color:var(--ink)}.topic-nav a.active{background:#e3eee9;color:#115f55;font-weight:700}.topic-nav .nav-home{font-weight:700;color:var(--ink);border-right:1px solid var(--line);border-radius:0;padding-left:0;padding-right:16px;margin-right:5px}
.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;padding:10px 0 24px}
.page-heading-copy{max-width:900px}.page-heading h1{font:800 clamp(42px,6vw,74px)/.94 Impact,'Arial Narrow',sans-serif;letter-spacing:-.018em;margin:9px 0 10px;color:var(--ink)}
.page-heading-copy>p{font-size:17px;line-height:1.5;color:#445852;max-width:850px;margin:0}.meta-line{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.meta-line span,.unit-tag{font-size:10px;color:#52655e;background:#e9efeb;border:1px solid #dce5df;border-radius:99px;padding:6px 10px}
.page-index{display:flex;align-items:baseline;white-space:nowrap;color:#91a09a}.page-index span{font-size:9px;letter-spacing:.14em;font-weight:800}.page-index strong{font:800 48px/.9 Impact,'Arial Narrow',sans-serif;color:var(--teal);margin-left:9px}.page-index small{font:600 15px Geist,sans-serif}
.filter-bar{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;padding:13px 14px;background:#fff;border:1px solid var(--line);border-radius:13px;margin:3px 0 17px;box-shadow:0 4px 18px rgba(33,58,48,.035)}
.filter-bar label{display:grid;gap:5px;min-width:120px}.filter-bar label span{font-size:9px;text-transform:uppercase;letter-spacing:.1em;font-weight:800;color:#71817a}.filter-bar select{background:#fbfcfa;border:1px solid #dfe6e1;border-radius:8px;color:var(--ink);font-size:11px;padding:9px 28px 9px 10px;min-width:120px}.filter-bar .wide-filter{flex:1;min-width:210px}.reset-button{border:1px solid #dfe6e1;background:#f5f8f5;color:#52655e;border-radius:8px;padding:9px 13px;font-size:11px;font-weight:650}
.kpi-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 16px}.kpi{min-height:95px;background:#fff;border:1px solid var(--line);border-radius:13px;padding:14px 16px;display:flex;flex-direction:column;gap:3px;min-width:0}.kpi>span{font-size:10px;color:#71817a;font-weight:650}.kpi>strong{font:800 27px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--teal-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kpi small{font-size:10px;color:#8a9891}.kpi-ink>strong{color:var(--ink)}.kpi-amber>strong{color:#ad7735}
.lead-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(350px,.92fr);gap:14px;align-items:stretch;margin-bottom:15px}.panel,.chart-card{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:21px;min-width:0;box-shadow:0 5px 24px rgba(24,50,40,.025)}
.section-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:17px}.section-heading h2{font:800 29px/1 Impact,'Arial Narrow',sans-serif;color:var(--ink);margin:6px 0 7px}.section-heading p{font-size:11px;line-height:1.55;color:#697a73;margin:0;max-width:580px}.section-heading-right{white-space:nowrap}
.bar-list{display:grid;gap:4px}.bar-row{position:relative;width:100%;display:grid;grid-template-columns:25px 82px minmax(60px,1fr) minmax(76px,auto);gap:9px;align-items:center;padding:6px 5px;background:transparent;border:1px solid transparent;border-radius:7px;text-align:left;color:var(--ink)}.bar-row:hover,.bar-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.bar-rank{font:500 10px 'Geist Mono',monospace;color:#9aa69f}.bar-label{font-size:11px;font-weight:650;white-space:nowrap}.bar-track,.pareto-track{height:11px;border-radius:99px;background:#edf1ee;overflow:hidden}.bar-track i,.pareto-track i{height:100%;display:block;border-radius:99px;min-width:2px;animation:grow .85s cubic-bezier(.2,.7,.2,1) both;transform-origin:left}@keyframes grow{from{width:0;opacity:.45}to{opacity:1}}.bar-value{font:500 10px 'Geist Mono',monospace;color:#40544c;text-align:right;white-space:nowrap}.panel-foot,.chart-axis-note{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #edf1ee;padding-top:10px;margin-top:12px;font-size:9px;color:#8a9991}
.tip-trigger{position:relative}.tip-trigger:after{content:attr(data-tip);position:absolute;z-index:30;left:45%;bottom:calc(100% + 7px);width:max-content;max-width:min(270px,75vw);white-space:normal;background:#172c2b;color:#fff;padding:9px 11px;border-radius:8px;font:500 10px/1.45 Geist,sans-serif;box-shadow:0 8px 22px #142b2730;opacity:0;pointer-events:none;transform:translateY(4px);transition:opacity .14s,transform .14s;text-align:left}.tip-trigger:hover:after,.tip-trigger:focus-visible:after{opacity:1;transform:translateY(0)}
.narrative-panel{background:#183c38;color:#f7faf7;border-color:#183c38;display:flex;flex-direction:column}.narrative-panel .eyebrow{color:#9ccfc0}.narrative-panel h2{font:800 34px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 14px;color:#fff}.narrative-lede{font-size:14px;line-height:1.55;color:#d6e5dd;margin:0}.narrative-lede strong{color:#fff}.narrative-stat{display:flex;align-items:center;gap:12px;border-top:1px solid #41605a;border-bottom:1px solid #41605a;padding:14px 0;margin:15px 0}.narrative-stat strong{font:800 36px/.95 Impact,'Arial Narrow',sans-serif;color:#d6b47c;white-space:nowrap}.narrative-stat span{font-size:10px;line-height:1.4;color:#c0d3ca}.narrative-small{font-size:10px;line-height:1.55;color:#bdd0c7;margin:0 0 14px}.selected-callout{border:1px solid #57766c;background:#204943;border-radius:10px;padding:12px;margin-bottom:12px}.selected-callout .eyebrow{color:#b1d6c9}.selected-callout strong{display:block;font:800 27px Impact,'Arial Narrow',sans-serif;margin:3px 0}.selected-callout p{font-size:10px;color:#d0e2d9;margin:0}.plain-language{margin-top:auto;padding:12px 13px;border-radius:9px;background:#f0f5ef;color:#314c44}.plain-language b{font-size:10px;display:block;margin-bottom:3px}.plain-language p{font-size:10px;line-height:1.5;margin:0}
.map-profile-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(300px,.9fr);gap:14px;margin:0 0 34px}.map-panel{padding-bottom:14px}.district-map{display:block;width:100%;max-height:360px;overflow:visible}.map-district{cursor:pointer;outline:none}.map-district path{stroke:#fff;stroke-width:2;vector-effect:non-scaling-stroke;transition:fill .3s,stroke .2s}.map-district:hover path,.map-district:focus path,.map-district.selected path{stroke:#193c36;stroke-width:3}.map-district text{font:600 10px Geist,sans-serif;text-anchor:middle;fill:#263c35;stroke:#fff;stroke-width:3;paint-order:stroke;pointer-events:none}.map-legend{display:flex;gap:17px;justify-content:center;font-size:9px;color:#75847c;flex-wrap:wrap}.map-legend span{display:flex;align-items:center;gap:5px}.map-legend i{width:12px;height:8px;border-radius:2px}.legend-low{background:#e5f0eb}.legend-high{background:#167c70}.legend-missing{background:#eef1ee;border:1px solid #d6ded9}
.district-profile{background:#f0f5f1;border-color:#e1e9e3}.district-profile .eyebrow{color:#71827a}.profile-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0 14px}.profile-title h2{font:800 37px/1 Impact,'Arial Narrow',sans-serif;margin:0}.profile-title span{font-size:10px;color:#728179;background:#fff;border:1px solid #e1e9e3;padding:6px 9px;border-radius:99px}.profile-focus{background:#173e39;color:#fff;border-radius:11px;padding:13px 15px;display:flex;flex-direction:column;gap:2px}.profile-focus small{font-size:9px;color:#b8d0c7}.profile-focus strong{font:800 34px/1.1 Impact,'Arial Narrow',sans-serif}.profile-focus span{font-size:10px;color:#b5cbc2}.profile-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}.profile-metrics>div{border-bottom:1px solid #d8e2db;padding-bottom:8px;display:grid;gap:3px}.profile-metrics span{font-size:9px;color:#718179}.profile-metrics b{font-size:12px;color:var(--ink)}.profile-help{font-size:10px;line-height:1.5;color:#74837b;margin:0}
.topic-content{margin:0 0 30px}.content-intro{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:15px}.content-intro h2,.compare-heading h2{font:800 35px/1 Impact,'Arial Narrow',sans-serif;margin:6px 0 0}.content-intro>p{max-width:450px;font-size:11px;line-height:1.5;color:#728078;margin:0}.visual-story-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(320px,.95fr);gap:14px;align-items:stretch}.visual-story-grid>.chart-card,.visual-story-grid>.panel,.visual-story-grid>div>.chart-card{height:100%}.story-card{background:#eef4f0;border:1px solid #dce8e0;border-radius:var(--radius);padding:22px;color:var(--ink);height:100%;display:flex;flex-direction:column}.story-card .eyebrow{color:#167c70}.story-card h3{font:800 31px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 12px}.story-copy{font-size:12px;line-height:1.65;color:#4e6258}.story-copy p{margin:0 0 10px}.story-copy strong{color:#145e54}.story-copy ul{padding-left:18px;margin:10px 0}.story-copy li{margin:5px 0}.story-note{margin-top:auto;background:#fff;border-left:3px solid #d49a4b;padding:12px 14px;border-radius:8px}.story-note b{font-size:10px}.story-note p{font-size:10px;line-height:1.5;color:#63746b;margin:4px 0 0}
.legend{display:flex;flex-wrap:wrap;gap:13px;margin:0 0 12px}.legend>span{display:flex;align-items:center;gap:6px;color:#687971;font-size:9px}.legend i{width:9px;height:9px;border-radius:50%}.pareto-list{display:grid;gap:4px}.pareto-row{display:grid;grid-template-columns:20px 79px minmax(40px,1fr) 72px 44px;align-items:center;gap:8px;border:1px solid transparent;background:transparent;padding:6px 4px;border-radius:7px;text-align:left}.pareto-row:hover,.pareto-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.pareto-row> b{font:500 10px 'Geist Mono',monospace;text-align:right}.pareto-share{font:500 9px 'Geist Mono',monospace;color:#73827a;text-align:right}.pareto-track{background:#edf1ee}.pareto-track i{background:#167c70}
.stacked-list{display:grid;gap:6px}.stacked-row{display:grid;grid-template-columns:80px minmax(80px,1fr) 75px;align-items:center;gap:10px;border:1px solid transparent;background:transparent;border-radius:7px;padding:6px 5px;text-align:left}.stacked-row:hover,.stacked-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.stacked-name{font-size:10px;font-weight:650}.stacked-track{display:flex;height:14px;background:#edf1ee;border-radius:99px;overflow:hidden}.stacked-track i{height:100%;min-width:0;transition:width .5s}.stacked-total{font:500 10px 'Geist Mono',monospace;text-align:right;color:#53665d}.dumbbell-list{display:grid;gap:5px}.dumbbell-row{display:grid;grid-template-columns:83px minmax(80px,1fr) minmax(110px,auto);gap:10px;align-items:center;padding:6px 5px;border:1px solid transparent;background:transparent;border-radius:7px;text-align:left}.dumbbell-row:hover,.dumbbell-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.dumbbell-name{font-size:10px;font-weight:650}.dumbbell-track{height:24px;position:relative;background:linear-gradient(90deg,#f0f3f0,#f7f9f7);border-radius:6px}.dumbbell-line{height:3px;position:absolute;top:11px;background:#aebbb4;border-radius:9px}.dumbbell-dot{width:11px;height:11px;border-radius:50%;position:absolute;top:6px;transform:translateX(-50%);border:2px solid white;box-shadow:0 0 0 1px #b4c1ba}.dumbbell-dot.before{background:#98a9a1}.dumbbell-dot.after{background:#167c70}.dumbbell-row>b{font:500 9px 'Geist Mono',monospace;text-align:right;color:#54665d;white-space:nowrap}.dumbbell-row>b span{color:#a5b0aa}.scatter-wrap{position:relative;padding:8px 6px 25px 30px}.scatter-area{height:270px;position:relative;border-left:1px solid #cfd9d2;border-bottom:1px solid #cfd9d2;background:linear-gradient(180deg,transparent 49.5%,#e8ede9 50%,transparent 50.5%),linear-gradient(90deg,transparent 49.5%,#e8ede9 50%,transparent 50.5%)}.scatter-grid{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}.scatter-grid i{height:1px;background:#edf1ee;width:100%}.scatter-dot{position:absolute;transform:translate(-50%,50%);border:2px solid #fff;background:#167c70;color:#fff;border-radius:50%;font-size:7px;font-weight:700;box-shadow:0 2px 7px #173c3528;padding:0;display:grid;place-items:center;transition:transform .2s,background .2s}.scatter-dot:hover,.scatter-dot.is-selected{background:#d19445;transform:translate(-50%,50%) scale(1.3);z-index:5}.scatter-x-label{text-align:center;font-size:9px;color:#708078;margin-top:7px}.scatter-y-label{position:absolute;left:-2px;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#708078;white-space:nowrap}
.metric-switch{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 13px}.metric-switch button,.compare-picker button{border:1px solid #dce5df;background:#fff;color:#596d63;border-radius:99px;padding:6px 10px;font-size:9px}.metric-switch button[aria-pressed=true],.compare-picker button[aria-pressed=true]{background:#173e39;border-color:#173e39;color:#fff}.compare-panel{margin-bottom:20px}.compare-heading{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}.compare-heading p{font-size:10px;color:#718078;margin:7px 0 0}.compare-picker{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}.compare-table-wrap{overflow-x:auto;margin-top:16px}.data-table{width:100%;border-collapse:collapse;font-size:10px;min-width:500px}.data-table th,.data-table td{padding:9px 10px;border-bottom:1px solid #e8ede9;text-align:right;white-space:nowrap}.data-table th{font-size:9px;color:#6b7c73;background:#f7f9f7}.data-table td:first-child,.data-table th:first-child{text-align:left;font-weight:650}.data-table tbody tr:hover{background:#f3f7f4}.source-details{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 17px;margin-bottom:20px}.source-details summary{font-size:11px;font-weight:700;cursor:pointer;color:#445950}.source-content{padding:10px 0 0;font-size:10px;line-height:1.55;color:#74837b}.source-content p{margin:5px 0}.source-content b{color:#435950}.page-footer{display:flex;justify-content:space-between;gap:12px;padding:16px 2px;border-top:1px solid var(--line);font-size:9px;color:#84928a}.page-footer a{text-decoration:none;color:#3f6255;font-weight:700}.page-footer span{letter-spacing:.1em}

/* Overview */
.hm{max-width:1380px;margin:auto;padding:28px 26px 60px}.hm-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(420px,.92fr);gap:34px;align-items:center;padding:18px 0 28px}.hm-kicker{display:flex;align-items:center;gap:8px;color:#638078;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}.hm-kicker i{width:8px;height:8px;border-radius:50%;background:#d59a4b}.hm h1{font:800 clamp(54px,7vw,91px)/.89 Impact,'Arial Narrow',sans-serif;letter-spacing:-.02em;margin:15px 0 14px;color:#173e39;max-width:640px}.hm-hero-copy>p{font-size:15px;line-height:1.65;color:#61736b;max-width:600px;margin:0}.hm-selected{display:inline-flex;align-items:center;gap:8px;margin-top:19px;padding:7px 11px;background:#e8f0eb;border:1px solid #dce8e0;border-radius:99px;font-size:10px;color:#48645a}.hm-selected b{color:#173e39}.hm-map-wrap{background:#fff;border:1px solid var(--line);border-radius:22px;padding:15px 16px 10px;box-shadow:0 15px 50px #1c42300c}.hm-map-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.hm-map-head b{font-size:11px}.hm-map-head span{font-size:9px;color:#86948c}.hm-map-wrap .map{max-height:340px}.hm-map-wrap .st{fill:#e9eee9;stroke:#fff;stroke-width:1}.hm-map-wrap .st.mh{fill:#d9e5dd}.hm-map-wrap .ds{stroke:#fff;stroke-width:1.6;cursor:pointer;transition:fill .3s,stroke .2s}.hm-map-wrap .ds:hover{stroke:#173e39;stroke-width:3}.hm-map-foot{font-size:9px;color:#8a9890;border-top:1px solid #edf1ee;padding-top:9px;display:flex;justify-content:space-between;gap:10px}.hm-district-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:17px}.hm-district-chips button{background:#fff;border:1px solid #dce5df;border-radius:99px;padding:6px 10px;font-size:9px;color:#53685f}.hm-district-chips button[aria-pressed=true]{background:#173e39;color:#fff;border-color:#173e39}.hm-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin:25px 0 14px;padding-top:22px;border-top:1px solid var(--line)}.hm-section-head h2{font:800 36px/1 Impact,'Arial Narrow',sans-serif;margin:5px 0 0;color:#173e39}.hm-section-head p{font-size:10px;color:#7c8c83;max-width:390px;margin:0;line-height:1.5}.overview-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 22px}.overview-kpis .kpi{border-radius:12px}.story-teasers{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.story-teaser{display:flex;flex-direction:column;min-height:210px;text-decoration:none;background:#183e39;color:#fff;border-radius:17px;padding:18px;position:relative;overflow:hidden;transition:transform .2s,background .2s}.story-teaser:nth-child(2){background:#e9f1eb;color:#173e39}.story-teaser:nth-child(3){background:#f1eadf;color:#4c3b26}.story-teaser:hover{transform:translateY(-3px)}.story-teaser .eyebrow{color:#a8d3c5}.story-teaser:nth-child(2) .eyebrow{color:#3a796b}.story-teaser:nth-child(3) .eyebrow{color:#a97738}.story-teaser h3{font:800 30px/1 Impact,'Arial Narrow',sans-serif;margin:9px 0 7px;max-width:300px}.story-teaser p{font-size:10px;line-height:1.5;opacity:.8;max-width:310px;margin:0}.story-teaser span:last-child{margin-top:auto;padding-top:20px;font-size:10px;font-weight:700}.story-teaser .teaser-number{position:absolute;right:13px;top:10px;font:800 68px/1 Impact,'Arial Narrow',sans-serif;opacity:.1}.topic-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.topic-card{display:flex;flex-direction:column;gap:9px;min-height:170px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;text-decoration:none;transition:border .2s,transform .2s}.topic-card:hover{border-color:#9bbcaf;transform:translateY(-2px)}.topic-card-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.topic-card .topic-tag{font-size:8px;font-weight:800;color:#8b9a91;letter-spacing:.12em}.topic-card .topic-arrow{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:#edf3ef;color:#267568;font-size:13px}.topic-card h3{font:800 24px/1 Impact,'Arial Narrow',sans-serif;margin:2px 0;color:#193e38}.topic-card p{font-size:10px;line-height:1.5;color:#728179;margin:0}.topic-card-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;padding-top:9px;border-top:1px solid #edf1ee}.topic-card-bottom b{font:700 14px 'Geist Mono',monospace;color:#1a6257}.topic-card-bottom small{font-size:8px;color:#89968f;text-align:right}.home-source-note{font-size:9px;line-height:1.55;color:#8a9890;margin-top:20px}

/* dataset-specific chart modules */
.facility-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.facility-mini{border:1px solid #e5ebe6;border-radius:12px;padding:15px;min-width:0}.facility-mini h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;margin:0 0 6px}.facility-mini p{font-size:9px;color:#839188;margin:0 0 10px}.mini-rank{display:grid;gap:5px}.mini-rank-row{display:grid;grid-template-columns:78px 1fr 40px;align-items:center;gap:7px;font-size:9px}.mini-rank-row span:first-child{white-space:nowrap}.mini-rank-row>i{height:7px;background:#edf1ee;border-radius:99px;overflow:hidden}.mini-rank-row>i>b{height:100%;display:block;background:#167c70;border-radius:99px}.mini-rank-row strong{text-align:right;font:500 9px 'Geist Mono',monospace}.progress-pair{display:grid;gap:14px}.progress-pair>div{display:grid;gap:6px}.progress-pair-head{display:flex;justify-content:space-between;font-size:10px}.progress-track{height:13px;border-radius:99px;background:#edf1ee;overflow:hidden}.progress-track i{display:block;height:100%;border-radius:99px;background:#167c70}.progress-track.amber i{background:#d69a4b}.district-detail-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.district-detail{background:#f7f9f7;border:1px solid #e5ebe6;border-radius:10px;padding:12px}.district-detail span{font-size:9px;color:#77867e}.district-detail strong{display:block;font:800 23px Impact,'Arial Narrow',sans-serif;margin-top:4px}.district-detail small{font-size:9px;color:#88968f}

@media(max-width:1050px){.lead-grid,.map-profile-grid{grid-template-columns:1fr 1fr}.hm-hero{grid-template-columns:1fr 1fr;gap:20px}.topic-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.story-teaser h3{font-size:26px}}
@media(max-width:800px){.page-shell{padding:15px 16px 42px}.lead-grid,.map-profile-grid,.visual-story-grid{grid-template-columns:1fr}.page-heading{align-items:flex-start}.page-index{display:none}.kpi-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.hm{padding:18px 16px 45px}.hm-hero{grid-template-columns:1fr}.hm-hero-copy{max-width:730px}.hm h1{font-size:70px}.overview-kpis{grid-template-columns:repeat(2,1fr)}.story-teasers{grid-template-columns:1fr 1fr}.story-teaser:last-child{grid-column:span 2}.compare-heading{grid-template-columns:1fr}.compare-picker{justify-content:flex-start}.content-intro{align-items:flex-start;flex-direction:column}.content-intro>p{max-width:650px}}
@media(max-width:560px){.top{height:55px;padding:0 15px}.top .top-right{display:none}.topic-nav{margin-bottom:16px}.page-heading{padding:5px 0 18px}.page-heading h1{font-size:54px}.page-heading-copy>p{font-size:13px}.filter-bar{gap:8px;padding:10px}.filter-bar label{flex:1;min-width:calc(50% - 8px)}.filter-bar .wide-filter{min-width:100%}.filter-bar select{width:100%}.reset-button{flex:1}.panel,.chart-card{padding:15px;border-radius:14px}.section-heading h2{font-size:26px}.bar-row{grid-template-columns:18px 65px minmax(35px,1fr) 66px;gap:5px;padding:6px 2px}.bar-label{font-size:9px}.bar-value{font-size:9px}.narrative-panel h2{font-size:31px}.map-profile-grid{gap:10px}.district-map{max-height:290px}.topic-content{margin-bottom:23px}.story-card{padding:17px}.story-card h3{font-size:27px}.pareto-row{grid-template-columns:15px 64px minmax(20px,1fr) 56px 36px;gap:5px;padding:5px 2px}.pareto-row .bar-label{font-size:9px}.pareto-row>b{font-size:8px}.pareto-share{font-size:8px}.stacked-row{grid-template-columns:65px minmax(35px,1fr) 54px;gap:6px;padding:5px 2px}.stacked-name,.stacked-total{font-size:8px}.dumbbell-row{grid-template-columns:65px minmax(40px,1fr);gap:7px}.dumbbell-row>b{grid-column:2;text-align:left;font-size:8px}.dumbbell-track{height:19px}.dumbbell-line{top:8px}.dumbbell-dot{top:3px;width:10px;height:10px}.scatter-area{height:220px}.facility-grid{grid-template-columns:1fr}.profile-title{align-items:flex-start;flex-direction:column}.profile-title h2{font-size:34px}.profile-metrics{grid-template-columns:1fr 1fr}.kpi{padding:11px}.kpi>strong{font-size:23px}.hm h1{font-size:62px}.hm-hero{gap:20px}.hm-section-head{align-items:flex-start;flex-direction:column}.hm-section-head h2{font-size:32px}.story-teasers{grid-template-columns:1fr}.story-teaser:last-child{grid-column:auto}.story-teaser{min-height:175px}.topic-grid{grid-template-columns:1fr}.topic-card{min-height:145px}.hm-map-wrap{padding:10px}.hm-map-foot{font-size:8px}.page-footer{flex-direction:column}.overview-kpis{gap:7px}.topic-card h3{font-size:22px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
.paired-list{display:grid;gap:5px}.paired-row{display:grid;grid-template-columns:78px minmax(80px,1fr) 100px;align-items:center;gap:9px;padding:6px 5px;border:1px solid transparent;background:transparent;border-radius:7px;text-align:left}.paired-row:hover,.paired-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.paired-name{font-size:10px;font-weight:650}.paired-bars{display:grid;gap:4px}.paired-bars i{height:7px;border-radius:99px;background:#edf1ee;overflow:hidden}.paired-bars i b{height:100%;display:block;border-radius:99px;background:#167c70}.paired-bars i:nth-child(2) b{background:#d69a4b}.paired-values{display:grid;gap:3px;text-align:right;font:500 9px 'Geist Mono',monospace;color:#52655d}
@media(max-width:560px){.paired-row{grid-template-columns:65px minmax(35px,1fr) 70px;gap:6px}.paired-name{font-size:9px}.paired-values{font-size:8px}}
.rse-table th,.rse-table td{font-size:9px}.rse-table td:not(:first-child){font-family:'Geist Mono',monospace}.rse-table .selected-row{background:#edf5f0}
.two-metric-bars{display:grid;grid-template-columns:1fr 1fr;gap:14px}.two-metric-bars h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;margin:0 0 10px;color:#29473e}
@media(max-width:650px){.two-metric-bars{grid-template-columns:1fr}}
/* Jan Dhan dashboard additions */
.action-button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:9px;padding:9px 12px;font-size:10px;font-weight:750;display:inline-flex;align-items:center;gap:7px}.action-button.primary{background:#183f39;color:#fff;border-color:#183f39}.action-button:hover{filter:brightness(.97)}
.map-control-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:-4px 0 9px}.map-control-row label{display:flex;align-items:center;gap:8px;font-size:9px;color:#6d7d75}.map-control-row select{max-width:280px;border:1px solid #dce5df;border-radius:8px;background:#fbfcfa;padding:8px 10px;font-size:10px;color:#29473e}
.district-search-wrap{min-width:190px;flex:1}.district-search-wrap input{width:100%;min-width:170px;border:1px solid #dce5df;border-radius:8px;background:#fbfcfa;padding:9px 10px;font-size:11px;color:#29473e}.map-district text{font-size:9px}
.jan-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 20px}.jan-story-card{border:1px solid #e0e9e2;background:#fff;border-radius:13px;padding:16px;min-width:0}.jan-story-card .story-number{font:800 28px/1 Impact,'Arial Narrow',sans-serif;color:#9fb9aa}.jan-story-card h3{font:800 22px/1 Impact,'Arial Narrow',sans-serif;color:#1c4039;margin:8px 0}.jan-story-card p{font-size:10px;line-height:1.6;color:#697b72;margin:0}.jan-story-card strong{color:#145e54}.jan-story-card small{display:block;font-size:9px;color:#87948d;margin-top:9px}
.jan-guided{background:#183f39;color:#fff;border:1px solid #183f39;border-radius:16px;padding:20px;margin:14px 0 20px}.jan-guided .eyebrow{color:#a8d3c5}.jan-guided h3{font:800 30px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 10px}.jan-guided p{font-size:12px;line-height:1.65;color:#dce9e1;max-width:800px;margin:0}.jan-guided .guided-progress{height:4px;border-radius:99px;background:#45635b;overflow:hidden;margin:15px 0}.jan-guided .guided-progress i{height:100%;display:block;background:#d8b57b}.jan-guided-actions{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}.jan-guided-actions button{border:1px solid #f7fbf7;border-radius:8px;padding:8px 12px;background:#f7fbf7;color:#183f39;font-size:10px;font-weight:750}.jan-guided-actions button:disabled{opacity:.45;cursor:not-allowed}.jan-guided-actions span{font-size:9px;color:#b9d0c5}
.jan-lollipop{display:grid;gap:5px}.jan-lollipop-row{display:grid;grid-template-columns:22px 84px minmax(70px,1fr) 90px;gap:8px;align-items:center;padding:6px 5px;border:1px solid transparent;border-radius:7px;background:transparent;text-align:left;color:#172c2b}.jan-lollipop-row:hover,.jan-lollipop-row.selected{background:#f0f6f2;border-color:#d5e7de}.jan-lollipop-track{height:17px;position:relative;background:linear-gradient(to right,transparent 24.8%,#edf1ee 25%,transparent 25.2%,transparent 49.8%,#edf1ee 50%,transparent 50.2%,transparent 74.8%,#edf1ee 75%,transparent 75.2%)}.jan-lollipop-track:before{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:#dfe8e2}.jan-lollipop-track i{position:absolute;left:0;top:7px;height:3px;background:#9bbdaf;border-radius:9px}.jan-lollipop-track i:after{content:"";position:absolute;right:-5px;top:-3px;width:9px;height:9px;border-radius:50%;background:#167c70;border:2px solid white;box-shadow:0 0 0 1px #167c70}.jan-lollipop-track .median{position:absolute;top:0;height:17px;border-left:1px dashed #d49b50;z-index:2}.jan-lollipop-value{text-align:right;font:500 9px 'Geist Mono',monospace;color:#485d52;white-space:nowrap}.jan-lollipop-axis{display:flex;justify-content:space-between;margin:4px 96px 0 114px;font-size:8px;color:#98a59d}
.jan-scatter-wrap{position:relative;padding:10px 5px 27px 28px}.jan-scatter-area{height:285px;position:relative;border-left:1px solid #cfd9d2;border-bottom:1px solid #cfd9d2;background:linear-gradient(180deg,transparent 49.5%,#e8ede9 50%,transparent 50.5%),linear-gradient(90deg,transparent 49.5%,#e8ede9 50%,transparent 50.5%)}.jan-scatter-dot{position:absolute;transform:translate(-50%,50%);border:2px solid #fff;background:#167c70;color:#fff;border-radius:50%;font-size:7px;font-weight:750;box-shadow:0 2px 7px #173c3528;padding:0;display:grid;place-items:center;z-index:3}.jan-scatter-dot:hover,.jan-scatter-dot.selected{background:#d19445;transform:translate(-50%,50%) scale(1.25)}.jan-scatter-median-x,.jan-scatter-median-y{position:absolute;z-index:1;pointer-events:none;border-color:#d39b51;border-style:dashed;opacity:.85}.jan-scatter-median-x{left:4%;right:5%;border-top:1px dashed #d39b51}.jan-scatter-median-y{top:4%;bottom:5%;border-left:1px dashed #d39b51}.jan-scatter-quadrant{position:absolute;z-index:1;max-width:43%;font-size:8px;line-height:1.25;color:#87958d;pointer-events:none;text-transform:uppercase;letter-spacing:.06em;font-weight:750}.jan-scatter-quadrant.q1{right:4%;top:3%;text-align:right}.jan-scatter-quadrant.q2{left:4%;top:3%}.jan-scatter-quadrant.q3{left:4%;bottom:3%}.jan-scatter-quadrant.q4{right:4%;bottom:3%;text-align:right}.jan-scatter-y{position:absolute;left:-1px;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#708078;white-space:nowrap}.jan-scatter-x{text-align:center;font-size:9px;color:#708078;margin-top:8px}
.jan-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.jan-division-card{border:1px solid #e1e9e3;background:#f9fbf9;border-radius:12px;padding:15px}.jan-division-card h3{font:800 25px/1 Impact,'Arial Narrow',sans-serif;color:#1d453d;margin:0 0 5px}.jan-division-card>p{font-size:9px;color:#7b8a82;margin:0 0 12px}.jan-division-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.jan-division-stats div{border-top:1px solid #e5ece7;padding-top:8px}.jan-division-stats span{display:block;font-size:8px;color:#7d8b83}.jan-division-stats b{display:block;font:800 19px Impact,'Arial Narrow',sans-serif;color:#145e54;margin-top:3px}
.jan-explorer{margin:18px 0 20px}.jan-explorer-toolbar{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:5px 0 12px}.jan-explorer-toolbar input,.jan-explorer-toolbar select{border:1px solid #dce5df;border-radius:8px;background:#fbfcfa;padding:9px 10px;font-size:10px;color:#29483e}.jan-explorer-toolbar input{flex:1;min-width:210px}.jan-explorer-toolbar button{border:1px solid #cfdcd4;border-radius:8px;background:#183f39;color:#fff;padding:9px 12px;font-size:10px;font-weight:750}.jan-explorer-count{font-size:9px;color:#89978f;margin-left:auto}.jan-table-wrap{overflow-x:auto}.jan-table{width:100%;border-collapse:collapse;min-width:890px;font-size:9px}.jan-table th,.jan-table td{padding:9px 9px;border-bottom:1px solid #e8ede9;text-align:right;white-space:nowrap}.jan-table th{background:#f7f9f7;color:#6b7c73;font-size:8px}.jan-table th button{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer}.jan-table th button:hover{color:#167c70}.jan-table th:first-child,.jan-table td:first-child{text-align:left;font-weight:700}.jan-table tbody tr{cursor:pointer}.jan-table tbody tr:hover,.jan-table tbody tr.selected{background:#edf5f0}.jan-sort{color:#167c70;padding-left:3px}.jan-method-note{font-size:9px;line-height:1.55;color:#819087;margin-top:11px}
.jan-compare-select{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.jan-compare-select select{max-width:220px;border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:8px 9px;font-size:9px;color:#29473e}.jan-compare-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:10px}.jan-compare-tags button{border:1px solid #dce5df;background:#f6faf7;border-radius:99px;padding:5px 8px;font-size:9px;color:#52675c}
.source-content .source-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.source-content .source-grid p{padding:10px;background:#f7faf7;border-radius:8px;margin:0}
@media(max-width:850px){.jan-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.jan-division-grid{grid-template-columns:1fr}}
@media(max-width:560px){.jan-story-grid{grid-template-columns:1fr}.jan-guided{padding:16px}.jan-guided h3{font-size:27px}.jan-lollipop-row{grid-template-columns:17px 66px minmax(40px,1fr) 66px;gap:5px;padding:5px 2px}.jan-lollipop-value{font-size:8px}.jan-lollipop-axis{margin-left:88px;margin-right:65px}.jan-scatter-area{height:225px}.map-control-row{align-items:flex-start}.map-control-row label{width:100%;justify-content:space-between}.map-control-row select{max-width:62%}.jan-explorer-toolbar input{min-width:100%}.jan-explorer-toolbar select{width:100%}.jan-explorer-count{margin-left:0}.jan-division-stats b{font-size:17px}.district-search-wrap{min-width:100%}}
@media(prefers-reduced-motion:reduce){.jan-lollipop-track i{animation:none}}
`;


type Get = (key: string) => number;
interface DistrictRow { n: string; g: Get }

const DIV: Record<string, string> = {
  Akola: 'Amravati', Amravati: 'Amravati', Buldhana: 'Amravati', Washim: 'Amravati', Yavatmal: 'Amravati',
  Bhandara: 'Nagpur', Chandrapur: 'Nagpur', Gadchiroli: 'Nagpur', Gondia: 'Nagpur', Nagpur: 'Nagpur', Wardha: 'Nagpur',
};

const DISTRICTS = Object.keys(DIV);

const PAGES: [string, string, string, string][] = [
  ['establishment-indicators', 'Enterprises & jobs', 'Business activity, workers, wages and women’s participation', 'ECONOMY'],
  ['credit-plan', 'Planned credit', 'Where institutional credit is planned for 2025–26', 'ECONOMY'],
  ['uam-msme', 'MSME registrations', 'Micro, small and medium enterprise applications', 'ECONOMY'],
  ['uam-msme-units', 'Making vs serving', 'Manufacturing and service unit mix', 'ECONOMY'],
  ['jan-dhan', 'Jan Dhan inclusion', 'Accounts, RuPay cards, zero balances and deposits', 'PEOPLE'],
  ['ration-cards', 'Ration card profile', 'Recorded household card categories', 'PEOPLE'],
  ['multidimensional-poverty', 'Poverty indicators', 'NFHS-4 compared with NFHS-5', 'PEOPLE'],
  ['health-infrastructure', 'Health facilities', 'Primary care, dispensaries and hospitals', 'INFRASTRUCTURE'],
  ['road-length', 'Road network', 'District road length by breadth', 'INFRASTRUCTURE'],
  ['human-development-index', 'Human development', 'Historical HDI, literacy and enrolment indicators', 'DEVELOPMENT'],
];

const fmt = (value: number, decimals = 0) => Number.isFinite(value)
  ? value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  : '—';

const sum = (values: number[]) => values.reduce((total, value) => total + (Number.isFinite(value) ? value : 0), 0);
const average = (values: number[]) => {
  const valid = values.filter(Number.isFinite);
  return valid.length ? sum(valid) / valid.length : NaN;
};
const median = (values: number[]) => {
  const valid = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!valid.length) return NaN;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 ? valid[mid] : (valid[mid - 1] + valid[mid]) / 2;
};

const norm = (value: unknown) => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

const DISTRICT_ALIASES: Record<string, string> = {
  ahmednagar: 'ahilyanagar', ahilyanagar: 'ahilyanagar',
  aurangabad: 'chhatrapatisambhajinagar', chhatrapatisambhajinagar: 'chhatrapatisambhajinagar',
  osmanabad: 'dharashiv', dharashiv: 'dharashiv',
  'nanded': 'nanded', 'nandedwaghala': 'nanded',
  'brihanmumbai': 'mumbai', 'mumbaicity': 'mumbai',
};

function canonicalDistrict(value: unknown) {
  const key = norm(value);
  return DISTRICT_ALIASES[key] ?? key;
}

function findDistrictRecord(records: any[], district: string) {
  const target = canonicalDistrict(district);
  return records.find((record) => {
    const state = record.StateName;
    if (state && norm(state) !== 'maharashtra') return false;
    return canonicalDistrict(record.district ?? record.DistrictName) === target;
  });
}

function useJSON(url: string): any {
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


const fix = (f: any): any => {
  if (geoArea(f) < 2 * Math.PI) return f;
  const g = f.geometry, rev = (p: any[]) => p.map((r) => [...r].reverse());
  return { ...f, geometry: { ...g, coordinates: g.type === 'Polygon' ? rev(g.coordinates) : g.coordinates.map(rev) } };
};


type ChartRow = { n: string; g: (key: string) => number };

function SectionHeading({ eyebrow, title, description, right }: { eyebrow: string; title: string; description?: string; right?: ReactNode }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>{right && <div className="section-heading-right">{right}</div>}</div>;
}

function ChartCard({ eyebrow, title, description, children, className = '' }: { eyebrow: string; title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={`chart-card ${className}`}><SectionHeading eyebrow={eyebrow} title={title} description={description}/>{children}</section>;
}

function StoryCard({ eyebrow = 'WHAT THIS MEANS', title, children, note }: { eyebrow?: string; title: string; children: ReactNode; note?: string }) {
  return <aside className="story-card"><span className="eyebrow">{eyebrow}</span><h3>{title}</h3><div className="story-copy">{children}</div>{note && <div className="story-note"><b>In plain language</b><p>{note}</p></div>}</aside>;
}

function Kpi({ label, value, detail, tone = 'teal' }: { label: string; value: string; detail?: string; tone?: 'teal' | 'amber' | 'ink' }) {
  return <div className={`kpi kpi-${tone}`}><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>;
}

function BarList({ rows, value, label, color = '#167C70', format = (v: number) => fmt(v), selected = '', onPick, limit = 11 }: {
  rows: ChartRow[]; value: (row: ChartRow) => number; label: string; color?: string; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void; limit?: number;
}) {
  const sorted = rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a)).slice(0, limit);
  const max = Math.max(1, ...sorted.map(value));
  return <div className="bar-list">{sorted.map((row, index) => {
    const v = value(row); const message = `${row.n} · ${label}: ${format(v)} · Rank ${index + 1} of ${sorted.length}`;
    return <button key={row.n} type="button" className={`bar-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={message} data-tip={message} onClick={() => onPick?.(row.n)} aria-pressed={selected === row.n}>
      <span className="bar-rank">{String(index + 1).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="bar-track"><i style={{ width: `${Math.max(1, (v / max) * 100)}%`, background: color }}/></span><b className="bar-value">{format(v)}</b>
    </button>;
  })}</div>;
}

function LollipopChart({ rows, value, label, selected = '', onPick, format = (v: number) => fmt(v), color = '#167c70' }: {
  rows: ChartRow[]; value: (row: ChartRow) => number; label: string; selected?: string; onPick?: (name: string) => void; format?: (v: number) => string; color?: string;
}) {
  const ordered = rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a));
  const max = Math.max(1, ...ordered.map(value));
  const med = median(ordered.map(value));
  const medianPosition = med / max * 100;
  return <><div className="jan-lollipop">{ordered.map((row, index) => {
    const v = value(row);
    const message = `${row.n} · ${label}: ${format(v)} · Rank ${index + 1} of ${ordered.length} · Regional median ${format(med)}`;
    return <button type="button" key={row.n} className={`jan-lollipop-row ${selected === row.n ? 'selected' : ''}`} title={message} aria-label={message} aria-pressed={selected === row.n} onClick={() => onPick?.(row.n)}>
      <span className="bar-rank">{String(index + 1).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="jan-lollipop-track"><i style={{ width: `${Math.max(0, v / max * 100)}%`, background: color }}/><b className="median" style={{ left: `${medianPosition}%` }}/></span><strong className="jan-lollipop-value">{format(v)}</strong>
    </button>;
  })}</div><div className="jan-lollipop-axis"><span>0</span><span>Median {format(med)}</span><span>{format(max)}</span></div></>;
}

function RatioScatter({ rows, xValue, yValue, xLabel, yLabel, selected = '', onPick }: {
  rows: ChartRow[]; xValue: (row: ChartRow) => number; yValue: (row: ChartRow) => number; xLabel: string; yLabel: string; selected?: string; onPick?: (name: string) => void;
}) {
  const valid = rows.filter((row) => Number.isFinite(xValue(row)) && Number.isFinite(yValue(row)));
  const xs = valid.map(xValue), ys = valid.map(yValue), sizes = valid.map((row) => row.g('total_accounts_opened'));
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const medX = median(xs), medY = median(ys);
  const xPos = 4 + (medX - minX) / (maxX - minX || 1) * 91;
  const yPos = 4 + (medY - minY) / (maxY - minY || 1) * 91;
  const maxSize = Math.max(1, ...sizes);
  return <div className="jan-scatter-wrap"><div className="jan-scatter-y">{yLabel}</div><div className="jan-scatter-area">
    <div className="jan-scatter-median-x" style={{ top: `${100 - yPos}%` }}/><div className="jan-scatter-median-y" style={{ left: `${xPos}%` }}/>
    <span className="jan-scatter-quadrant q2">Below-median RuPay<br/>Above-median zero-balance</span><span className="jan-scatter-quadrant q1">Above both medians</span><span className="jan-scatter-quadrant q3">Below both medians</span><span className="jan-scatter-quadrant q4">Above-median RuPay<br/>Below-median zero-balance</span>
    {valid.map((row) => {
      const x = 4 + (xValue(row) - minX) / (maxX - minX || 1) * 91;
      const y = 4 + (yValue(row) - minY) / (maxY - minY || 1) * 91;
      const size = 9 + Math.sqrt(Math.max(0, row.g('total_accounts_opened')) / maxSize) * 12;
      const tip = `${row.n} · ${xLabel}: ${fmt(xValue(row), 1)}% · ${yLabel}: ${fmt(yValue(row), 1)}% · Accounts opened: ${fmt(row.g('total_accounts_opened'))}`;
      return <button type="button" key={row.n} className={`jan-scatter-dot ${selected === row.n ? 'selected' : ''}`} style={{ left: `${x}%`, bottom: `${y}%`, width: `${size}px`, height: `${size}px` }} title={tip} aria-label={tip} aria-pressed={selected === row.n} onClick={() => onPick?.(row.n)}>{row.n.slice(0, 1)}</button>;
    })}
  </div><div className="jan-scatter-x">{xLabel}</div><div className="chart-axis-note"><span>Dashed guides: district medians ({fmt(medX, 1)}% and {fmt(medY, 1)}%)</span><span>Bubble size: accounts opened</span></div></div>;
}

function JanStoryModule({ number, title, stat, children }: { number: string; title: string; stat: string; children: ReactNode }) {
  return <article className="jan-story-card"><span className="story-number">{number}</span><h3>{title}</h3><strong>{stat}</strong><p>{children}</p></article>;
}

function ParetoList({ rows, value, format = (v: number) => fmt(v), selected = '', onPick }: { rows: ChartRow[]; value: (row: ChartRow) => number; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void }) {
  const sorted = rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a));
  const total = sorted.reduce((acc, row) => acc + value(row), 0) || 1;
  const max = Math.max(1, ...sorted.map(value));
  let cumulative = 0;
  return <div className="pareto-list">{sorted.map((row, index) => {
    const current = value(row); cumulative += current; const share = current / total * 100; const cum = cumulative / total * 100;
    const tip = `${row.n}: ${format(current)} · ${share.toFixed(1)}% of the displayed total · Cumulative share ${cum.toFixed(1)}%`;
    return <button type="button" key={row.n} className={`pareto-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={tip} title={tip} onClick={() => onPick?.(row.n)}>
      <span className="bar-rank">{index + 1}</span><span className="bar-label">{row.n}</span><span className="pareto-track"><i style={{ width: `${current / max * 100}%` }}/></span><b>{format(current)}</b><span className="pareto-share">{cum.toFixed(0)}%</span>
    </button>;
  })}<div className="chart-axis-note"><span>Bars: value by district</span><span>Right: cumulative share</span></div></div>;
}

function SplitStory({ children, story }: { children: ReactNode; story: ReactNode }) {
  return <div className="visual-story-grid"><div>{children}</div><div>{story}</div></div>;
}



type Row = DistrictRow;
type Ctx = { rows: Row[]; allRows: Row[]; sel: string; pick: (name: string) => void; json: any };
type MetricConfig = { label: string; f: (row: Row) => number; key?: string };
const top = <T extends { n: string }>(rows: T[], value: (row: T) => number) => rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a))[0];
const low = <T extends { n: string }>(rows: T[], value: (row: T) => number) => rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(a) - value(b))[0];
const toRow = (record: any, name: string): Row => ({ n: name, g: (key: string) => {
  const value = record?.[key];
  if (value == null || value === '') return NaN;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
} });
const cleanFormat = (value: number, label: string) => {
  if (!Number.isFinite(value)) return 'No data';
  if (/deposit.*crore|crore.*deposit/i.test(label)) return `₹${fmt(value, 2)} cr`;
  if (/deposit per account/i.test(label)) return `₹${fmt(value)}`;
  if (/₹|rupee|emolument|gva/i.test(label)) return `₹${fmt(value)}`;
  if (/percent|%|share|rate/i.test(label)) return `${fmt(value, 1)}%`;
  if (/\bkm\b/i.test(label)) return `${fmt(value)} km`;
  if (/hdi|mpi/i.test(label)) return fmt(value, 3);
  if (/per worker|per business|per centre/i.test(label)) return fmt(value, 1);
  return fmt(value);
};

interface Props {
  id: string;
  file: string;
  color: string;
  note: string;
  period: string;
  cols: [string, string][];
  ratios?: [string, (row: Row) => number][];
  mix?: string[];
  map: [string, (row: Row) => number];
  head: (rows: Row[]) => string;
  metricDefault?: string;
  children: (context: Ctx) => ReactNode;
}

function DashboardLayout({ id, file, color, note, period, cols, ratios = [], map, head, metricDefault, children }: Props) {
  const json = useJSON(`/data/via/${file}.json`);
  const geo = useJSON('/data/districts.geojson');
  const [division, setDivision] = useState('All');
  const [selected, setSelected] = useState('');
  const [districtQuery, setDistrictQuery] = useState('');
  const [mapMetricIndex, setMapMetricIndex] = useState(() => { const labels = [...ratios.map(([label]) => label), ...cols.map(([, label]) => label)]; return Math.max(0, labels.findIndex((label) => label === map[0])); });
  const [metricIndex, setMetricIndex] = useState(() => Math.max(0, [...ratios.map(([label]) => label), ...cols.map(([, label]) => label)].findIndex((label) => label === metricDefault)));
  const [ranking, setRanking] = useState('All districts');
  const [compare, setCompare] = useState<string[]>([]);

  const records = (json?.important_indicators ?? json?.data ?? []) as any[];
  const metrics: MetricConfig[] = useMemo(() => [
    ...ratios.map(([label, f]) => ({ label, f })),
    ...cols.map(([key, label]) => ({ label, key, f: (row: Row) => row.g(key) })),
  ], [cols, ratios]);
  const allRows = useMemo(() => DISTRICTS.map((name) => toRow(findDistrictRecord(records, name), name)), [records]);
  const rows = useMemo(() => allRows.filter((row) => division === 'All' || DIV[row.n] === division), [allRows, division]);
  const metric = metrics[Math.min(metricIndex, Math.max(0, metrics.length - 1))] ?? { label: 'Indicator', f: () => NaN };
  const available = rows.filter((row) => Number.isFinite(metric.f(row)));
  const sorted = [...available].sort((a, b) => metric.f(b) - metric.f(a));
  const topFive = sorted.slice(0, 5);
  const bottomFive = sorted.slice(-5).reverse();
  const ranked = ranking === 'Top 5' ? topFive : ranking === 'Bottom 5' ? bottomFive : sorted;
  const avg = average(available.map(metric.f));
  const med = median(available.map(metric.f));
  const leader = sorted[0];
  const last = sorted[sorted.length - 1];
  const focus = rows.find((row) => row.n === selected) ?? leader ?? rows[0];
  const sourceRows = rows.length;
  const dataCount = available.length;
  const page = PAGES.find(([key]) => key === id);
  const title = page?.[1] ?? 'District indicators';
  const delta = leader && last ? metric.f(leader) - metric.f(last) : NaN;
  const format = (value: number) => cleanFormat(value, metric.label);
  const select = (name: string) => { const next = selected === name ? '' : name; setSelected(next); setDistrictQuery(next); };
  const toggleCompare = (name: string) => setCompare((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name].slice(-3));

  const districtMap = useMemo(() => {
    if (!geo?.features?.length) return null;
    const features = geo.features.map(fix);
    const collection = { type: 'FeatureCollection', features } as any;
    const projection = geoMercator().fitSize([500, 340], collection);
    const path = geoPath(projection);
    return { features, path };
  }, [geo]);

  if (!json || !geo || json?.__loadError || geo?.__loadError) return <main className="loading-shell"><div className="loading-mark">VIA</div><p>{json?.__loadError || geo?.__loadError ? 'A source file could not be loaded.' : 'Preparing district data…'}</p>{json?.__loadError || geo?.__loadError ? <small>{json?.__loadError ?? geo?.__loadError}</small> : <div className="loading-track"><i/></div>}</main>;

  const safeMapMetricIndex = Math.min(mapMetricIndex, Math.max(0, metrics.length - 1));
  const activeMapMetric = metrics[safeMapMetricIndex] ?? { label: map[0], f: map[1] };
  const mapMetric = activeMapMetric.f;
  const mapValues = allRows.map(mapMetric).filter(Number.isFinite);
  const mapMax = Math.max(1, ...mapValues);
  const mapMin = Math.min(0, ...mapValues);
  const getFill = (name: string) => {
    const row = allRows.find((item) => norm(item.n) === norm(name));
    if (!row || !Number.isFinite(mapMetric(row))) return '#EEF1EE';
    const value = mapMetric(row);
    const ratio = (value - mapMin) / (mapMax - mapMin || 1);
    return `color-mix(in srgb, ${color} ${16 + ratio * 66}%, white)`;
  };
  const selectedMetrics = focus ? cols.slice(0, 4).map(([key, label]) => ({ label, value: focus.g(key) })) : [];
  const totalAccountsInScope = sum(rows.map((row) => row.g('total_accounts_opened')));
  const rupayInScope = sum(rows.map((row) => row.g('no_of_rupay_cards_issued')));
  const zeroBalanceInScope = sum(rows.map((row) => row.g('no_of_zero_balance_accounts')));
  const depositsInScope = sum(rows.map((row) => row.g('total_deposit_crore')));
  const rupayRatioInScope = totalAccountsInScope ? rupayInScope / totalAccountsInScope * 100 : NaN;
  const zeroRatioInScope = totalAccountsInScope ? zeroBalanceInScope / totalAccountsInScope * 100 : NaN;
  const depositPerAccountInScope = totalAccountsInScope ? depositsInScope * 1e7 / totalAccountsInScope : NaN;

  return (
    <main className="page-shell" style={{ '--accent': color } as CSSProperties}>
      <style>{PAGE_CSS}</style>
      <nav className="topic-nav" aria-label="Topic navigation">
        <a className="nav-home" href="#/">Overview</a>
        {PAGES.map(([slug, label, , group]) => <a key={slug} href={`#/${slug}`} className={slug === id ? 'active' : ''} aria-current={slug === id ? 'page' : undefined} title={group}>{label}</a>)}
      </nav>

      <header className="page-heading">
        <div className="page-heading-copy">
          <div className="eyebrow">{page?.[3] ?? 'DISTRICT INTELLIGENCE'} / VIDARBHA</div>
          <h1>{title}</h1>
          <p>{head(rows)}</p>
          <div className="meta-line"><span>{period}</span><span>{dataCount} of {sourceRows} Vidarbha districts with values for this indicator</span></div>
        </div>
        <div className="page-index"><span>DATA STORY</span><strong>{String(PAGES.findIndex(([slug]) => slug === id) + 1).padStart(2, '0')}</strong><small> / 10</small></div>
      </header>

      <section className="filter-bar" aria-label="Dashboard filters">
        <label><span>Division</span><select value={division} onChange={(event) => { setDivision(event.target.value); setSelected(''); setDistrictQuery(''); }}><option>All</option><option>Amravati</option><option>Nagpur</option></select></label>
        <label className="district-search-wrap"><span>Find district</span><input list={`district-options-${id}`} value={districtQuery} placeholder="Type or choose a district" onChange={(event) => { const value = event.target.value; setDistrictQuery(value); const match = rows.find((row) => norm(row.n) === norm(value)); setSelected(match?.n ?? ''); }}/><datalist id={`district-options-${id}`}>{rows.map((row) => <option key={row.n} value={row.n}/>)}</datalist></label>
        <label className="wide-filter"><span>Show me</span><select value={metricIndex} onChange={(event) => setMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label>
        <label><span>Ranking</span><select value={ranking} onChange={(event) => setRanking(event.target.value)}><option>All districts</option><option>Top 5</option><option>Bottom 5</option></select></label>
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setDistrictQuery(''); setRanking('All districts'); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); setMapMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === map[0]))); setCompare([]); }}>Reset view</button>
      </section>

      <section className="kpi-strip" aria-label="Jan Dhan summary for the selected scope">
        <Kpi label="Accounts opened" value={fmt(totalAccountsInScope)} detail={`${rows.length} Vidarbha districts in scope`} />
        <Kpi label="RuPay cards issued" value={fmt(rupayInScope)} detail={`${fmt(rupayRatioInScope, 1)}% of the account count`} tone="ink" />
        <Kpi label="Zero-balance accounts" value={fmt(zeroBalanceInScope)} detail={`${fmt(zeroRatioInScope, 1)}% of the account count`} tone="amber" />
        <Kpi label="Total deposits" value={`₹${fmt(depositsInScope, 2)} cr`} detail={`₹${fmt(depositPerAccountInScope)} per recorded account`} />
      </section>

      <section className="lead-grid">
        <div className="panel ranking-panel">
          <SectionHeading eyebrow="01 / COMPARE DISTRICTS" title={metric.label} description={`A simple ranking of the ${dataCount} Vidarbha districts with a recorded value. Select a row to focus that district across the page.`} right={<span className="unit-tag">{ranking}</span>} />
          <BarList rows={ranked} value={metric.f} label={metric.label} selected={selected} onPick={select} color={color} format={format}/>
          <div className="panel-foot"><span>Ranked from highest to lowest recorded value</span><span>Hover, focus or select a district</span></div>
        </div>
        <aside className="panel narrative-panel">
          <span className="eyebrow">02 / THE STORY BEHIND IT</span>
          <h2>{selected ? `${selected} in context` : leader ? `${leader.n} leads this comparison` : 'No values available'}</h2>
          {leader && last ? <>
            <p className="narrative-lede">{leader.n} records <strong>{format(metric.f(leader))}</strong> for {metric.label.toLowerCase()}, while {last.n} records <strong>{format(metric.f(last))}</strong>.</p>
            <div className="narrative-stat"><strong>{format(delta)}</strong><span>is the difference between the highest and lowest recorded district values.</span></div>
            <p className="narrative-small">The district average is {format(avg)}. The median is {format(med)}. These are simple averages across districts with available values, not population-weighted estimates.</p>
          </> : <p>There are no comparable values in the selected view.</p>}
          {selected && focus && Number.isFinite(metric.f(focus)) && <div className="selected-callout"><span className="eyebrow">SELECTED DISTRICT</span><strong>{focus.n}</strong><p>{format(metric.f(focus))} · rank {sorted.findIndex((row) => row.n === focus.n) + 1} of {sorted.length} for this indicator.</p></div>}
          <div className="plain-language"><b>How to read this</b><p>{note}</p></div>
        </aside>
      </section>

      <section className="map-profile-grid">
        <div className="panel map-panel">
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded independently by ${activeMapMetric.label.toLowerCase()}; changing the map measure does not change the ranking above.`}/>
          <div className="map-control-row"><label><span>Colour map by</span><select value={safeMapMetricIndex} onChange={(event) => setMapMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label><span className="caption">Map scale recalculates for all 11 districts</span></div>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => { setSelected(name); setDistrictQuery(name); }} onKeyDown={(event: KeyboardEvent<SVGGElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(name); setDistrictQuery(name); } }}>
                <title>{name}: {allRows.find((row) => row.n === name) ? cleanFormat(mapMetric(allRows.find((row) => row.n === name)!), activeMapMetric.label) : 'No data'}</title>
                <path d={path} fill={getFill(name)} />
                <text x={districtMap.path.centroid(feature)[0]} y={districtMap.path.centroid(feature)[1]}>{name}</text>
              </g>;
            })}
          </svg>}
          <div className="map-legend"><span><i className="legend-low"/>Lower value</span><span><i className="legend-high"/>Higher value</span><span><i className="legend-missing"/>No value</span></div>
        </div>
        <aside className="panel district-profile">
          <span className="eyebrow">DISTRICT PROFILE</span>
          <div className="profile-title"><h2>{focus?.n ?? 'Select a district'}</h2><span>{focus ? `${DIV[focus.n]} division` : 'Vidarbha'}</span></div>
          <div className="profile-focus"><small>{metric.label}</small><strong>{focus ? format(metric.f(focus)) : '—'}</strong><span>{focus && Number.isFinite(metric.f(focus)) ? `Rank ${sorted.findIndex((row) => row.n === focus.n) + 1} of ${sorted.length}` : 'No value available'}</span></div>
          <div className="profile-metrics">{selectedMetrics.map((item) => <div key={item.label}><span>{item.label}</span><b>{cleanFormat(item.value, item.label)}</b></div>)}</div>
          <p className="profile-help">Choose a district on the map or in the filter above. The profile keeps source values separate from calculated comparisons.</p>
        </aside>
      </section>

      <section className="topic-content">
        <div className="content-intro"><div><span className="eyebrow">04 / GO DEEPER</span><h2>Explore the indicator</h2></div><p>Different questions need different charts. This section uses a visual designed for this dataset, rather than repeating the same ranking everywhere.</p></div>
        {children({ rows, allRows, sel: selected, pick: (name) => { setSelected(name); setDistrictQuery(name); }, json })}
      </section>

      <section className="panel compare-panel">
        <div className="compare-heading"><div><span className="eyebrow">05 / SIDE-BY-SIDE</span><h2>Compare districts</h2><p>Select up to three districts. Raw source counts and separately derived ratios are shown side by side.</p></div><div className="jan-compare-select"><select value="" onChange={(event) => { if (event.target.value) toggleCompare(event.target.value); }} aria-label="Add district to comparison"><option value="">Add a district…</option>{allRows.filter((row) => !compare.includes(row.n)).map((row) => <option key={row.n} value={row.n}>{row.n}</option>)}</select><button className="reset-button" type="button" onClick={() => setCompare([])}>Clear</button></div></div>
        <div className="jan-compare-tags">{compare.map((name) => <button type="button" key={name} onClick={() => toggleCompare(name)} aria-label={`Remove ${name} from comparison`}>{name} ×</button>)}</div>
        <div className="compare-table-wrap"><table className="data-table"><thead><tr><th>Indicator</th>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => <th key={name}>{name}</th>)}</tr></thead><tbody>
          {cols.map(([key, label]) => <tr key={key}><td>{label}</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = allRows.find((item) => item.n === name); return <td key={name}>{row ? cleanFormat(row.g(key), label) : '—'}</td>; })}</tr>)}
          <tr><td>RuPay cards / accounts (%)</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = allRows.find((item) => item.n === name); return <td key={name}>{row ? `${fmt(row.g('no_of_rupay_cards_issued') / row.g('total_accounts_opened') * 100, 1)}%` : '—'}</td>; })}</tr>
          <tr><td>Zero-balance accounts / accounts (%)</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = allRows.find((item) => item.n === name); return <td key={name}>{row ? `${fmt(row.g('no_of_zero_balance_accounts') / row.g('total_accounts_opened') * 100, 1)}%` : '—'}</td>; })}</tr>
          <tr><td>Deposit per account (₹)</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = allRows.find((item) => item.n === name); return <td key={name}>{row ? `₹${fmt(row.g('total_deposit_crore') * 1e7 / row.g('total_accounts_opened'))}` : '—'}</td>; })}</tr>
        </tbody></table></div>
      </section>

      <details className="source-details">
        <summary>Source, coverage and methodology</summary>
        <div className="source-content"><div className="source-grid"><p><b>Source:</b> Economic Survey of Maharashtra 2025–26, Annexure 6.3 — District-wise Details of Pradhan Mantri Jan Dhan Yojana.</p><p><b>Reporting date:</b> {period}. The JSON conversion date is a processing date, not the reporting date.</p><p><b>Units:</b> Accounts and RuPay cards are counts; deposits are reported in ₹ crore.</p><p><b>Geographic coverage:</b> 11 Vidarbha districts shown on the project map. The source JSON contains {json.validation?.extracted_district_rows ?? '—'} Maharashtra district records.</p></div><p><b>How to interpret the ratios:</b> RuPay cards issued divided by total accounts opened, and zero-balance accounts divided by total accounts opened. These are count ratios, not proof of card activation, card use, unique beneficiaries or population coverage.</p><p><b>Deposit per account:</b> Derived as total reported deposits (₹ crore) × 1 crore ÷ accounts opened. It is not average income, a household balance distribution or a measure of financial well-being.</p><p><b>Aggregation:</b> Region/division ratios are weighted by the relevant account totals. Any simple district averages are labelled separately. Accounts, cards and zero-balance accounts are kept as separate measures and are not added together.</p><p><b>Source file:</b> {json.metadata?.source_file ?? file + '.json'} · Validation: {json.validation?.row_count_match ? '36 of 36 source district rows extracted; no duplicate district keys; marked ready for dashboard.' : 'Review source validation metadata before interpretation.'}</p></div>
      </details>
      <footer className="page-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
    </main>
  );
}


export default function Page() {
  const cols: [string, string][] = [
    ['total_accounts_opened', 'Total accounts opened'],
    ['no_of_rupay_cards_issued', 'RuPay cards issued'],
    ['no_of_zero_balance_accounts', 'Zero-balance accounts'],
    ['total_deposit_crore', 'Total deposits (₹ crore)'],
  ];
  const [guidedStep, setGuidedStep] = useState(0);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [explorerFilter, setExplorerFilter] = useState('All districts');
  const [explorerSort, setExplorerSort] = useState('accounts');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const downloadCsv = (rows: Row[]) => {
    const header = ['District', 'Division', 'Total accounts opened', 'RuPay cards issued', 'RuPay cards / accounts (%)', 'Zero-balance accounts', 'Zero-balance / accounts (%)', 'Total deposits (₹ crore)', 'Deposit per account (₹)'];
    const body = rows.map((row) => [
      row.n,
      DIV[row.n],
      row.g('total_accounts_opened'),
      row.g('no_of_rupay_cards_issued'),
      row.g('no_of_rupay_cards_issued') / row.g('total_accounts_opened') * 100,
      row.g('no_of_zero_balance_accounts'),
      row.g('no_of_zero_balance_accounts') / row.g('total_accounts_opened') * 100,
      row.g('total_deposit_crore'),
      row.g('total_deposit_crore') * 1e7 / row.g('total_accounts_opened'),
    ]);
    const csv = [header, ...body].map((line) => line.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'vidarbha-jan-dhan-district-data.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return <DashboardLayout id="jan-dhan" period="As on 30 September 2025" file="district_wise_pm_jan_dhan_numbers" color="#167C70" metricDefault="RuPay cards / accounts (%)"
    note="This is a one-date administrative snapshot. RuPay cards issued and zero-balance accounts are separate indicators, not stages in a funnel. A RuPay card count does not establish activation or usage; a zero-balance account is not necessarily inactive. Account counts are not unique people or population coverage."
    ratios={[
      ['RuPay cards / accounts (%)', (r) => r.g('total_accounts_opened') > 0 ? r.g('no_of_rupay_cards_issued') / r.g('total_accounts_opened') * 100 : NaN],
      ['Zero-balance accounts / accounts (%)', (r) => r.g('total_accounts_opened') > 0 ? r.g('no_of_zero_balance_accounts') / r.g('total_accounts_opened') * 100 : NaN],
      ['Deposit per account (₹)', (r) => r.g('total_accounts_opened') > 0 ? r.g('total_deposit_crore') * 1e7 / r.g('total_accounts_opened') : NaN],
    ]}
    cols={cols} map={['Total accounts opened', (r) => r.g('total_accounts_opened')]}
    head={(rows) => {
      const leader = top(rows, (r) => r.g('total_accounts_opened'));
      const total = sum(rows.map((r) => r.g('total_accounts_opened')));
      const deposits = sum(rows.map((r) => r.g('total_deposit_crore')));
      return leader ? `${fmt(total)} Jan Dhan accounts and ₹${fmt(deposits, 2)} crore in recorded deposits across the ${rows.length} Vidarbha districts in this view. ${leader.n} has the largest account count.` : 'Explore district-level Jan Dhan accounts, RuPay cards, zero-balance accounts and deposits.';
    }}>
    {({ rows, allRows, sel, pick }) => {
      const accounts = (r: Row) => r.g('total_accounts_opened');
      const rupay = (r: Row) => accounts(r) > 0 ? r.g('no_of_rupay_cards_issued') / accounts(r) * 100 : NaN;
      const zero = (r: Row) => accounts(r) > 0 ? r.g('no_of_zero_balance_accounts') / accounts(r) * 100 : NaN;
      const depositPerAccount = (r: Row) => accounts(r) > 0 ? r.g('total_deposit_crore') * 1e7 / accounts(r) : NaN;
      const focus = rows.find((r) => r.n === sel) ?? top(rows, accounts);
      const totalAccounts = sum(rows.map(accounts));
      const totalRuPay = sum(rows.map((r) => r.g('no_of_rupay_cards_issued')));
      const totalZero = sum(rows.map((r) => r.g('no_of_zero_balance_accounts')));
      const totalDeposits = sum(rows.map((r) => r.g('total_deposit_crore')));
      const weightedRuPay = totalAccounts ? totalRuPay / totalAccounts * 100 : NaN;
      const weightedZero = totalAccounts ? totalZero / totalAccounts * 100 : NaN;
      const regionDepositPerAccount = totalAccounts ? totalDeposits * 1e7 / totalAccounts : NaN;
      const rupayLeader = top(rows, rupay), rupayLag = low(rows, rupay);
      const zeroLeader = top(rows, zero), zeroLowest = low(rows, zero);
      const topAccountDistrict = top(rows, accounts);
      const depositLeader = top(rows, (r) => r.g('total_deposit_crore'));
      const perAccountLeader = top(rows, depositPerAccount);
      const medianRuPay = median(rows.map(rupay));
      const medianZero = median(rows.map(zero));
      const divisionRows = ['Amravati', 'Nagpur'].map((division) => {
        const subset = allRows.filter((row) => DIV[row.n] === division);
        const a = sum(subset.map(accounts));
        const c = sum(subset.map((r) => r.g('no_of_rupay_cards_issued')));
        const z = sum(subset.map((r) => r.g('no_of_zero_balance_accounts')));
        const d = sum(subset.map((r) => r.g('total_deposit_crore')));
        return { division, count: subset.length, accounts: a, rupay: c, zero: z, deposits: d, rupayRatio: a ? c / a * 100 : NaN, zeroRatio: a ? z / a * 100 : NaN, perAccount: a ? d * 1e7 / a : NaN, avgAccounts: subset.length ? a / subset.length : NaN, avgDeposits: subset.length ? d / subset.length : NaN };
      });
      const steps = [
        { title: 'Start with the account base', body: `The ${rows.length} districts in the current view record ${fmt(totalAccounts)} accounts. ${focus?.n ?? 'Nagpur'} is the current profile focus. These are account records, not a count of unique beneficiaries or the adult population.` },
        { title: 'Look at RuPay issuance separately', body: `Across the selected districts, ${fmt(totalRuPay)} RuPay cards were issued, equivalent to ${fmt(weightedRuPay, 1)} cards per 100 recorded accounts. ${rupayLeader?.n ?? 'The leading district'} has the highest district ratio at ${fmt(rupayLeader ? rupay(rupayLeader) : NaN, 1)}%. Issuance does not confirm activation or use.` },
        { title: 'Read zero-balance accounts as a separate signal', body: `${fmt(totalZero)} accounts are recorded as zero-balance, or ${fmt(weightedZero, 1)} per 100 accounts in the current view. This is not an inactivity measure and it should not be subtracted from the RuPay figures.` },
        { title: 'Compare the deposit base', body: `The reported deposit total is ₹${fmt(totalDeposits, 2)} crore. Dividing that total by account count gives about ₹${fmt(regionDepositPerAccount)} per account, a simple aggregate ratio—not average household income or a typical account balance.` },
        { title: 'Check the two divisions', body: `Nagpur division records ₹${fmt(divisionRows[1].deposits, 2)} crore in deposits and Amravati division ₹${fmt(divisionRows[0].deposits, 2)} crore. Division ratios are account-weighted, while the dashboard labels district averages separately.` },
        { title: 'Keep the limits in view', body: 'This source is a snapshot as on 30 September 2025. It contains no prior-period series, beneficiary-level identifiers, account activity, card transaction data or population denominator. It cannot show change over time or full financial inclusion.' },
      ];
      const matchesExplorer = rows.filter((row) => {
        const q = explorerSearch.trim().toLowerCase();
        if (q && !row.n.toLowerCase().includes(q)) return false;
        if (explorerFilter === 'RuPay above median' && !(rupay(row) >= medianRuPay)) return false;
        if (explorerFilter === 'RuPay below median' && !(rupay(row) < medianRuPay)) return false;
        if (explorerFilter === 'Zero-balance above median' && !(zero(row) >= medianZero)) return false;
        if (explorerFilter === 'Zero-balance below median' && !(zero(row) < medianZero)) return false;
        return true;
      });
      const sortValue: Record<string, (row: Row) => number> = {
        accounts,
        rupayCards: (r) => r.g('no_of_rupay_cards_issued'),
        rupayRatio: rupay,
        zeroAccounts: (r) => r.g('no_of_zero_balance_accounts'),
        zeroRatio: zero,
        deposits: (r) => r.g('total_deposit_crore'),
        perAccount: depositPerAccount,
      };
      const explorerRows = [...matchesExplorer].sort((a, b) => (sortDirection === 'desc' ? -1 : 1) * (sortValue[explorerSort](a) - sortValue[explorerSort](b)));
      const changeExplorerSort = (key: string) => {
        if (explorerSort === key) setSortDirection((value) => value === 'desc' ? 'asc' : 'desc');
        else { setExplorerSort(key); setSortDirection('desc'); }
      };
      return <>
        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">A / ACCESS AND ACCOUNT POSITION</span><h2>Four indicators, four different questions</h2></div><p>Account numbers describe the recorded account base. RuPay issuance, zero-balance accounts and deposits should be read independently.</p></div>
          <SplitStory story={<StoryCard title="A larger account base is not the whole inclusion story" note="These totals help compare the size of the scheme's recorded account base. They do not establish population coverage, account ownership by unique people or activity.">
            <p>The current view contains <strong>{fmt(totalAccounts)}</strong> accounts across {rows.length} districts.</p>
            <p>{depositLeader?.n ?? 'The leading district'} has the largest district deposit base at <strong>₹{fmt(depositLeader?.g('total_deposit_crore') ?? NaN, 2)} crore</strong>. {perAccountLeader?.n ?? 'A different district'} has the highest derived deposit-per-account figure at <strong>₹{fmt(perAccountLeader ? depositPerAccount(perAccountLeader) : NaN)}</strong>.</p>
            <p>Totals show scale; derived ratios add context but do not describe the distribution across individual accounts.</p>
          </StoryCard>}>
            <ChartCard eyebrow="01 / SCALE" title="Where are more accounts recorded?" description="District ranking of accounts opened. The cumulative share at right shows how quickly the total is concentrated across the region.">
              <ParetoList rows={rows} value={accounts} format={(v) => fmt(v)} selected={sel} onPick={pick}/>
            </ChartCard>
          </SplitStory>
        </section>

        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">B / TWO DISTINCT ACCOUNT INDICATORS</span><h2>Card issuance and zero balances</h2></div><p>Both percentages use total accounts as the denominator, but neither indicates account usage on its own.</p></div>
          <SplitStory story={<StoryCard title="Do not treat this as a funnel" note="A RuPay card count is not an activation count. A zero-balance account is not necessarily dormant. The source does not include transaction or usage data.">
            <p>In the current scope, RuPay cards equal <strong>{fmt(weightedRuPay, 1)}%</strong> of the account count. Zero-balance accounts equal <strong>{fmt(weightedZero, 1)}%</strong>.</p>
            <p>These two counts can relate to the same accounts. They must not be added, subtracted or interpreted as mutually exclusive categories.</p>
          </StoryCard>}>
            <ChartCard eyebrow="02 / DISTRICT COMPARISON" title="How do the district ratios differ?" description="Each district is ranked on the same denominator—total accounts opened. Select a row to focus that district.">
              <div className="two-metric-bars">
                <div><h3>RuPay cards / accounts</h3><BarList rows={rows} value={rupay} label="RuPay cards / accounts" format={(v) => `${fmt(v, 1)}%`} selected={sel} onPick={pick}/></div>
                <div><h3>Zero-balance / accounts</h3><BarList rows={rows} value={zero} label="Zero-balance accounts / accounts" format={(v) => `${fmt(v, 1)}%`} selected={sel} onPick={pick} color="#D69A4B"/></div>
              </div>
              <div className="panel-foot"><span>Regional weighted RuPay ratio: {fmt(weightedRuPay, 1)}%</span><span>Regional weighted zero-balance ratio: {fmt(weightedZero, 1)}%</span></div>
            </ChartCard>
          </SplitStory>
        </section>

        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">C / REGIONAL DISTRIBUTION</span><h2>See how the districts sit together</h2></div><p>The scatter plot compares the two derived ratios. Bubble size represents the district's account count; dashed guides show the Vidarbha district medians.</p></div>
          <SplitStory story={<StoryCard title="The same district can rank differently across measures" note="A district with a higher RuPay issuance ratio may also have a higher zero-balance share. The measures answer different questions and should be read together, not collapsed into one score.">
            <p>Districts to the right of the vertical guide have a higher RuPay ratio than the current-view median ({fmt(medianRuPay, 1)}%). Districts above the horizontal guide have a higher zero-balance ratio than the current-view median ({fmt(medianZero, 1)}%).</p>
            <p>{rupayLeader?.n ?? 'The highest-ratio district'} leads the RuPay ratio; {zeroLeader?.n ?? 'The highest zero-balance district'} has the highest zero-balance ratio.</p>
          </StoryCard>}>
            <ChartCard eyebrow="03 / RELATIONSHIP" title="RuPay issuance vs zero-balance share" description="Each dot is a district. Larger dots have more recorded accounts. Select a dot to update the district focus.">
              <RatioScatter rows={rows} xValue={rupay} yValue={zero} xLabel="RuPay cards / accounts (%)" yLabel="Zero-balance accounts / accounts (%)" selected={sel} onPick={pick}/>
            </ChartCard>
          </SplitStory>
        </section>

        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">D / SAVINGS BASE</span><h2>Deposits: total value and account-level ratio</h2></div><p>Total deposits show the scale of reported deposits. Deposit per account is a derived ratio, not a typical or median account balance.</p></div>
          <div className="visual-story-grid">
            <ChartCard eyebrow="04 / REPORTED DEPOSITS" title="Where is the reported deposit base larger?" description="Source totals are shown in ₹ crore. Select a district to focus the profile.">
              <BarList rows={rows} value={(r) => r.g('total_deposit_crore')} label="Total deposits" format={(v) => `₹${fmt(v, 2)} cr`} selected={sel} onPick={pick} color="#167C70"/>
            </ChartCard>
            <ChartCard eyebrow="05 / DERIVED VALUE" title="Deposit per recorded account" description="Total deposits × ₹1 crore divided by accounts opened. Use as a simple aggregate ratio only.">
              <LollipopChart rows={rows} value={depositPerAccount} label="Deposit per account" format={(v) => `₹${fmt(v)}`} selected={sel} onPick={pick} color="#D69A4B"/>
              <div className="chart-axis-note"><span>Highest: {perAccountLeader?.n ?? '—'}</span><span>Vidarbha aggregate: ₹{fmt(regionDepositPerAccount)}</span></div>
            </ChartCard>
          </div>
        </section>

        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">E / DIVISION COMPARISON</span><h2>Amravati and Nagpur divisions</h2></div><p>Division-level ratios are weighted by division account totals. Average-per-district figures are simple arithmetic averages across districts.</p></div>
          <ChartCard eyebrow="06 / TWO-DIVISION VIEW" title="Account scale, deposits and the ratios" description="The division comparison always uses all 11 Vidarbha districts, even when a division filter is selected above.">
            <div className="jan-division-grid">{divisionRows.map((item) => <article className="jan-division-card" key={item.division}>
              <h3>{item.division} division</h3><p>{item.count} districts · {fmt(item.accounts)} accounts</p>
              <div className="jan-division-stats">
                <div><span>Average accounts per district</span><b>{fmt(item.avgAccounts)}</b></div>
                <div><span>RuPay cards issued</span><b>{fmt(item.rupay)}</b></div>
                <div><span>RuPay cards / accounts</span><b>{fmt(item.rupayRatio, 1)}%</b></div>
                <div><span>Zero-balance share</span><b>{fmt(item.zeroRatio, 1)}%</b></div>
                <div><span>Total deposits</span><b>₹{fmt(item.deposits, 2)} cr</b></div>
                <div><span>Deposit per account</span><b>₹{fmt(item.perAccount)}</b></div>
                <div><span>Average deposits per district</span><b>₹{fmt(item.avgDeposits, 1)} cr</b></div>
              </div>
            </article>)}</div>
          </ChartCard>
        </section>

        <section className="topic-content">
          <div className="content-intro"><div><span className="eyebrow">F / THE SIX TAKEAWAYS</span><h2>What the snapshot says</h2></div><p>These are descriptive findings from the selected district scope. They do not imply cause, programme performance or change over time.</p></div>
          <div className="jan-story-grid">
            <JanStoryModule number="01" title="Account base" stat={fmt(totalAccounts)}>{`Total recorded accounts in the current view. ${topAccountDistrict?.n ?? 'No district'} has the largest account count in the current view.`}</JanStoryModule>
            <JanStoryModule number="02" title="RuPay issuance" stat={`${fmt(weightedRuPay, 1)}%`}>{`Weighted RuPay cards-to-accounts ratio. ${rupayLeader?.n ?? '—'} is highest (${fmt(rupayLeader ? rupay(rupayLeader) : NaN, 1)}%); ${rupayLag?.n ?? '—'} is lowest (${fmt(rupayLag ? rupay(rupayLag) : NaN, 1)}%).`}</JanStoryModule>
            <JanStoryModule number="03" title="Zero-balance accounts" stat={`${fmt(weightedZero, 1)}%`}>{`${fmt(totalZero)} zero-balance accounts in the current scope. ${zeroLeader?.n ?? '—'} has the highest district share (${fmt(zeroLeader ? zero(zeroLeader) : NaN, 1)}%); ${zeroLowest?.n ?? '—'} has the lowest (${fmt(zeroLowest ? zero(zeroLowest) : NaN, 1)}%). This does not mean those accounts are inactive.`}</JanStoryModule>
            <JanStoryModule number="04" title="Deposit pool" stat={`₹${fmt(totalDeposits, 2)} cr`}>{`${depositLeader?.n ?? '—'} has the largest district deposit total. A large total can reflect scale and is not a measure of deposit distribution among account holders.`}</JanStoryModule>
            <JanStoryModule number="05" title="Per-account ratio" stat={`₹${fmt(regionDepositPerAccount)}`}>{`Aggregate deposits divided by aggregate accounts in the current scope. It is not a mean of individual account balances or a household income measure.`}</JanStoryModule>
            <JanStoryModule number="06" title="Division contrast" stat={`₹${fmt(divisionRows[1].deposits, 0)} cr`}>{`Nagpur division's recorded deposit total compared with ₹${fmt(divisionRows[0].deposits, 0)} crore in Amravati division. Six versus five districts are represented.`}</JanStoryModule>
          </div>
        </section>

        <section className="jan-guided" aria-live="polite">
          <span className="eyebrow">GUIDED DATA STORY · {guidedStep + 1} OF {steps.length}</span>
          <h3>{steps[guidedStep].title}</h3>
          <p>{steps[guidedStep].body}</p>
          <div className="guided-progress"><i style={{ width: `${(guidedStep + 1) / steps.length * 100}%` }}/></div>
          <div className="jan-guided-actions"><button type="button" disabled={guidedStep === 0} onClick={() => setGuidedStep((step) => Math.max(0, step - 1))}>Previous</button><span>Follow the indicators in order; each step is based on the same source snapshot.</span><button type="button" disabled={guidedStep === steps.length - 1} onClick={() => setGuidedStep((step) => Math.min(steps.length - 1, step + 1))}>Next insight</button></div>
        </section>

        <section className="panel jan-explorer">
          <SectionHeading eyebrow="G / DISTRICT DATA" title="Explore and download the data" description="Search districts, filter by ratio relative to the median of the current district view, and sort any numeric field. Values remain in source units." right={<button type="button" className="action-button primary" onClick={() => downloadCsv(rows)}>Download CSV</button>}/>
          <div className="jan-explorer-toolbar">
            <input type="search" value={explorerSearch} onChange={(event) => setExplorerSearch(event.target.value)} placeholder="Search district…" aria-label="Search districts in the data explorer"/>
            <select value={explorerFilter} onChange={(event) => setExplorerFilter(event.target.value)} aria-label="Filter districts by ratio"><option>All districts</option><option>RuPay above median</option><option>RuPay below median</option><option>Zero-balance above median</option><option>Zero-balance below median</option></select>
            <span className="jan-explorer-count">Showing {explorerRows.length} of {rows.length} districts</span>
          </div>
          <div className="jan-table-wrap"><table className="jan-table"><thead><tr>
            <th>District</th>
            <th><button type="button" onClick={() => changeExplorerSort('accounts')}>Accounts{explorerSort === 'accounts' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('rupayCards')}>RuPay cards{explorerSort === 'rupayCards' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('rupayRatio')}>RuPay / accounts{explorerSort === 'rupayRatio' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('zeroAccounts')}>Zero balance{explorerSort === 'zeroAccounts' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('zeroRatio')}>Zero share{explorerSort === 'zeroRatio' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('deposits')}>Deposits ₹ cr{explorerSort === 'deposits' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
            <th><button type="button" onClick={() => changeExplorerSort('perAccount')}>Deposit / account{explorerSort === 'perAccount' && <span className="jan-sort">{sortDirection === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>
          </tr></thead><tbody>{explorerRows.map((row) => <tr key={row.n} className={sel === row.n ? 'selected' : ''} tabIndex={0} onClick={() => pick(row.n)} onKeyDown={(event: KeyboardEvent<HTMLTableRowElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pick(row.n); } }}>
            <td>{row.n}</td><td>{fmt(accounts(row))}</td><td>{fmt(row.g('no_of_rupay_cards_issued'))}</td><td>{fmt(rupay(row), 1)}%</td><td>{fmt(row.g('no_of_zero_balance_accounts'))}</td><td>{fmt(zero(row), 1)}%</td><td>{fmt(row.g('total_deposit_crore'), 2)}</td><td>₹{fmt(depositPerAccount(row))}</td>
          </tr>)}</tbody></table></div>
          <p className="jan-method-note">The region and division percentages above use aggregate account totals as weights. The table's district ratios use each district's own account total. CSV export includes raw source counts and derived ratios with the selected division scope.</p>
        </section>
      </>;
    }}
  </DashboardLayout>;
}
