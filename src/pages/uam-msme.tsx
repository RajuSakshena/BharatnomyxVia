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

/* UAM–MSME analysis extensions */
.uam-intro-note{background:#f0f5f1;border:1px solid #dce8e0;border-left:4px solid #167c70;border-radius:11px;padding:13px 15px;margin:4px 0 18px;color:#40574d;font-size:11px;line-height:1.6}
.uam-intro-note strong{color:#174e43}
.uam-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0 18px}
.uam-kpi{background:#fff;border:1px solid #dfe7e1;border-radius:13px;padding:14px 15px;min-width:0}
.uam-kpi span{display:block;font-size:9px;color:#718078;font-weight:700;letter-spacing:.04em}
.uam-kpi strong{display:block;font:800 27px/1.1 Impact,'Arial Narrow',sans-serif;color:#155f54;margin:5px 0 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.uam-kpi small{display:block;font-size:9px;color:#8a9890;line-height:1.4}
.uam-two-col{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch}
.uam-share-list{display:grid;gap:7px}
.uam-share-row{display:grid;grid-template-columns:83px minmax(50px,1fr) 70px 54px;gap:8px;align-items:center;border:1px solid transparent;background:transparent;border-radius:8px;padding:6px 5px;text-align:left;color:#213d34;width:100%}
.uam-share-row:hover,.uam-share-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.uam-share-row>span:first-child{font-size:10px;font-weight:700;white-space:nowrap}
.uam-share-track{height:10px;border-radius:99px;background:#edf1ee;overflow:hidden}
.uam-share-track i{display:block;height:100%;background:#167c70;border-radius:99px}
.uam-share-row b{font:500 10px 'Geist Mono',monospace;text-align:right;white-space:nowrap;color:#43594e}
.uam-share-row small{font:500 9px 'Geist Mono',monospace;text-align:right;color:#8a9890}
.uam-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
.uam-division-card{border:1px solid #e2eae4;border-radius:12px;padding:15px;background:#fbfcfb}
.uam-division-card h3{font:800 23px/1 Impact,'Arial Narrow',sans-serif;color:#1a443c;margin:0 0 6px}
.uam-division-card>p{font-size:9px;color:#7e8e85;margin:0 0 10px}
.uam-division-big{font:800 27px Impact,'Arial Narrow',sans-serif;color:#167c70}
.uam-division-track{height:9px;background:#e9efeb;border-radius:99px;overflow:hidden;margin:5px 0 10px}
.uam-division-track i{display:block;height:100%;background:#167c70;border-radius:99px}
.uam-division-stat{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #e8eee9;font-size:9px;color:#677a70}
.uam-division-stat b{font:700 10px 'Geist Mono',monospace;color:#29483d;text-align:right}
.uam-state-compare{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center}
.uam-region-card{background:#f7faf7;border:1px solid #e4ebe5;border-radius:12px;padding:14px;min-width:0}
.uam-region-card h3{font:800 20px/1 Impact,'Arial Narrow',sans-serif;margin:0 0 6px;color:#20493f}
.uam-region-card>strong{font:800 27px Impact,'Arial Narrow',sans-serif;color:#167c70}
.uam-region-card p{font-size:9px;color:#7a8981;margin:4px 0 0;line-height:1.5}
.uam-region-vs{font:800 12px 'Geist Mono',monospace;color:#a0aaa4}
.uam-size-legend{display:flex;gap:12px;flex-wrap:wrap;margin:8px 0 14px}
.uam-size-legend span{font-size:9px;color:#66766e;display:flex;align-items:center;gap:5px}
.uam-size-legend i{width:9px;height:9px;border-radius:3px;display:inline-block}
.uam-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:14px 0 18px}
.uam-story-card{background:#fff;border:1px solid #e1e9e3;border-radius:12px;padding:15px;min-width:0}
.uam-story-card>span{font:800 25px/1 Impact,'Arial Narrow',sans-serif;color:#a4bbae}
.uam-story-card h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;color:#1b4038;margin:8px 0}
.uam-story-card strong{display:block;font:800 22px Impact,'Arial Narrow',sans-serif;color:#167c70;margin:8px 0 5px}
.uam-story-card p{font-size:10px;line-height:1.6;color:#687a70;margin:0}
.uam-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}
.uam-guided .eyebrow{color:#a9d2c4}
.uam-guided h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 10px;color:#fff}
.uam-guided p{max-width:850px;font-size:12px;line-height:1.65;color:#d9e7df;margin:0}
.uam-guided-progress{height:4px;background:#46635b;border-radius:99px;overflow:hidden;margin:14px 0}
.uam-guided-progress i{display:block;height:100%;background:#d8b57b}
.uam-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.uam-guided-actions button{background:#f5faf6;color:#183f39;border:1px solid #f5faf6;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}
.uam-guided-actions button:disabled{opacity:.4;cursor:not-allowed}
.uam-guided-actions span{font-size:9px;color:#b9d0c6}
.uam-scatter-wrap{position:relative;padding:6px 8px 28px 35px}
.uam-scatter-area{height:285px;position:relative;border-left:1px solid #ccd8d0;border-bottom:1px solid #ccd8d0;background:linear-gradient(180deg,transparent 49.7%,#edf1ee 50%,transparent 50.3%),linear-gradient(90deg,transparent 49.7%,#edf1ee 50%,transparent 50.3%);overflow:visible}
.uam-scatter-median-x,.uam-scatter-median-y{position:absolute;z-index:1;pointer-events:none}
.uam-scatter-median-x{top:0;bottom:0;border-left:1px dashed #d49a4b}
.uam-scatter-median-y{left:0;right:0;border-top:1px dashed #d49a4b}
.uam-scatter-dot{position:absolute;z-index:2;transform:translate(-50%,50%);border:2px solid #fff;background:#167c70;color:#fff;border-radius:50%;font-size:8px;font-weight:800;display:grid;place-items:center;padding:0;box-shadow:0 2px 7px #173c3528;transition:transform .15s,background .15s}
.uam-scatter-dot:hover,.uam-scatter-dot.is-selected{background:#d19445;transform:translate(-50%,50%) scale(1.25);z-index:4}
.uam-scatter-y{position:absolute;left:-2px;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#708078;white-space:nowrap}
.uam-scatter-x{text-align:center;font-size:9px;color:#708078;margin-top:8px}
.uam-quadrants{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}
.uam-quadrants span{font-size:8px;line-height:1.4;color:#718078;background:#f5f8f5;border:1px solid #e7ede8;border-radius:6px;padding:6px 8px}
.uam-quadrants b{color:#34584b}
.uam-explorer{margin:16px 0 20px}
.uam-explorer-tools{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:8px 0 12px}
.uam-explorer-tools input,.uam-explorer-tools select{border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}
.uam-explorer-tools input{flex:1;min-width:210px}
.uam-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:750}
.uam-explorer-count{font-size:9px;color:#87958d;margin-left:auto}
.uam-table-wrap{overflow-x:auto}
.uam-table{width:100%;border-collapse:collapse;font-size:10px;min-width:850px}
.uam-table th,.uam-table td{padding:9px 10px;border-bottom:1px solid #e8ede9;text-align:right;white-space:nowrap}
.uam-table th{font-size:9px;color:#6b7c73;background:#f7f9f7}
.uam-table th button{border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer}
.uam-table th button:hover{color:#167c70}
.uam-table td:first-child,.uam-table th:first-child{text-align:left;font-weight:700}
.uam-table tbody tr{cursor:pointer}
.uam-table tbody tr:hover,.uam-table tbody tr.selected{background:#f0f6f2}
.uam-method-note{font-size:9px;line-height:1.6;color:#819087;margin-top:10px}
.uam-action-button{border:1px solid #cfdcd4;background:#f5faf6;color:#214b43;border-radius:8px;padding:8px 11px;font-size:10px;font-weight:750}
.uam-action-button.primary{background:#183f39;color:#fff;border-color:#183f39}
.uam-action-button:disabled{opacity:.5;cursor:not-allowed}
.uam-profile-mix{display:grid;gap:8px;margin-top:12px}
.uam-profile-mix-row{display:grid;grid-template-columns:65px 1fr 54px;gap:8px;align-items:center;font-size:9px;color:#6d7d74}
.uam-profile-mix-row i{height:8px;background:#e8efea;border-radius:99px;overflow:hidden}
.uam-profile-mix-row i b{display:block;height:100%;border-radius:99px}
@media(max-width:900px){.uam-two-col{grid-template-columns:1fr}.uam-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.uam-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.uam-division-grid{grid-template-columns:1fr}.uam-state-compare{grid-template-columns:1fr}.uam-region-vs{text-align:center}.uam-story-grid{grid-template-columns:1fr}.uam-kpis{gap:7px}.uam-kpi{padding:11px}.uam-kpi strong{font-size:23px}.uam-share-row{grid-template-columns:65px minmax(35px,1fr) 56px 42px;gap:5px;padding:5px 2px}.uam-share-row>span:first-child{font-size:9px}.uam-share-row b,.uam-share-row small{font-size:8px}.uam-explorer-tools input{min-width:100%;width:100%}.uam-explorer-tools select{width:100%}.uam-explorer-count{margin-left:0}.uam-guided{padding:16px}.uam-guided h3{font-size:26px}.uam-scatter-area{height:230px}}
`;


type Get = (key: string) => number;
interface DistrictRow { n: string; g: Get }
type ChartRow = DistrictRow;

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

type Row = DistrictRow;
type Ctx = { rows: Row[]; allRows: Row[]; sel: string; pick: (name: string) => void; json: any };
type MetricConfig = { label: string; f: (row: Row) => number; key?: string };
const top = <T extends { n: string }>(rows: T[], value: (row: T) => number) => rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a))[0];
const toRow = (record: any, name: string): Row => ({ n: name, g: (key: string) => {
  const value = record?.[key];
  if (value == null || value === '') return NaN;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
} });
const cleanFormat = (value: number, label: string) => {
  if (!Number.isFinite(value)) return 'No data';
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
  const [metricIndex, setMetricIndex] = useState(() => Math.max(0, [...ratios.map(([label]) => label), ...cols.map(([, label]) => label)].findIndex((label) => label === metricDefault)));
  const [mapMetricIndex, setMapMetricIndex] = useState(() => Math.max(0, [...ratios.map(([label]) => label), ...cols.map(([, label]) => label)].findIndex((label) => label === map[0])));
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

  const mapMetric = metrics[Math.min(mapMetricIndex, Math.max(0, metrics.length - 1))]?.f ?? map[1];
  const activeMapMetricLabel = metrics[Math.min(mapMetricIndex, Math.max(0, metrics.length - 1))]?.label ?? map[0];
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
        <label><span>Division</span><select value={division} onChange={(event) => { setDivision(event.target.value); setSelected(''); }}><option>All</option><option>Amravati</option><option>Nagpur</option></select></label>
        <label><span>District</span><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">All districts</option>{rows.map((row) => <option key={row.n}>{row.n}</option>)}</select></label>
        <label className="wide-filter"><span>Show me</span><select value={metricIndex} onChange={(event) => setMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label>
        <label><span>Ranking</span><select value={ranking} onChange={(event) => setRanking(event.target.value)}><option>All districts</option><option>Top 5</option><option>Bottom 5</option></select></label>
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setRanking('All districts'); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); setMapMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === map[0]))); }}>Reset view</button>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded by ${activeMapMetricLabel.toLowerCase()}. This selector is independent of the ranking metric above.`}/>
          <div className="map-control-row"><label htmlFor="uam-map-metric">Map colour metric <select id="uam-map-metric" value={mapMetricIndex} onChange={(event) => setMapMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option value={index} key={`${item.label}-${index}`}>{item.label}</option>)}</select></label><span className="unit-tag">Independent map view</span></div>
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




type UamMetricKey = 'applications' | 'micro' | 'small' | 'medium' | 'smShare' | 'microShare';

function UamStoryCard({ number, title, stat, children }: { number: string; title: string; stat: string; children: ReactNode }) {
  return <article className="uam-story-card"><span>{number}</span><h3>{title}</h3><strong>{stat}</strong><p>{children}</p></article>;
}

function UamQuadrant({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const valid = rows.filter((row) => row.g('TotalNoOfApplication') > 0);
  const xValues = valid.map((row) => row.g('TotalNoOfApplication'));
  const yValues = valid.map((row) => (row.g('TotalNoOf_Small') + row.g('TotalNoOf_Medium')) / row.g('TotalNoOfApplication') * 100);
  const medianX = median(xValues), medianY = median(yValues);
  const minX = Math.min(...xValues), maxX = Math.max(...xValues);
  const minY = Math.min(...yValues), maxY = Math.max(...yValues);
  const maxApp = Math.max(1, ...xValues);
  const xAtMedian = 4 + (medianX - minX) / (maxX - minX || 1) * 91;
  const yAtMedian = 4 + (medianY - minY) / (maxY - minY || 1) * 87;
  return <div className="uam-scatter-wrap">
    <div className="uam-scatter-y">Small + medium share (%)</div>
    <div className="uam-scatter-area">
      <i className="uam-scatter-median-x" style={{ left: `${xAtMedian}%` }}/>
      <i className="uam-scatter-median-y" style={{ bottom: `${yAtMedian}%` }}/>
      {valid.map((row) => {
        const share = (row.g('TotalNoOf_Small') + row.g('TotalNoOf_Medium')) / row.g('TotalNoOfApplication') * 100;
        const left = 4 + (row.g('TotalNoOfApplication') - minX) / (maxX - minX || 1) * 91;
        const bottom = 4 + (share - minY) / (maxY - minY || 1) * 87;
        const radius = Math.max(12, Math.min(23, 9 + Math.sqrt(row.g('TotalNoOfApplication') / maxApp) * 13));
        const tip = `${row.n} · UAM applications: ${fmt(row.g('TotalNoOfApplication'))} · Small + medium share: ${fmt(share, 2)}%`;
        return <button key={row.n} type="button" className={`uam-scatter-dot tip-trigger ${selected === row.n ? 'is-selected' : ''}`} style={{ left: `${left}%`, bottom: `${bottom}%`, width: radius, height: radius }} title={tip} data-tip={tip} aria-label={tip} onClick={() => onPick(row.n)}>{row.n.slice(0, 1)}</button>;
      })}
    </div>
    <div className="uam-scatter-x">Total UAM applications →</div>
    <div className="uam-quadrants"><span><b>Top right:</b> Higher volume + higher Small/Medium share</span><span><b>Top left:</b> Lower volume + higher Small/Medium share</span><span><b>Bottom right:</b> Higher volume + micro-heavy mix</span><span><b>Bottom left:</b> Lower volume + micro-heavy mix</span></div>
    <div className="chart-axis-note"><span>Dashed guides = Vidarbha district medians</span><span>Bubble size = application volume</span></div>
  </div>;
}

function UamMSMEInsights({ rows, allRows, sel, pick, json }: { rows: Row[]; allRows: Row[]; sel: string; pick: (name: string) => void; json: any }) {
  const [sizeMetric, setSizeMetric] = useState<UamMetricKey>('applications');
  const [guidedStep, setGuidedStep] = useState(0);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [explorerFilter, setExplorerFilter] = useState('All districts');
  const [explorerSort, setExplorerSort] = useState<UamMetricKey>('applications');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const records = (json?.data ?? []) as any[];
  const maharashtraRows = records.filter((record) => norm(record?.StateName) === 'maharashtra');
  const apps = (row: Row) => row.g('TotalNoOfApplication');
  const micro = (row: Row) => row.g('TotalNoOf_Micro');
  const small = (row: Row) => row.g('TotalNoOf_Small');
  const medium = (row: Row) => row.g('TotalNoOf_Medium');
  const microShare = (row: Row) => apps(row) > 0 ? micro(row) / apps(row) * 100 : NaN;
  const smallShare = (row: Row) => apps(row) > 0 ? small(row) / apps(row) * 100 : NaN;
  const mediumShare = (row: Row) => apps(row) > 0 ? medium(row) / apps(row) * 100 : NaN;
  const smShare = (row: Row) => apps(row) > 0 ? (small(row) + medium(row)) / apps(row) * 100 : NaN;
  const total = (source: Row[], value: (row: Row) => number) => sum(source.map(value));
  const allApps = total(allRows, apps);
  const allMicro = total(allRows, micro);
  const allSmall = total(allRows, small);
  const allMedium = total(allRows, medium);
  const mahApps = sum(maharashtraRows.map((record) => Number(record?.TotalNoOfApplication ?? 0)));
  const mahMicro = sum(maharashtraRows.map((record) => Number(record?.TotalNoOf_Micro ?? 0)));
  const mahSmall = sum(maharashtraRows.map((record) => Number(record?.TotalNoOf_Small ?? 0)));
  const mahMedium = sum(maharashtraRows.map((record) => Number(record?.TotalNoOf_Medium ?? 0)));
  const focus = rows.find((row) => row.n === sel) ?? top(rows, apps);
  const leader = top(rows, apps);
  const microShareLeader = top(rows, microShare);
  const smShareLeader = top(rows, smShare);
  const smMedian = median(rows.map(smShare));

  const divisionStats = ['Amravati', 'Nagpur'].map((division) => {
    const subset = allRows.filter((row) => DIV[row.n] === division);
    const totalApps = total(subset, apps);
    const totalMicro = total(subset, micro);
    const totalSmall = total(subset, small);
    const totalMedium = total(subset, medium);
    return {
      name: division, count: subset.length, apps: totalApps, micro: totalMicro, small: totalSmall, medium: totalMedium,
      shareOfVidarbha: allApps ? totalApps / allApps * 100 : NaN,
      averagePerDistrict: subset.length ? totalApps / subset.length : NaN,
      microShare: totalApps ? totalMicro / totalApps * 100 : NaN,
      smallShare: totalApps ? totalSmall / totalApps * 100 : NaN,
      mediumShare: totalApps ? totalMedium / totalApps * 100 : NaN,
      smShare: totalApps ? (totalSmall + totalMedium) / totalApps * 100 : NaN,
    };
  });
  const topThree = [...allRows].sort((a, b) => apps(b) - apps(a)).slice(0, 3);
  const topThreeShare = allApps ? total(topThree, apps) / allApps * 100 : NaN;
  const shareOfMaharashtra = mahApps ? allApps / mahApps * 100 : NaN;
  const categoryMismatch = Math.abs((allMicro + allSmall + allMedium) - allApps);

  const metricRows = rows.map((row) => ({
    row,
    value: sizeMetric === 'applications' ? apps(row) : sizeMetric === 'micro' ? micro(row) : sizeMetric === 'small' ? small(row) : sizeMetric === 'medium' ? medium(row) : sizeMetric === 'smShare' ? smShare(row) : microShare(row),
  })).sort((a, b) => b.value - a.value);
  const metricMax = Math.max(1, ...metricRows.map((item) => item.value));
  const sizeMetricLabel: Record<UamMetricKey, string> = { applications: 'Total UAM applications', micro: 'Micro applications', small: 'Small applications', medium: 'Medium applications', smShare: 'Small + Medium share', microShare: 'Micro share' };
  const sizeMetricFormat = (value: number) => sizeMetric === 'smShare' || sizeMetric === 'microShare' ? `${fmt(value, 1)}%` : fmt(value);

  const storySteps = [
    { title: 'Start with the scale of the recorded base', body: `The 11 Vidarbha districts have ${fmt(allApps)} recorded UAM applications in this file. Nagpur alone accounts for ${fmt(leader ? apps(leader) / allApps * 100 : NaN, 1)}% of those applications. This is a count of historical UAM records, not a current active-enterprise count.` },
    { title: 'Understand the size composition', body: `Across Vidarbha, ${fmt(allMicro / allApps * 100, 1)}% of applications are in the Micro category, ${fmt(allSmall / allApps * 100, 1)}% Small and ${fmt(allMedium / allApps * 100, 1)}% Medium. Percentages use total UAM applications as the denominator.` },
    { title: 'Compare districts without confusing volume and mix', body: `${leader?.n ?? 'Nagpur'} has the highest volume, but ${microShareLeader?.n ?? 'Gondia'} has the highest Micro share. A district with more applications is not automatically more diversified by enterprise size.` },
    { title: 'Look at the two divisions', body: `Nagpur division has ${fmt(divisionStats[1].apps)} applications (${fmt(divisionStats[1].shareOfVidarbha, 1)}% of Vidarbha); Amravati division has ${fmt(divisionStats[0].apps)} (${fmt(divisionStats[0].shareOfVidarbha, 1)}%). This reflects recorded application concentration, not population-adjusted business density.` },
    { title: 'Put Vidarbha beside Maharashtra', body: `The same file contains ${maharashtraRows.length} Maharashtra district records totalling ${fmt(mahApps)} applications. Vidarbha's 11 districts account for ${fmt(shareOfMaharashtra, 1)}% of that recorded Maharashtra total.` },
    { title: 'Keep the source limits visible', body: 'All Maharashtra rows carry the same CreatedDate field value of 11 February 2022. The source contains no time series, employment, turnover, output, active-status or population denominator. Do not infer annual growth or current operating MSMEs from it.' },
  ];

  const valueByMetric: Record<UamMetricKey, (row: Row) => number> = {
    applications: apps, micro, small, medium, smShare, microShare,
  };
  const filteredExplorer = rows.filter((row) => {
    const query = explorerSearch.trim().toLowerCase();
    if (query && !row.n.toLowerCase().includes(query)) return false;
    if (explorerFilter === 'Higher Small + Medium share' && !(smShare(row) >= smMedian)) return false;
    if (explorerFilter === 'Lower Small + Medium share' && !(smShare(row) < smMedian)) return false;
    if (explorerFilter === 'Higher Micro share' && !(microShare(row) >= median(rows.map(microShare)))) return false;
    if (explorerFilter === 'Lower Micro share' && !(microShare(row) < median(rows.map(microShare)))) return false;
    return true;
  });
  const explorerRows = [...filteredExplorer].sort((a, b) => (sortDirection === 'desc' ? -1 : 1) * (valueByMetric[explorerSort](a) - valueByMetric[explorerSort](b)));
  const changeSort = (key: UamMetricKey) => {
    if (explorerSort === key) setSortDirection((value) => value === 'desc' ? 'asc' : 'desc');
    else { setExplorerSort(key); setSortDirection('desc'); }
  };
  const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const downloadCsv = () => {
    const header = ['District', 'Division', 'Total UAM applications', 'Share of Vidarbha (%)', 'Micro applications', 'Micro share (%)', 'Small applications', 'Small share (%)', 'Medium applications', 'Medium share (%)', 'Small + Medium share (%)'];
    const body = allRows.map((row) => [row.n, DIV[row.n], apps(row), allApps ? apps(row) / allApps * 100 : '', micro(row), microShare(row), small(row), smallShare(row), medium(row), mediumShare(row), smShare(row)]);
    const csv = [header, ...body].map((line) => line.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'vidarbha-uam-msme-district-analysis.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return <>
    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">A / VIDARBHA AT A GLANCE</span><h2>What does the recorded base look like?</h2></div><p>These totals combine the 11 districts, regardless of the division filter selected above. The numbers represent UAM application records in the supplied source.</p></div>
      <div className="uam-intro-note"><strong>How to read this dataset:</strong> UAM means <b>Udyog Aadhaar Memorandum</b>; MSME means <b>Micro, Small and Medium Enterprises</b>. The source contains a date-stamped administrative extract, not a current live register. Micro, Small and Medium are the source's enterprise-size categories; the file does not provide employment, turnover, production or active-status information. The CreatedDate field in the Maharashtra records is 11 February 2022.</div>
      <div className="uam-kpis">
        <div className="uam-kpi"><span>Vidarbha UAM applications</span><strong>{fmt(allApps)}</strong><small>11 districts · source counts combined</small></div>
        <div className="uam-kpi"><span>Micro share</span><strong>{fmt(allMicro / allApps * 100, 1)}%</strong><small>{fmt(allMicro)} recorded Micro applications</small></div>
        <div className="uam-kpi"><span>Small + Medium share</span><strong>{fmt((allSmall + allMedium) / allApps * 100, 1)}%</strong><small>{fmt(allSmall + allMedium)} combined applications</small></div>
        <div className="uam-kpi"><span>Vidarbha share of Maharashtra</span><strong>{fmt(shareOfMaharashtra, 1)}%</strong><small>{fmt(allApps)} of {fmt(mahApps)} applications in 36 Maharashtra records</small></div>
      </div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">B / DISTRICT CONTRIBUTION</span><h2>Which districts contribute more?</h2></div><p>All 11 districts are shown. Bars show each district's application count; the percentage at the right is that district's individual share of Vidarbha, not a cumulative percentage.</p></div>
      <div className="uam-two-col">
        <ChartCard eyebrow="DISTRICT RANKING" title="Where were more applications recorded?" description="Ranked from highest to lowest. Select a district to sync the map, profile and comparison table.">
          <BarList rows={allRows} value={apps} label="UAM applications" format={(v) => fmt(v)} selected={sel} onPick={pick}/>
        </ChartCard>
        <ChartCard eyebrow="INDIVIDUAL REGIONAL SHARE" title="Each district's share of Vidarbha" description="Each percentage is calculated separately: district applications ÷ all 11 Vidarbha applications × 100.">
          <div className="uam-share-list">{[...allRows].sort((a, b) => apps(b) - apps(a)).map((row) => {
            const share = allApps ? apps(row) / allApps * 100 : NaN;
            const tip = `${row.n}: ${fmt(apps(row))} applications · ${fmt(share, 2)}% of Vidarbha total`;
            return <button key={row.n} type="button" className={`uam-share-row tip-trigger ${sel === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} onClick={() => pick(row.n)}><span>{row.n}</span><span className="uam-share-track"><i style={{ width: `${share}%` }}/></span><b>{fmt(share, 1)}%</b><small>{fmt(apps(row))}</small></button>;
          })}</div>
        </ChartCard>
      </div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">C / ENTERPRISE SIZE MIX</span><h2>What kind of registrations make up the total?</h2></div><p>Switch between absolute application counts and category shares. Count and composition answer different questions, so both are shown.</p></div>
      <ChartCard eyebrow="MICRO · SMALL · MEDIUM" title="Explore the enterprise-size mix" description="Select a metric to rank districts. Micro, Small and Medium counts reconcile to the Total UAM applications column in this source.">
        <div className="metric-switch" role="group" aria-label="Choose an MSME size metric">{([{key:'applications',label:'Total applications'},{key:'micro',label:'Micro count'},{key:'small',label:'Small count'},{key:'medium',label:'Medium count'},{key:'microShare',label:'Micro share'},{key:'smShare',label:'Small + Medium share'}] as {key:UamMetricKey;label:string}[]).map((item) => <button key={item.key} type="button" aria-pressed={sizeMetric === item.key} onClick={() => setSizeMetric(item.key)}>{item.label}</button>)}</div>
        <div className="uam-share-list">{metricRows.map(({row, value}, index) => <button key={row.n} type="button" className={`uam-share-row tip-trigger ${sel === row.n ? 'is-selected' : ''}`} onClick={() => pick(row.n)} aria-pressed={sel === row.n} title={`${row.n} · ${sizeMetricLabel[sizeMetric]}: ${sizeMetricFormat(value)} · Rank ${index+1}`} data-tip={`${row.n} · ${sizeMetricLabel[sizeMetric]}: ${sizeMetricFormat(value)} · Rank ${index+1}`}><span>{row.n}</span><span className="uam-share-track"><i style={{ width: `${Math.max(0, value / metricMax * 100)}%`, background: sizeMetric === 'small' ? '#d69a4b' : sizeMetric === 'medium' ? '#72878c' : '#167c70' }}/></span><b>{sizeMetricFormat(value)}</b><small>#{index+1}</small></button>)}</div>
        <div className="uam-size-legend"><span><i style={{background:'#167c70'}}/>Micro</span><span><i style={{background:'#d69a4b'}}/>Small</span><span><i style={{background:'#72878c'}}/>Medium</span></div>
      </ChartCard>
      <div className="uam-two-col" style={{ marginTop: 14 }}>
        <ChartCard eyebrow="100% COMPOSITION" title="Vidarbha's combined size profile" description="Share of all recorded Vidarbha applications by source category.">
          <div className="uam-size-legend"><span><i style={{background:'#167c70'}}/>Micro · {fmt(allMicro/allApps*100,1)}%</span><span><i style={{background:'#d69a4b'}}/>Small · {fmt(allSmall/allApps*100,1)}%</span><span><i style={{background:'#72878c'}}/>Medium · {fmt(allMedium/allApps*100,1)}%</span></div>
          <div className="stacked-track" style={{height:24,display:'flex'}}><i style={{width:`${allMicro/allApps*100}%`,background:'#167c70'}}/><i style={{width:`${allSmall/allApps*100}%`,background:'#d69a4b'}}/><i style={{width:`${allMedium/allApps*100}%`,background:'#72878c'}}/></div>
          <div className="profile-metrics" style={{marginTop:15}}><div><span>Micro applications</span><b>{fmt(allMicro)}</b></div><div><span>Small applications</span><b>{fmt(allSmall)}</b></div><div><span>Medium applications</span><b>{fmt(allMedium)}</b></div><div><span>Category total check</span><b>{categoryMismatch === 0 ? 'Matches exactly' : `${fmt(categoryMismatch)} difference`}</b></div></div>
        </ChartCard>
        <StoryCard eyebrow="WHY MIX MATTERS" title="High volume does not automatically mean a broader size mix" note="A district can have many applications but still be dominated by Micro category records. Always read counts and percentages together.">
          <p>Vidarbha's overall dataset is <strong>{fmt(allMicro/allApps*100,1)}% Micro</strong>, while Small and Medium together account for <strong>{fmt((allSmall+allMedium)/allApps*100,1)}%</strong>.</p>
          <p>{microShareLeader?.n ?? 'Gondia'} has the highest Micro share at <strong>{fmt(microShareLeader ? microShare(microShareLeader) : NaN,1)}%</strong>. {smShareLeader?.n ?? 'Nagpur'} has the highest Small + Medium share at <strong>{fmt(smShareLeader ? smShare(smShareLeader) : NaN,1)}%</strong>.</p>
          <p>These are compositional comparisons from one source extract; they do not measure productivity or enterprise performance.</p>
        </StoryCard>
      </div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">D / BUSINESS STRUCTURE QUADRANT</span><h2>Does a bigger application base also have a different size mix?</h2></div><p>The horizontal axis shows application volume; the vertical axis shows the Small + Medium share. Median guides divide districts into four descriptive groups.</p></div>
      <div className="uam-two-col">
        <ChartCard eyebrow="DISTRICT POSITIONING" title="Scale vs. enterprise-size composition" description="Each dot represents one district. Larger bubbles indicate more UAM applications. Click a district to select it.">
          <UamQuadrant rows={allRows} selected={sel} onPick={pick}/>
        </ChartCard>
        <StoryCard eyebrow="HOW TO INTERPRET" title="Two separate dimensions, not a performance score" note="The quadrant is a descriptive grouping only. It does not rank district productivity, profitability, employment or industrial competitiveness.">
          <p><strong>Horizontal:</strong> total number of recorded UAM applications. Farther right means a larger recorded base.</p>
          <p><strong>Vertical:</strong> Small + Medium applications as a share of district applications. Higher means a relatively larger non-Micro share.</p>
          <p>The dashed guides use the median of the 11 district values. A district can be high-volume and still have a Micro-heavy structure.</p>
        </StoryCard>
      </div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">E / DIVISION LENS</span><h2>How do Amravati and Nagpur compare?</h2></div><p>Division totals include all 11 districts even when a division filter is active. Shares use Vidarbha's total application count as the denominator.</p></div>
      <ChartCard eyebrow="FIVE VS SIX DISTRICTS" title="Two division profiles" description="The per-district average is an unweighted mean of district application counts. Category shares are weighted using each division's total applications.">
        <div className="uam-division-grid">{divisionStats.map((item) => <article className="uam-division-card" key={item.name}>
          <h3>{item.name} Division</h3><p>{item.count} Vidarbha districts · {fmt(item.shareOfVidarbha,1)}% of all Vidarbha applications</p>
          <strong className="uam-division-big">{fmt(item.apps)}</strong>
          <div className="uam-division-track"><i style={{width:`${item.shareOfVidarbha}%`}}/></div>
          <div className="uam-division-stat"><span>Average applications per district</span><b>{fmt(item.averagePerDistrict)}</b></div>
          <div className="uam-division-stat"><span>Micro share</span><b>{fmt(item.microShare,1)}%</b></div>
          <div className="uam-division-stat"><span>Small share</span><b>{fmt(item.smallShare,1)}%</b></div>
          <div className="uam-division-stat"><span>Medium share</span><b>{fmt(item.mediumShare,2)}%</b></div>
          <div className="uam-division-stat"><span>Small + Medium combined</span><b>{fmt(item.smShare,1)}%</b></div>
        </article>)}</div>
      </ChartCard>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">F / STATEWIDE CONTEXT</span><h2>Vidarbha within Maharashtra</h2></div><p>Same dataset, same date field and same application measures. The comparison uses all 36 rows labelled Maharashtra, not a separate or newer source.</p></div>
      <ChartCard eyebrow="REGIONAL BENCHMARK" title="How large is Vidarbha's share of Maharashtra's UAM records?" description="Compare the 11 Vidarbha district total with the sum of 36 Maharashtra district records in the uploaded file.">
        <div className="uam-state-compare">
          <article className="uam-region-card"><h3>Vidarbha</h3><strong>{fmt(allApps)}</strong><p>11 districts · {fmt(shareOfMaharashtra,1)}% of Maharashtra total</p><div className="uam-division-track"><i style={{width:`${shareOfMaharashtra}%`}}/></div><p>Micro {fmt(allMicro/allApps*100,1)}% · Small {fmt(allSmall/allApps*100,1)}% · Medium {fmt(allMedium/allApps*100,2)}%</p></article>
          <span className="uam-region-vs">VS</span>
          <article className="uam-region-card"><h3>Maharashtra</h3><strong>{fmt(mahApps)}</strong><p>{maharashtraRows.length} district records · state total in the same file</p><div className="uam-division-track"><i style={{width:'100%'}}/></div><p>Micro {fmt(mahMicro/mahApps*100,1)}% · Small {fmt(mahSmall/mahApps*100,1)}% · Medium {fmt(mahMedium/mahApps*100,2)}%</p></article>
        </div>
        <div className="chart-axis-note"><span>Vidarbha is a subset of the Maharashtra total</span><span>Not an additional region to be added to Maharashtra</span></div>
      </ChartCard>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">G / SIX TAKEAWAYS</span><h2>What stands out in this snapshot?</h2></div><p>These are descriptive findings from the source counts. They do not imply causation, quality, productivity or current enterprise activity.</p></div>
      <div className="uam-story-grid">
        <UamStoryCard number="01" title="Nagpur's scale" stat={`${fmt(allApps ? apps(leader)/allApps*100 : NaN,1)}%`}>{`${leader?.n ?? 'Nagpur'} records ${fmt(leader ? apps(leader) : NaN)} applications, the largest district base among Vidarbha's 11 districts.`}</UamStoryCard>
        <UamStoryCard number="02" title="Micro-led structure" stat={`${fmt(allMicro/allApps*100,1)}%`}>{`Micro applications account for ${fmt(allMicro)} of the ${fmt(allApps)} applications across Vidarbha.`}</UamStoryCard>
        <UamStoryCard number="03" title="Small + Medium mix" stat={`${fmt((allSmall+allMedium)/allApps*100,1)}%`}>{`Small and Medium together account for ${fmt(allSmall+allMedium)} applications. ${smShareLeader?.n ?? 'Nagpur'} has the highest district share (${fmt(smShareLeader ? smShare(smShareLeader) : NaN,1)}%).`}</UamStoryCard>
        <UamStoryCard number="04" title="Division concentration" stat={`${fmt(divisionStats[1].shareOfVidarbha,1)}%`}>{`Nagpur division accounts for ${fmt(divisionStats[1].apps)} applications across six districts; Amravati division accounts for ${fmt(divisionStats[0].apps)} across five.`}</UamStoryCard>
        <UamStoryCard number="05" title="Top three districts" stat={`${fmt(topThreeShare,1)}%`}>{`${topThree.map((row) => row.n).join(', ')} together represent ${fmt(topThreeShare,1)}% of Vidarbha applications. Each district's own share is shown separately above.`}</UamStoryCard>
        <UamStoryCard number="06" title="Maharashtra contribution" stat={`${fmt(shareOfMaharashtra,1)}%`}>{`Vidarbha's 11 districts contribute ${fmt(allApps)} of the ${fmt(mahApps)} applications recorded across 36 Maharashtra district rows in this extract.`}</UamStoryCard>
      </div>
    </section>

    <section className="uam-guided" aria-live="polite">
      <span className="eyebrow">GUIDED DATA STORY · {guidedStep + 1} OF {storySteps.length}</span>
      <h3>{storySteps[guidedStep].title}</h3>
      <p>{storySteps[guidedStep].body}</p>
      <div className="uam-guided-progress"><i style={{width:`${(guidedStep+1)/storySteps.length*100}%`}}/></div>
      <div className="uam-guided-actions"><button type="button" disabled={guidedStep===0} onClick={() => setGuidedStep((step) => Math.max(0,step-1))}>Previous</button><span>Follow the six steps to read the dataset in context.</span><button type="button" disabled={guidedStep===storySteps.length-1} onClick={() => setGuidedStep((step) => Math.min(storySteps.length-1,step+1))}>Next insight</button></div>
    </section>

    <section className="panel uam-explorer">
      <SectionHeading eyebrow="H / DISTRICT DATA EXPLORER" title="Search, compare and download" description="Search district names, filter by size composition and sort the values. CSV includes raw counts and clearly labelled derived shares." right={<button type="button" className="uam-action-button primary" onClick={downloadCsv}>Download CSV</button>}/>
      <div className="uam-explorer-tools">
        <input type="search" value={explorerSearch} onChange={(event) => setExplorerSearch(event.target.value)} placeholder="Search a district…" aria-label="Search districts"/>
        <select value={explorerFilter} onChange={(event) => setExplorerFilter(event.target.value)} aria-label="Filter districts by size mix"><option>All districts</option><option>Higher Small + Medium share</option><option>Lower Small + Medium share</option><option>Higher Micro share</option><option>Lower Micro share</option></select>
        <span className="uam-explorer-count">Showing {explorerRows.length} of {rows.length} districts in current division filter</span>
      </div>
      <div className="uam-table-wrap"><table className="uam-table"><thead><tr>
        <th>District</th><th><button type="button" onClick={() => changeSort('applications')}>Applications{explorerSort==='applications' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th><th><button type="button" onClick={() => changeSort('micro')}>Micro{explorerSort==='micro' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th><th><button type="button" onClick={() => changeSort('microShare')}>Micro share{explorerSort==='microShare' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th><th><button type="button" onClick={() => changeSort('small')}>Small{explorerSort==='small' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th><th><button type="button" onClick={() => changeSort('medium')}>Medium{explorerSort==='medium' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th><th><button type="button" onClick={() => changeSort('smShare')}>Small + Medium share{explorerSort==='smShare' ? (sortDirection==='desc'?' ↓':' ↑') : ''}</button></th></tr></thead><tbody>{explorerRows.map((row) => <tr key={row.n} className={sel===row.n?'selected':''} onClick={() => pick(row.n)}><td>{row.n}</td><td>{fmt(apps(row))}</td><td>{fmt(micro(row))}</td><td>{fmt(microShare(row),1)}%</td><td>{fmt(small(row))}</td><td>{fmt(medium(row))}</td><td>{fmt(smShare(row),1)}%</td></tr>)}</tbody></table></div>
      <p className="uam-method-note">The CSV exports all 11 Vidarbha districts, independent of the active division filter. Shares of Vidarbha use 321,076 total applications as the denominator. District averages are not population-adjusted. The source's CreatedDate field is a common record timestamp, not a year-by-year time series.</p>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">I / SELECTED DISTRICT PROFILE</span><h2>{focus?.n ?? 'Select a district'}: a closer look</h2></div><p>Choose a district using the map or a ranking above. The figures below separate raw application counts from derived category shares.</p></div>
      {focus && <ChartCard eyebrow={`${DIV[focus.n]} DIVISION`} title={`${focus.n} application mix`} description={`Recorded total: ${fmt(apps(focus))} applications. District contribution: ${fmt(allApps ? apps(focus)/allApps*100 : NaN,2)}% of Vidarbha total.`}>
        <div className="uam-kpis"><div className="uam-kpi"><span>Total applications</span><strong>{fmt(apps(focus))}</strong><small>Rank {([...allRows].sort((a,b)=>apps(b)-apps(a)).findIndex((row)=>row.n===focus.n)+1)} of 11 in Vidarbha</small></div><div className="uam-kpi"><span>Micro</span><strong>{fmt(microShare(focus),1)}%</strong><small>{fmt(micro(focus))} applications</small></div><div className="uam-kpi"><span>Small</span><strong>{fmt(smallShare(focus),1)}%</strong><small>{fmt(small(focus))} applications</small></div><div className="uam-kpi"><span>Medium</span><strong>{fmt(mediumShare(focus),2)}%</strong><small>{fmt(medium(focus))} applications</small></div></div>
        <div className="profile-metrics"><div><span>Individual share of Vidarbha</span><b>{fmt(allApps ? apps(focus)/allApps*100 : NaN,2)}%</b></div><div><span>Small + Medium combined share</span><b>{fmt(smShare(focus),2)}%</b></div><div><span>Micro applications</span><b>{fmt(micro(focus))}</b></div><div><span>Rank by application volume</span><b>{[...allRows].sort((a,b)=>apps(b)-apps(a)).findIndex((row)=>row.n===focus.n)+1} / 11</b></div></div>
      </ChartCard>}
    </section>
  </>;
}


export default function Page() {
  const cols: [string, string][] = [
    ['TotalNoOfApplication', 'Total UAM applications'],
    ['TotalNoOf_Micro', 'Micro applications'],
    ['TotalNoOf_Small', 'Small applications'],
    ['TotalNoOf_Medium', 'Medium applications'],
  ];
  return <DashboardLayout id="uam-msme" period="Source CreatedDate · 11 February 2022" file="uam_msme" color="#167C70" metricDefault="Total UAM applications"
    note="The uploaded file contains 709 India-wide district records. This dashboard filters StateName to Maharashtra (36 district records) and selects the 11 Vidarbha districts. The source CreatedDate field is 11 February 2022 for the Maharashtra records. This is a historical Udyog Aadhaar Memorandum (UAM) extract, not a current live Udyam count or a time series. Applications do not establish current active status, employment, turnover, output or business density."
    ratios={[
      ['Small and medium share (%)', (r) => r.g('TotalNoOfApplication') > 0 ? (r.g('TotalNoOf_Small') + r.g('TotalNoOf_Medium')) / r.g('TotalNoOfApplication') * 100 : NaN],
      ['Micro share (%)', (r) => r.g('TotalNoOfApplication') > 0 ? r.g('TotalNoOf_Micro') / r.g('TotalNoOfApplication') * 100 : NaN],
    ]}
    cols={cols} map={['Total UAM applications', (r) => r.g('TotalNoOfApplication')]}
    head={(rows) => {
      const leader = top(rows, (r) => r.g('TotalNoOfApplication'));
      const total = sum(rows.map((r) => r.g('TotalNoOfApplication')));
      return leader ? `${fmt(total)} UAM applications are recorded across the ${rows.length} Vidarbha districts in the current filter. ${leader.n} has the largest recorded application count.` : 'Explore the historical district-wise UAM application and enterprise-size profile across Vidarbha.';
    }}>
    {({ rows, allRows, sel, pick, json }) => <UamMSMEInsights rows={rows} allRows={allRows} sel={sel} pick={pick} json={json}/>}
  </DashboardLayout>;
}
