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

/* Manufacturing vs services: richer sector-structure analysis */
.unit-kpi-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 16px}
.unit-section{margin:0 0 18px}
.unit-section-grid{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(320px,.94fr);gap:14px;margin:0 0 14px;align-items:stretch}
.unit-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.unit-division-card{background:#fbfcfb;border:1px solid #e2eae4;border-radius:13px;padding:15px;min-width:0}
.unit-division-card h3{font:800 24px/1 Impact,'Arial Narrow',sans-serif;color:#1a443c;margin:0 0 5px}
.unit-division-card>p{font-size:9px;color:#809087;margin:0 0 12px}
.unit-division-total{font:800 30px/1 Impact,'Arial Narrow',sans-serif;color:#167c70;margin:4px 0 9px}
.unit-division-bar{height:10px;background:#e9efeb;border-radius:99px;overflow:hidden;display:flex;margin:0 0 10px}
.unit-division-bar i{height:100%;display:block}
.unit-division-stat{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid #e8eee9;font-size:9px;color:#687a70}
.unit-division-stat b{font:700 11px 'Geist Mono',monospace;color:#29483d;text-align:right}
.unit-benchmark{display:grid;gap:12px}
.unit-benchmark-row{display:grid;grid-template-columns:minmax(110px,150px) minmax(60px,1fr) 70px;gap:10px;align-items:center}
.unit-benchmark-row>span:first-child{font-size:10px;font-weight:650;color:#40584d}
.unit-benchmark-track{height:12px;background:#edf1ee;border-radius:99px;overflow:hidden}
.unit-benchmark-track i{display:block;height:100%;background:#167c70;border-radius:99px}
.unit-benchmark-row b{font:600 10px 'Geist Mono',monospace;text-align:right;color:#40544c}
.unit-quadrant{position:relative;padding:8px 8px 26px 34px}
.unit-quadrant-plot{height:285px;position:relative;border-left:1px solid #cfd9d2;border-bottom:1px solid #cfd9d2;background:linear-gradient(180deg,transparent 49.5%,#edf1ee 50%,transparent 50.5%),linear-gradient(90deg,transparent 49.5%,#edf1ee 50%,transparent 50.5%);overflow:visible}
.unit-quadrant-plot:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(22,124,112,.035) 50%,rgba(214,154,75,.035) 50%);pointer-events:none}
.unit-median-line{position:absolute;z-index:1;pointer-events:none}
.unit-median-line.vertical{top:0;bottom:0;width:0;border-left:1px dashed #9eafa5}
.unit-median-line.horizontal{left:0;right:0;height:0;border-top:1px dashed #9eafa5}
.unit-quadrant-dot{position:absolute;z-index:2;transform:translate(-50%,50%);border:2px solid white;background:#167c70;color:white;border-radius:50%;font:800 7px/1 Geist,sans-serif;display:grid;place-items:center;padding:0;box-shadow:0 2px 8px #173c3528;cursor:pointer;transition:transform .15s,background .15s}
.unit-quadrant-dot:hover,.unit-quadrant-dot.is-selected{background:#d19445;transform:translate(-50%,50%) scale(1.22)}
.unit-quadrant-label{position:absolute;z-index:1;font:700 8px/1.3 Geist,sans-serif;color:#819087;pointer-events:none;max-width:115px}
.unit-quadrant-label.q1{top:5px;right:7px;text-align:right}.unit-quadrant-label.q2{top:5px;left:7px}.unit-quadrant-label.q3{bottom:5px;left:7px}.unit-quadrant-label.q4{bottom:5px;right:7px;text-align:right}
.unit-quadrant-y{position:absolute;left:0;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#708078;white-space:nowrap}
.unit-quadrant-x{text-align:center;font-size:9px;color:#708078;margin-top:7px}
.unit-quadrant-note{font-size:9px;line-height:1.5;color:#87958d;margin-top:10px}
.unit-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:14px 0 18px}
.unit-story{background:#fff;border:1px solid #e1e9e3;border-radius:12px;padding:15px;min-width:0}
.unit-story>span{font:800 25px/1 Impact,'Arial Narrow',sans-serif;color:#a2b9aa}
.unit-story h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;color:#1b4038;margin:8px 0}
.unit-story p{font-size:10px;line-height:1.55;color:#687a70;margin:0}
.unit-story b{display:block;font:800 22px Impact,'Arial Narrow',sans-serif;color:#167c70;margin:8px 0 4px}
.unit-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}
.unit-guided .eyebrow{color:#a9d2c4}.unit-guided h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0}
.unit-guided p{max-width:850px;font-size:12px;line-height:1.6;color:#d9e7df;margin:7px 0}
.unit-guided-progress{height:4px;background:#46635b;border-radius:99px;overflow:hidden;margin:13px 0}
.unit-guided-progress i{display:block;height:100%;background:#d8b57b}
.unit-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.unit-guided-actions button{background:#f5faf6;color:#183f39;border:1px solid #f5faf6;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}
.unit-guided-actions span{font-size:9px;color:#b9d0c6}
.unit-explorer{margin:16px 0 20px}
.unit-explorer-tools{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:8px 0 12px}
.unit-explorer-tools input,.unit-explorer-tools select{border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}
.unit-explorer-tools input{flex:1;min-width:210px}
.unit-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:750}
.unit-explorer .data-table{min-width:880px}
.unit-explorer .data-table th button{border:0;background:transparent;padding:0;color:inherit;font:inherit;text-align:inherit;cursor:pointer}.table-district-pick{border:0;background:transparent;padding:0;color:#145e54;font:700 10px Geist,sans-serif;text-decoration:underline;text-decoration-color:#b9d0c6;text-underline-offset:3px;cursor:pointer}
.unit-explorer .data-table th button:hover{color:#167c70}
.unit-explorer-count{font-size:9px;color:#87958d;margin-left:auto}
.unit-glossary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.unit-glossary p{background:#f7faf7;border-radius:8px;padding:10px;margin:0;font-size:10px;line-height:1.5;color:#687a70}
.unit-glossary b{display:block;color:#435950;margin-bottom:3px}
.unit-caution{font-size:9px;line-height:1.55;color:#819087;margin-top:10px}
@media(max-width:900px){.unit-section-grid{grid-template-columns:1fr}.unit-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.unit-kpi-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.unit-division-grid{grid-template-columns:1fr}.unit-story-grid{grid-template-columns:1fr}.unit-glossary{grid-template-columns:1fr}.unit-explorer-tools input{min-width:100%}.unit-benchmark-row{grid-template-columns:100px minmax(40px,1fr) 62px;gap:7px}.unit-quadrant-plot{height:235px}.unit-guided{padding:16px}}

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
  ['uam-msme-units', 'MSME manufacturing & services', 'Manufacturing and service unit mix', 'ECONOMY'],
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
type Segment = { key: string; label: string; color: string };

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

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return <div className="legend">{items.map((item) => <span key={item.label}><i style={{ background: item.color }}/>{item.label}</span>)}</div>;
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

function StackedBars({ rows, segments, selected = '', onPick, format = (v: number) => fmt(v), showTotal = true }: { rows: ChartRow[]; segments: Segment[]; selected?: string; onPick?: (name: string) => void; format?: (v: number) => string; showTotal?: boolean }) {
  const data = rows.filter((row) => segments.some((s) => Number.isFinite(row.g(s.key)) && row.g(s.key) > 0));
  return <div className="stacked-list">{data.map((row) => {
    const total = segments.reduce((acc, s) => acc + (Number.isFinite(row.g(s.key)) ? row.g(s.key) : 0), 0);
    const title = `${row.n} · ${segments.map((s) => `${s.label}: ${format(row.g(s.key))}`).join(' · ')} · Total: ${format(total)}`;
    return <button type="button" key={row.n} className={`stacked-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={title} title={title} onClick={() => onPick?.(row.n)}>
      <span className="stacked-name">{row.n}</span><span className="stacked-track">{segments.map((segment) => {
        const raw = row.g(segment.key); const amount = Number.isFinite(raw) ? Math.max(0, raw) : 0;
        return <i key={segment.key} title={`${segment.label}: ${format(amount)}`} style={{ width: `${total ? amount / total * 100 : 0}%`, background: segment.color }}/>;
      })}</span>{showTotal && <b className="stacked-total">{format(total)}</b>}
    </button>;
  })}</div>;
}

function MetricSwitch({ items, value, onChange }: { items: { key: string; label: string }[]; value: string; onChange: (key: string) => void }) {
  return <div className="metric-switch" role="group" aria-label="Choose a measure">{items.map((item) => <button type="button" key={item.key} onClick={() => onChange(item.key)} aria-pressed={value === item.key}>{item.label}</button>)}</div>;
}

function PairedBars({ rows, first, second, firstLabel, secondLabel, selected = '', onPick, format = (v: number) => fmt(v) }: {
  rows: ChartRow[]; first: string; second: string; firstLabel: string; secondLabel: string; selected?: string; onPick?: (name: string) => void; format?: (v: number) => string;
}) {
  const valid = rows.filter((row) => Number.isFinite(row.g(first)) && Number.isFinite(row.g(second)));
  const max = Math.max(1, ...valid.flatMap((row) => [row.g(first), row.g(second)]));
  return <><Legend items={[{ label: firstLabel, color: '#167c70' }, { label: secondLabel, color: '#d69a4b' }]}/><div className="paired-list">{valid.map((row) => {
    const a = row.g(first), b = row.g(second);
    const tip = `${row.n} · ${firstLabel}: ${format(a)} · ${secondLabel}: ${format(b)}`;
    return <button type="button" key={row.n} className={`paired-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} onClick={() => onPick?.(row.n)}>
      <span className="paired-name">{row.n}</span><span className="paired-bars"><i><b style={{ width: `${a / max * 100}%` }}/></i><i><b style={{ width: `${b / max * 100}%` }}/></i></span><span className="paired-values"><b>{format(a)}</b><b>{format(b)}</b></span>
    </button>;
  })}</div></>;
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
  if (/₹|rupee|emolument|gva/i.test(label)) return `₹${fmt(value)}`;
  if (/per manufacturing unit/i.test(label)) return `${fmt(value, 2)}×`;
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
  const select = (name: string) => setSelected((current) => current === name ? '' : name);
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

  const mapMetric = metrics.find((item) => item.label === map[0])?.f ?? map[1];
  const mapValues = rows.map(mapMetric).filter(Number.isFinite);
  const mapMax = Math.max(1, ...mapValues);
  const mapMin = Math.min(0, ...mapValues);
  const getFill = (name: string) => {
    const row = rows.find((item) => norm(item.n) === norm(name));
    if (!row || !Number.isFinite(mapMetric(row))) return '#EEF1EE';
    const value = mapMetric(row);
    const ratio = (value - mapMin) / (mapMax - mapMin || 1);
    return `color-mix(in srgb, ${color} ${16 + ratio * 66}%, white)`;
  };
  const selectedMetrics = focus ? cols.slice(0, 4).map(([key, label]) => ({ label, value: focus.g(key) })) : [];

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
        <label><span>Division</span><select value={division} onChange={(event) => { setDivision(event.target.value); setSelected(''); setCompare([]); }}><option>All</option><option>Amravati</option><option>Nagpur</option></select></label>
        <label><span>District</span><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">All districts</option>{rows.map((row) => <option key={row.n}>{row.n}</option>)}</select></label>
        <label className="wide-filter"><span>Show me</span><select value={metricIndex} onChange={(event) => setMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label>
        <label><span>Ranking</span><select value={ranking} onChange={(event) => setRanking(event.target.value)}><option>All districts</option><option>Top 5</option><option>Bottom 5</option></select></label>
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setCompare([]); setRanking('All districts'); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); }}>Reset view</button>
      </section>

      <section className="kpi-strip" aria-label="Indicator summary">
        <Kpi label="Average across districts" value={format(avg)} detail={`Median ${format(med)}`} />
        <Kpi label="Highest recorded" value={leader?.n ?? '—'} detail={leader ? format(metric.f(leader)) : 'No available value'} tone="ink" />
        <Kpi label="Lowest recorded" value={last?.n ?? '—'} detail={last ? format(metric.f(last)) : 'No available value'} tone="amber" />
        <Kpi label="Difference between highest and lowest" value={Number.isFinite(delta) ? format(delta) : '—'} detail={`${dataCount} districts compared`} />
      </section>

      <section className="lead-grid">
        <div className="panel ranking-panel">
          <SectionHeading eyebrow="01 / COMPARE DISTRICTS" title={metric.label} description={`A simple ranking of the ${dataCount} Vidarbha districts with a recorded value. Select a row to focus that district across the page.`} right={<span className="unit-tag">{ranking}</span>} />
          <BarList rows={ranked} value={metric.f} label={metric.label} selected={selected} onPick={select} color={color} format={format}/>
          <div className="panel-foot"><span>1 = highest recorded value</span><span>Hover or focus a bar for details</span></div>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded by ${map[0].toLowerCase()}. Select a district to update its profile and the district comparison.`}/>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => setSelected(name)} onKeyDown={(event: KeyboardEvent<SVGGElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(name); } }}>
                <title>{name}: {rows.find((row) => row.n === name) ? format(mapMetric(rows.find((row) => row.n === name)!)) : 'No data'}</title>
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
        {children({ rows, allRows, sel: selected, pick: (name) => setSelected(name), json })}
      </section>

      <section className="panel compare-panel">
        <div className="compare-heading"><div><span className="eyebrow">05 / SIDE-BY-SIDE</span><h2>Compare districts</h2><p>Select up to three districts to compare the recorded values directly.</p></div><div className="compare-picker">{rows.map((row) => <button key={row.n} type="button" onClick={() => toggleCompare(row.n)} aria-pressed={compare.includes(row.n)}>{row.n}</button>)}</div></div>
        <div className="compare-table-wrap"><table className="data-table"><thead><tr><th>Indicator</th>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => <th key={name}>{name}</th>)}</tr></thead><tbody>{cols.map(([key, label]) => <tr key={key}><td>{label}</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = rows.find((item) => item.n === name); return <td key={name}>{row ? cleanFormat(row.g(key), label) : '—'}</td>; })}</tr>)}</tbody></table></div>
      </section>

      <details className="source-details">
        <summary>Source, coverage and methodology</summary>
        <div className="source-content"><p><b>Reporting period:</b> {period}</p><p>{note}</p><p><b>Source file:</b> {json.metadata?.source_file ?? file + '.json'}</p><p><b>Coverage:</b> This dashboard view is limited to the 11 Vidarbha districts in the project map. Missing or null values are displayed as unavailable and are not converted to zero. District averages shown above are unweighted.</p><p><b>Source validation:</b> {json.validation ? `${json.validation.extracted_district_rows ?? 'Not stated'} extracted rows; source readiness: ${json.validation.ready_for_dashboard === false ? 'review required' : json.validation.ready_for_dashboard === true ? 'marked ready' : 'not specified'}.` : 'This source file does not include validation metadata.'}</p></div>
      </details>
      <footer className="page-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
    </main>
  );
}


type UnitSortKey = 'district' | 'manufacturing' | 'services' | 'total' | 'manufacturingShare' | 'serviceShare' | 'ratio' | 'vidarbhaShare';

function enrichUnitRow(row: Row): Row {
  return {
    n: row.n,
    g: (key: string) => {
      const manufacturing = row.g('TotalManufacturingUnit');
      const services = row.g('TotalServiceUnit');
      const combined = manufacturing + services;
      switch (key) {
        case 'combined_units': return Number.isFinite(manufacturing) && Number.isFinite(services) ? combined : NaN;
        case 'manufacturing_share': return combined > 0 ? manufacturing / combined * 100 : NaN;
        case 'service_share': return combined > 0 ? services / combined * 100 : NaN;
        case 'service_to_manufacturing': return manufacturing > 0 ? services / manufacturing : NaN;
        case 'service_lead': return Number.isFinite(manufacturing) && Number.isFinite(services) ? services - manufacturing : NaN;
        case 'service_lead_share': return combined > 0 ? (services - manufacturing) / combined * 100 : NaN;
        default: return row.g(key);
      }
    },
  };
}

function sumFinite(values: number[]) {
  return values.reduce((total, value) => total + (Number.isFinite(value) ? value : 0), 0);
}

function UnitQuadrant({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const valid = rows.map(enrichUnitRow).filter((row) => Number.isFinite(row.g('combined_units')) && Number.isFinite(row.g('service_share')));
  const xValues = valid.map((row) => row.g('combined_units'));
  const yValues = valid.map((row) => row.g('service_share'));
  const medianX = median(xValues);
  const medianY = median(yValues);
  const maxX = Math.max(1, ...xValues);
  const minY = Math.max(0, Math.floor(Math.min(...yValues) / 5) * 5 - 5);
  const maxY = Math.min(100, Math.ceil(Math.max(...yValues) / 5) * 5 + 5);
  const xMedianPos = 2 + medianX / maxX * 94;
  const yMedianPos = 3 + (medianY - minY) / (maxY - minY || 1) * 92;
  return <div className="unit-quadrant">
    <div className="unit-quadrant-y">Service share of recorded units (%)</div>
    <div className="unit-quadrant-plot">
      <i className="unit-median-line vertical" style={{ left: `${xMedianPos}%` }}/>
      <i className="unit-median-line horizontal" style={{ bottom: `${yMedianPos}%` }}/>
      <span className="unit-quadrant-label q1">Higher scale<br/>Higher service share</span>
      <span className="unit-quadrant-label q2">Lower scale<br/>Higher service share</span>
      <span className="unit-quadrant-label q3">Lower scale<br/>Lower service share</span>
      <span className="unit-quadrant-label q4">Higher scale<br/>Lower service share</span>
      {valid.map((row) => {
        const total = row.g('combined_units');
        const share = row.g('service_share');
        const left = 2 + total / maxX * 94;
        const bottom = 3 + (share - minY) / (maxY - minY || 1) * 92;
        const size = Math.max(15, Math.min(25, 14 + Math.sqrt(row.g('TotalManufacturingUnit') / Math.max(1, ...valid.map((item) => item.g('TotalManufacturingUnit')))) * 11));
        const description = `${row.n}: ${fmt(total)} combined recorded units; ${fmt(share, 1)}% service share; ${fmt(row.g('TotalManufacturingUnit'))} manufacturing; ${fmt(row.g('TotalServiceUnit'))} services.`;
        return <button key={row.n} type="button" className={`unit-quadrant-dot ${selected === row.n ? 'is-selected' : ''}`} style={{ left: `${left}%`, bottom: `${bottom}%`, width: `${size}px`, height: `${size}px` }} title={description} aria-label={description} onClick={() => onPick(row.n)}>{row.n.slice(0, 3).toUpperCase()}</button>;
      })}
    </div>
    <div className="unit-quadrant-x">Combined manufacturing + service unit count · larger to the right</div>
    <div className="unit-quadrant-note">Dashed guides mark the median of the districts currently in view. Dot size represents recorded manufacturing units. This is a descriptive map of count and mix, not a productivity or performance score.</div>
  </div>;
}

function UnitDivisionComparison({ rows }: { rows: Row[] }) {
  const entries = ['Amravati', 'Nagpur'].map((name) => {
    const subset = rows.filter((row) => DIV[row.n] === name).map(enrichUnitRow);
    const manufacturing = sumFinite(subset.map((row) => row.g('TotalManufacturingUnit')));
    const services = sumFinite(subset.map((row) => row.g('TotalServiceUnit')));
    const total = manufacturing + services;
    return { name, districtCount: subset.length, manufacturing, services, total, manufacturingShare: total ? manufacturing / total * 100 : NaN, serviceShare: total ? services / total * 100 : NaN, average: subset.length ? total / subset.length : NaN, vidarbhaShare: total ? total / Math.max(1, sumFinite(rows.map((row) => row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')))) * 100 : NaN, ratio: manufacturing ? services / manufacturing : NaN };
  });
  return <div className="unit-division-grid">{entries.map((entry) => <article className="unit-division-card" key={entry.name}>
    <h3>{entry.name} Division</h3>
    <p>{entry.districtCount} districts included in this comparison</p>
    <div className="unit-division-total">{fmt(entry.total)}</div>
    <div className="unit-division-bar" aria-label="Manufacturing and service composition">
      <i style={{ width: `${entry.total ? entry.manufacturing / totalOf(entry) * 100 : 0}%`, background: '#167c70' }}/>
      <i style={{ width: `${entry.total ? entry.services / totalOf(entry) * 100 : 0}%`, background: '#d69a4b' }}/>
    </div>
    <div className="unit-division-stat"><span>Manufacturing units</span><b>{fmt(entry.manufacturing)} · {fmt(entry.manufacturingShare, 1)}%</b></div>
    <div className="unit-division-stat"><span>Service units</span><b>{fmt(entry.services)} · {fmt(entry.serviceShare, 1)}%</b></div>
    <div className="unit-division-stat"><span>Share of Vidarbha recorded units</span><b>{fmt(entry.vidarbhaShare, 1)}%</b></div>
    <div className="unit-division-stat"><span>Average units per district</span><b>{fmt(entry.average)}</b></div>
    <div className="unit-division-stat"><span>Services per manufacturing unit</span><b>{fmt(entry.ratio, 2)}×</b></div>
  </article>)}</div>;
}

function totalOf(entry: { manufacturing: number; services: number }) {
  return entry.manufacturing + entry.services;
}

function MaharashtraUnitBenchmark({ allRows, json }: { allRows: Row[]; json: any }) {
  const records = (json?.data ?? []) as any[];
  const maharashtra = records.filter((record) => norm(record.StateName) === 'maharashtra');
  const stateManufacturing = sumFinite(maharashtra.map((record) => Number(record.TotalManufacturingUnit)));
  const stateServices = sumFinite(maharashtra.map((record) => Number(record.TotalServiceUnit)));
  const vidarbhaManufacturing = sumFinite(allRows.map((row) => row.g('TotalManufacturingUnit')));
  const vidarbhaServices = sumFinite(allRows.map((row) => row.g('TotalServiceUnit')));
  const comparisons = [
    { label: 'Manufacturing units', value: vidarbhaManufacturing, state: stateManufacturing },
    { label: 'Service units', value: vidarbhaServices, state: stateServices },
    { label: 'Combined recorded units', value: vidarbhaManufacturing + vidarbhaServices, state: stateManufacturing + stateServices },
  ];
  return <div>
    <div className="unit-benchmark">{comparisons.map((item) => <div className="unit-benchmark-row" key={item.label}>
      <span>{item.label}</span>
      <span className="unit-benchmark-track"><i style={{ width: `${item.state ? item.value / item.state * 100 : 0}%` }}/></span>
      <b>{fmt(item.state ? item.value / item.state * 100 : NaN, 1)}%</b>
    </div>)}</div>
    <div className="panel-foot"><span>Vidarbha recorded units</span><span>Percentage of Maharashtra dataset total</span></div>
    <p className="unit-caution">The state comparison uses 36 Maharashtra district records from the same uploaded extract. It is a share of the recorded dataset count, not a measure of market share, output or economic contribution.</p>
  </div>;
}

function UnitGuidedStory({ total, manufacturing, services, serviceShare, highestScale, serviceLeader, manufacturingLeader, divisionRatio }: {
  total: number; manufacturing: number; services: number; serviceShare: number; highestScale: Row; serviceLeader: Row; manufacturingLeader: Row; divisionRatio: number;
}) {
  const [step, setStep] = useState(0);
  const steps = [
    { title: 'Start with the combined recorded count', body: `Across Vidarbha's 11 districts, the source records ${fmt(total)} manufacturing and service units combined: ${fmt(manufacturing)} manufacturing and ${fmt(services)} services. This is a count snapshot, not an output measure.` },
    { title: 'Services are the larger recorded category', body: `Services account for ${fmt(serviceShare, 1)}% of the combined count. That means the service-unit count is about ${fmt(services / Math.max(1, manufacturing), 2)} times the manufacturing count. All 11 districts have more recorded service units than manufacturing units.` },
    { title: 'Scale and mix are different questions', body: `${highestScale.n} has the largest combined count at ${fmt(highestScale.g('TotalManufacturingUnit') + highestScale.g('TotalServiceUnit'))}. ${serviceLeader.n} has the highest service share at ${fmt(serviceLeader.g('TotalServiceUnit') / (serviceLeader.g('TotalManufacturingUnit') + serviceLeader.g('TotalServiceUnit')) * 100, 1)}%. The largest district is not automatically the most service-oriented.` },
    { title: 'Regional averages need context', body: `Nagpur division's average combined count per district is ${fmt(divisionRatio, 1)} times Amravati division's average in this extract. This reflects recorded scale in the dataset, not per-capita density or productivity.` },
    { title: 'Read the manufacturing mix carefully', body: `${manufacturingLeader.n} has the highest manufacturing share, at ${fmt(manufacturingLeader.g('TotalManufacturingUnit') / (manufacturingLeader.g('TotalManufacturingUnit') + manufacturingLeader.g('TotalServiceUnit')) * 100, 1)}%. Even here, service units remain the larger category. The file does not report sector output, employment or turnover.` },
  ];
  const current = steps[step];
  return <section className="unit-guided">
    <span className="eyebrow">GUIDED DATA STORY · {String(step + 1).padStart(2, '0')} / {steps.length}</span>
    <h3>{current.title}</h3>
    <p>{current.body}</p>
    <div className="unit-guided-progress"><i style={{ width: `${(step + 1) / steps.length * 100}%` }}/></div>
    <div className="unit-guided-actions">
      <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>Previous</button>
      <span>Use Next to move through the five findings.</span>
      <button type="button" onClick={() => setStep((value) => (value + 1) % steps.length)}>{step === steps.length - 1 ? 'Restart story' : 'Next finding'}</button>
    </div>
  </section>;
}

function UnitDataExplorer({ rows, allRows, onPick }: { rows: Row[]; allRows: Row[]; onPick: (name: string) => void }) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<UnitSortKey>('total');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const totalVidarbha = sumFinite(allRows.map((row) => row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')));
  const enriched = rows.map(enrichUnitRow);
  const filtered = enriched.filter((row) => row.n.toLowerCase().includes(query.trim().toLowerCase()));
  const readValue = (row: Row, key: UnitSortKey): number | string => {
    switch (key) {
      case 'district': return row.n;
      case 'manufacturing': return row.g('TotalManufacturingUnit');
      case 'services': return row.g('TotalServiceUnit');
      case 'total': return row.g('combined_units');
      case 'manufacturingShare': return row.g('manufacturing_share');
      case 'serviceShare': return row.g('service_share');
      case 'ratio': return row.g('service_to_manufacturing');
      case 'vidarbhaShare': return totalVidarbha ? row.g('combined_units') / totalVidarbha * 100 : NaN;
    }
  };
  const sorted = [...filtered].sort((a, b) => {
    const av = readValue(a, sortBy), bv = readValue(b, sortBy);
    const comparison = typeof av === 'string' && typeof bv === 'string' ? av.localeCompare(bv) : Number(av) - Number(bv);
    return direction === 'asc' ? comparison : -comparison;
  });
  const toggleSort = (key: UnitSortKey) => {
    if (sortBy === key) setDirection((value) => value === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setDirection(key === 'district' ? 'asc' : 'desc'); }
  };
  const downloadCsv = () => {
    const fields = ['District', 'Division', 'Manufacturing units', 'Service units', 'Combined recorded units', 'Manufacturing share (%)', 'Service share (%)', 'Services per manufacturing unit', 'Share of Vidarbha total (%)'];
    const lines = sorted.map((row) => {
      const total = row.g('combined_units');
      const quote = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
      return [row.n, DIV[row.n], row.g('TotalManufacturingUnit'), row.g('TotalServiceUnit'), total, row.g('manufacturing_share').toFixed(2), row.g('service_share').toFixed(2), row.g('service_to_manufacturing').toFixed(3), (totalVidarbha ? total / totalVidarbha * 100 : NaN).toFixed(2)].map(quote).join(',');
    });
    const blob = new Blob(['\uFEFF' + [fields.map((item) => `"${item}"`).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'vidarbha-manufacturing-services-district-data.csv';
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };
  const header = (label: string, key: UnitSortKey) => <th key={key}><button type="button" onClick={() => toggleSort(key)}>{label}{sortBy === key ? (direction === 'asc' ? ' ↑' : ' ↓') : ''}</button></th>;
  return <section className="panel unit-explorer">
    <SectionHeading eyebrow="DATA EXPLORER" title="Search and inspect district records" description="Sort any column, search a district, select a row to update the dashboard, or export the current filtered rows as CSV."/>
    <div className="unit-explorer-tools">
      <input aria-label="Search districts" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search district name…"/>
      <span className="unit-explorer-count">{sorted.length} of {rows.length} districts shown</span>
      <button type="button" onClick={downloadCsv}>Download CSV</button>
    </div>
    <div className="compare-table-wrap"><table className="data-table">
      <thead><tr>{header('District', 'district')}{header('Manufacturing', 'manufacturing')}{header('Services', 'services')}{header('Combined', 'total')}{header('Manufacturing share', 'manufacturingShare')}{header('Service share', 'serviceShare')}{header('Services / manufacturing', 'ratio')}{header('Vidarbha share', 'vidarbhaShare')}</tr></thead>
      <tbody>{sorted.map((row) => <tr key={row.n}>
        <td><button type="button" className="table-district-pick" onClick={() => onPick(row.n)}>{row.n}</button></td>
        <td>{fmt(row.g('TotalManufacturingUnit'))}</td><td>{fmt(row.g('TotalServiceUnit'))}</td><td>{fmt(row.g('combined_units'))}</td>
        <td>{fmt(row.g('manufacturing_share'), 1)}%</td><td>{fmt(row.g('service_share'), 1)}%</td><td>{fmt(row.g('service_to_manufacturing'), 2)}×</td>
        <td>{fmt(totalVidarbha ? row.g('combined_units') / totalVidarbha * 100 : NaN, 1)}%</td>
      </tr>)}</tbody>
    </table></div>
    {!sorted.length && <p className="ration-note">No districts match this search.</p>}
  </section>;
}

function ManufacturingServicesAnalysis({ rows, allRows, sel, pick, json }: Ctx) {
  const [shareMetric, setShareMetric] = useState('service_share');
  const enrichedRows = useMemo(() => rows.map(enrichUnitRow), [rows]);
  const enrichedAll = useMemo(() => allRows.map(enrichUnitRow), [allRows]);
  const manufacturing = sumFinite(enrichedAll.map((row) => row.g('TotalManufacturingUnit')));
  const services = sumFinite(enrichedAll.map((row) => row.g('TotalServiceUnit')));
  const combined = manufacturing + services;
  const serviceShare = combined ? services / combined * 100 : NaN;
  const manufacturingShare = combined ? manufacturing / combined * 100 : NaN;
  const focus = enrichedAll.find((row) => row.n === sel) ?? top(enrichedAll, (row) => row.g('combined_units'));
  const filteredManufacturing = sumFinite(enrichedRows.map((row) => row.g('TotalManufacturingUnit')));
  const filteredServices = sumFinite(enrichedRows.map((row) => row.g('TotalServiceUnit')));
  const filteredTotal = filteredManufacturing + filteredServices;
  const serviceLeader = top(enrichedAll, (row) => row.g('service_share'));
  const manufacturingLeader = top(enrichedAll, (row) => row.g('manufacturing_share'));
  const scaleLeader = top(enrichedAll, (row) => row.g('combined_units'));
  const smallScale = low(enrichedAll, (row) => row.g('combined_units'));
  const serviceDominantCount = enrichedAll.filter((row) => row.g('TotalServiceUnit') > row.g('TotalManufacturingUnit')).length;
  const divisionStats = ['Amravati', 'Nagpur'].map((name) => {
    const subset = enrichedAll.filter((row) => DIV[row.n] === name);
    const total = sumFinite(subset.map((row) => row.g('combined_units')));
    return { name, average: subset.length ? total / subset.length : NaN };
  });
  const divisionRatio = divisionStats.find((item) => item.name === 'Nagpur')!.average / Math.max(1, divisionStats.find((item) => item.name === 'Amravati')!.average);
  const filteredViewLabel = rows.length === 11 ? 'All 11 Vidarbha districts' : `${rows.length} districts in selected division`;
  const ratioRows = enrichedRows;
  const shareValue = (row: Row) => row.g(shareMetric);
  return <>
    <div className="unit-kpi-strip">
      <Kpi label="Combined recorded units · Vidarbha" value={fmt(combined)} detail="All 11 districts · February 2022 extract" tone="ink"/>
      <Kpi label="Manufacturing units" value={fmt(manufacturing)} detail={`${fmt(manufacturingShare, 1)}% of combined count`}/>
      <Kpi label="Service units" value={fmt(services)} detail={`${fmt(serviceShare, 1)}% of combined count`} tone="amber"/>
      <Kpi label="Services per manufacturing unit" value={`${fmt(services / Math.max(1, manufacturing), 2)}×`} detail={`${serviceDominantCount} of 11 districts are service-heavy`}/>
    </div>

    <div className="unit-section-grid">
      <ChartCard eyebrow="A / RECORDED COUNTS" title="Manufacturing versus services" description={`${filteredViewLabel}. Both series use the same scale; select a district to update the map and profile.`}>
        <Legend items={[{ label: 'Manufacturing units', color: '#167c70' }, { label: 'Service units', color: '#d69a4b' }]}/>
        <PairedBars rows={rows} first="TotalManufacturingUnit" second="TotalServiceUnit" firstLabel="Manufacturing" secondLabel="Services" selected={sel} onPick={pick} format={(value) => fmt(value)}/>
        <div className="panel-foot"><span>Selected view total</span><b>{fmt(filteredTotal)} recorded units</b></div>
      </ChartCard>
      <StoryCard eyebrow="VIDARBHA-WIDE READOUT" title="Services are the larger recorded category" note="This is a comparison of unit counts only. It does not say that services generate more output, jobs, revenue or productivity.">
        <p>Across all 11 Vidarbha districts, the dataset records <strong>{fmt(services)}</strong> service units and <strong>{fmt(manufacturing)}</strong> manufacturing units.</p>
        <p>That means services account for <strong>{fmt(serviceShare, 1)}%</strong> of the combined count, or about <strong>{fmt(services / Math.max(1, manufacturing), 2)} times</strong> the manufacturing count.</p>
        <p>{scaleLeader?.n} has the largest combined recorded count. {focus?.n} is currently selected in the district profile.</p>
      </StoryCard>
    </div>

    <div className="unit-section-grid">
      <ChartCard eyebrow="B / 100% COMPOSITION" title="What is the sector mix in each district?" description="Each bar is normalized to 100% to compare the composition—not the absolute size. Hover or focus on a row for both counts and the combined total.">
        <StackedBars rows={rows} segments={[{ key: 'TotalManufacturingUnit', label: 'Manufacturing', color: '#167c70' }, { key: 'TotalServiceUnit', label: 'Services', color: '#d69a4b' }]} selected={sel} onPick={pick} format={(value) => fmt(value)}/>
        <div className="chart-axis-note"><span>Manufacturing share</span><span>Service share</span></div>
      </ChartCard>
      <ChartCard eyebrow="C / SECTOR SPECIALISATION" title="Which districts lean more towards…?" description="Select a derived share to rank district sector composition. These percentages use manufacturing + service units as the denominator.">
        <MetricSwitch value={shareMetric} onChange={setShareMetric} items={[{ key: 'service_share', label: 'Services' }, { key: 'manufacturing_share', label: 'Manufacturing' }, { key: 'service_to_manufacturing', label: 'Services / manufacturing' }]}/>
        <BarList rows={ratioRows} value={shareValue} label={shareMetric === 'service_share' ? 'Service share' : shareMetric === 'manufacturing_share' ? 'Manufacturing share' : 'Services per manufacturing unit'} format={(value) => shareMetric === 'service_to_manufacturing' ? `${fmt(value, 2)}×` : `${fmt(value, 1)}%`} color={shareMetric === 'manufacturing_share' ? '#167c70' : '#d69a4b'} selected={sel} onPick={pick}/>
      </ChartCard>
    </div>

    <div className="unit-section-grid">
      <ChartCard eyebrow="D / SCALE × MIX" title="District sector-structure map" description="The horizontal position shows combined recorded units; vertical position shows service share. Dashed lines mark medians for the current district view.">
        <UnitQuadrant rows={rows} selected={sel} onPick={pick}/>
      </ChartCard>
      <ChartCard eyebrow="E / DIVISION COMPARISON" title="Amravati versus Nagpur" description="Division totals and mix are calculated from the same 11 district records. Average per district is an unweighted mean of district totals.">
        <UnitDivisionComparison rows={allRows}/>
      </ChartCard>
    </div>

    <div className="unit-section-grid">
      <ChartCard eyebrow="F / MAHARASHTRA CONTEXT" title="Vidarbha's contribution to the state dataset" description="The bar shows Vidarbha's recorded count as a percentage of the corresponding Maharashtra total across 36 district records.">
        <MaharashtraUnitBenchmark allRows={allRows} json={json}/>
      </ChartCard>
      <ChartCard eyebrow="G / DISTRICT CONCENTRATION" title="Who contributes most to Vidarbha's recorded units?" description="Individual district share of the 11-district combined count. The percentages are not cumulative.">
        <BarList rows={enrichedAll} value={(row) => combined ? row.g('combined_units') / combined * 100 : NaN} label="Share of Vidarbha units" format={(value) => `${fmt(value, 1)}%`} selected={sel} onPick={pick}/>
      </ChartCard>
    </div>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">H / SIX DATA STORIES</span><h2>What stands out in the district pattern?</h2></div><p>These findings describe the recorded counts and calculated composition only. They should not be read as rankings of economic output or business productivity.</p></div>
      <div className="unit-story-grid">
        <article className="unit-story"><span>01</span><h3>Largest recorded scale</h3><b>{scaleLeader?.n}</b><p>Has the highest combined manufacturing and service count in Vidarbha.</p><b>{fmt(scaleLeader?.g('combined_units') ?? NaN)}</b></article>
        <article className="unit-story"><span>02</span><h3>Most service-oriented mix</h3><b>{serviceLeader?.n}</b><p>Has the highest service share in its combined recorded unit count.</p><b>{fmt(serviceLeader?.g('service_share') ?? NaN, 1)}%</b></article>
        <article className="unit-story"><span>03</span><h3>Highest manufacturing share</h3><b>{manufacturingLeader?.n}</b><p>Leads on manufacturing as a share of the two recorded categories.</p><b>{fmt(manufacturingLeader?.g('manufacturing_share') ?? NaN, 1)}%</b></article>
        <article className="unit-story"><span>04</span><h3>Service-heavy across the region</h3><b>{serviceDominantCount} / 11 districts</b><p>Every Vidarbha district has more recorded service units than manufacturing units.</p></article>
        <article className="unit-story"><span>05</span><h3>Division scale gap</h3><b>{fmt(divisionRatio, 2)}×</b><p>Nagpur division's average combined count per district relative to Amravati division.</p></article>
        <article className="unit-story"><span>06</span><h3>Smallest recorded scale</h3><b>{smallScale?.n}</b><p>Has the lowest combined manufacturing and service count among the 11 districts.</p><b>{fmt(smallScale?.g('combined_units') ?? NaN)}</b></article>
      </div>
    </section>

    <UnitGuidedStory total={combined} manufacturing={manufacturing} services={services} serviceShare={serviceShare} highestScale={scaleLeader!} serviceLeader={serviceLeader!} manufacturingLeader={manufacturingLeader!} divisionRatio={divisionRatio}/>

    <UnitDataExplorer rows={rows} allRows={allRows} onPick={pick}/>

    <details className="source-details">
      <summary>Indicator definitions and how to read this dashboard</summary>
      <div className="source-content unit-glossary">
        <p><b>MSME</b>Micro, Small and Medium Enterprises. The source classifies recorded units into manufacturing and services.</p>
        <p><b>UAM</b>Udyog Aadhaar Memorandum. The uploaded source filename identifies this as a UAM manufacturing-and-service extract.</p>
        <p><b>Manufacturing share</b>Manufacturing units ÷ (manufacturing units + service units) × 100.</p>
        <p><b>Service share</b>Service units ÷ (manufacturing units + service units) × 100.</p>
        <p><b>Services per manufacturing unit</b>Service-unit count divided by manufacturing-unit count. For example, 2.8× means 2.8 recorded service units for each recorded manufacturing unit.</p>
        <p><b>District share of Vidarbha</b>District combined count divided by the combined count across all 11 Vidarbha districts × 100. This is an individual share, not a cumulative share.</p>
      </div>
      <p className="unit-caution">Source extract timestamp: 11 February 2022. This dataset is a historical snapshot. It does not provide annual time series, current active status, turnover, output, exports, employment, wages, productivity or industry sub-sector details. Do not infer these from the unit counts. Maharashtra comparison uses 36 source district rows; division comparisons use 5 Amravati and 6 Nagpur division districts.</p>
    </details>
  </>;
}

export default function Page() {
  const cols: [string, string][] = [['TotalManufacturingUnit', 'Manufacturing units'], ['TotalServiceUnit', 'Service units']];
  return <DashboardLayout id="uam-msme-units" period="UAM manufacturing & service extract · 11 February 2022" file="uam_msme_manufacturing_and_service_unit" color="#167C70" metricDefault="Service share (%)"
    note="The uploaded source contains 709 India-wide district rows, including 36 Maharashtra districts. This view focuses on the 11 Vidarbha districts. The source fields record manufacturing-unit and service-unit counts in a February 2022 extract; they do not measure current active firms, output, jobs, turnover or annual growth."
    ratios={[
      ['Manufacturing share (%)', (row) => row.g('TotalManufacturingUnit') / (row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')) * 100],
      ['Service share (%)', (row) => row.g('TotalServiceUnit') / (row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')) * 100],
      ['Services per manufacturing unit', (row) => row.g('TotalServiceUnit') / row.g('TotalManufacturingUnit')],
      ['Combined manufacturing + service units', (row) => row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')],
      ['Service lead over manufacturing (units)', (row) => row.g('TotalServiceUnit') - row.g('TotalManufacturingUnit')],
      ['Service lead as share of combined units (%)', (row) => (row.g('TotalServiceUnit') - row.g('TotalManufacturingUnit')) / (row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')) * 100],
    ]}
    cols={cols}
    map={['Service share (%)', (row) => row.g('TotalServiceUnit') / (row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')) * 100]}
    head={(rows) => {
      const leader = top(rows, (row) => row.g('TotalServiceUnit') / (row.g('TotalManufacturingUnit') + row.g('TotalServiceUnit')));
      return leader ? `${leader.n} has the highest service-unit share in the current Vidarbha district view. Use the paired counts and mix charts to distinguish scale from sector composition.` : 'Explore the recorded manufacturing and service unit mix across Vidarbha.';
    }}>
    {(context) => <ManufacturingServicesAnalysis {...context}/>}
  </DashboardLayout>;
}
