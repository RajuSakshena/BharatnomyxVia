// SELF-CONTAINED PAGE: page layout, filter state, map/profile, chart components, tooltip logic and story copy live here.
// Source data remains in public/data so the original datasets stay auditable and easy to replace.
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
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

/* ASUSE 2025 page additions */
.action-button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:9px;padding:9px 12px;font-size:10px;font-weight:750;display:inline-flex;align-items:center;gap:7px;transition:background .18s,border .18s,transform .18s}.action-button:hover{background:#e9f3ed;border-color:#9fbeae;transform:translateY(-1px)}.action-button.primary{background:#183f39;color:#fff;border-color:#183f39}.action-button.primary:hover{background:#24584f}.action-button:disabled{opacity:.45;cursor:not-allowed;transform:none}
.filter-bar .district-search-wrap{position:relative;min-width:175px;flex:1}.district-search-wrap input{width:100%;min-width:155px;background:#fbfcfa;border:1px solid #dfe6e1;border-radius:8px;color:var(--ink);font-size:11px;padding:9px 10px}.district-suggestions{position:absolute;z-index:70;top:calc(100% + 5px);left:0;right:0;max-height:220px;overflow:auto;background:#fff;border:1px solid #dce5df;border-radius:9px;padding:5px;box-shadow:0 12px 30px #183b3022}.district-suggestions button{display:block;width:100%;border:0;text-align:left;background:transparent;padding:8px;border-radius:6px;font-size:10px;color:#29483e}.district-suggestions button:hover{background:#edf5f0}
.kpi strong .count-up{font:inherit;letter-spacing:inherit}.kpi .kpi-name{font-size:22px;line-height:1.1;font-weight:800;color:#173e39}.kpi .kpi-delta-positive{color:#167c70}.kpi .kpi-delta-negative{color:#a36d2d}
.map-control-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:-3px 0 5px}.map-control-row label{display:flex;align-items:center;gap:7px;font-size:9px;color:#6b7e74}.map-control-row select{max-width:220px;border:1px solid #dce5df;background:#fbfcfa;border-radius:7px;padding:7px 9px;color:#29473e;font-size:10px}.map-label rect{fill:#fff;fill-opacity:.91;stroke:#8ea79a;stroke-width:.7}.map-label text{font:700 7px Geist,Inter,sans-serif;fill:#243e35;text-anchor:middle;stroke:none;paint-order:normal}.map-label.selected rect{fill:#183f39;stroke:#183f39}.map-label.selected text{fill:#fff}
.lollipop-list{display:grid;gap:5px}.lollipop-row{display:grid;grid-template-columns:20px 82px minmax(80px,1fr) 92px;gap:8px;align-items:center;width:100%;padding:6px 5px;background:transparent;border:1px solid transparent;border-radius:7px;text-align:left;color:var(--ink)}.lollipop-row:hover,.lollipop-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.lollipop-track{height:17px;position:relative;background:linear-gradient(to right,transparent 0,transparent 24.8%,#edf1ee 25%,transparent 25.2%,transparent 49.8%,#edf1ee 50%,transparent 50.2%,transparent 74.8%,#edf1ee 75%,transparent 75.2%)}.lollipop-track:before{content:"";position:absolute;left:0;top:8px;height:1px;width:100%;background:#dfe8e2}.lollipop-track>i{position:absolute;left:0;top:7px;height:3px;background:#9bbdaf;border-radius:9px}.lollipop-track>i:after{content:"";position:absolute;right:-5px;top:-3px;width:9px;height:9px;border-radius:50%;background:#167c70;border:2px solid #fff;box-shadow:0 0 0 1px #167c70}.lollipop-track .median-marker{position:absolute;z-index:2;top:0;height:17px;border-left:1px dashed #d49b50}.lollipop-value{font:500 9px 'Geist Mono',monospace;text-align:right;color:#455b50;white-space:nowrap}.lollipop-axis{display:flex;justify-content:space-between;margin:4px 95px 0 110px;font-size:8px;color:#9aa79f}
.grouped-bars{display:grid;gap:8px}.grouped-district{display:block;width:100%;padding:10px 12px;border:1px solid #e7ede8;border-radius:10px;background:#fcfdfb;text-align:left;color:var(--ink);transition:border-color .18s,background .18s}.grouped-district:hover,.grouped-district.is-selected{background:#f5f9f6;border-color:#b9d2c4}.grouped-head{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:10px;font-weight:750;margin-bottom:9px}.grouped-head span:last-child{color:#8a9890;font-size:8px;font-weight:500}.grouped-series-list{display:grid;gap:14px;align-items:center}.grouped-series-count-1{grid-template-columns:1fr}.grouped-series-count-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grouped-series-count-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grouped-series{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 8px;align-items:center;min-width:0}.grouped-series label{font-size:8px;line-height:1.25;color:#65776e;overflow-wrap:anywhere}.grouped-track{grid-column:1 / -1;height:8px;border-radius:99px;background:#edf1ee;overflow:hidden}.grouped-track i{height:100%;display:block;border-radius:99px}.grouped-series b{text-align:right;font:600 9px 'Geist Mono',monospace;color:#52675d;white-space:nowrap}
.scatter-area{position:relative}.scatter-quadrant{position:absolute;z-index:1;max-width:44%;font-size:8px;line-height:1.25;color:#809087;pointer-events:none;text-transform:uppercase;letter-spacing:.07em;font-weight:750}.scatter-quadrant.q1{right:4%;top:3%;text-align:right}.scatter-quadrant.q2{left:4%;top:3%}.scatter-quadrant.q3{left:4%;bottom:3%}.scatter-quadrant.q4{right:4%;bottom:3%;text-align:right}.scatter-median-x,.scatter-median-y{position:absolute;z-index:1;pointer-events:none;border-color:#d39b51;border-style:dashed;opacity:.8}.scatter-median-x{left:4%;right:5%;border-top:1px dashed #d39b51}.scatter-median-y{top:4%;bottom:9%;border-left:1px dashed #d39b51}.scatter-dot{z-index:3}
.story-six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:13px 0 18px}.story-module{border:1px solid #e0e9e2;background:#fff;border-radius:13px;padding:16px;min-width:0}.story-module .story-number{font:800 29px/1 Impact,'Arial Narrow',sans-serif;color:#a0b9ab}.story-module h3{font:800 22px/1 Impact,'Arial Narrow',sans-serif;color:#1c4039;margin:7px 0}.story-module p{font-size:10px;line-height:1.55;color:#6b7d73;margin:0}.story-module .story-stat{display:block;font:800 21px Impact,'Arial Narrow',sans-serif;color:#167c70;margin:9px 0 5px}.guided-panel{background:#183f39;color:#fff;border:1px solid #183f39;border-radius:16px;padding:20px;margin:14px 0 20px}.guided-panel .eyebrow{color:#a8d3c5}.guided-panel h3{font:800 30px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 10px}.guided-panel p{font-size:12px;line-height:1.6;color:#dce9e1;max-width:760px}.guided-progress{height:4px;border-radius:99px;background:#45635b;overflow:hidden;margin:14px 0}.guided-progress i{height:100%;display:block;background:#d8b57b}.guided-actions{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.guided-actions .action-button{background:#f7fbf7;color:#183f39;border-color:#f7fbf7}.guided-step-count{font-size:9px;color:#b9d0c5}
.explorer-panel{margin:18px 0 20px}.explorer-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 12px}.explorer-toolbar input[type=search],.explorer-toolbar select{border:1px solid #dce5df;border-radius:8px;background:#fbfcfa;padding:9px 10px;color:#29483e;font-size:10px}.explorer-toolbar input[type=search]{min-width:210px;flex:1}.metric-filter-list{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px}.metric-filter-list label{display:inline-flex;align-items:center;gap:5px;border:1px solid #e0e8e2;background:#f8faf8;border-radius:99px;padding:6px 9px;font-size:8px;color:#5a7065}.metric-filter-list input{accent-color:#167c70}.data-table th button{border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:0;cursor:pointer}.data-table th button:hover{color:#167c70}.sort-indicator{color:#167c70;padding-left:3px}.explorer-count{font-size:9px;color:#89978f;margin-left:auto}.rse-sort-note{font-size:9px;color:#7e8d84;margin:8px 0}.table-source-note{font-size:9px;line-height:1.5;color:#829087;margin:10px 0 0}.guide-note{font-size:9px;line-height:1.55;color:#819087;margin-top:12px}.source-content .source-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.source-content .source-grid p{margin:0;padding:11px;background:#f7faf7;border-radius:8px}
@media(max-width:850px){.story-six{grid-template-columns:repeat(2,minmax(0,1fr))}.grouped-series-list{gap:10px}.grouped-series label{font-size:7px}}
@media(max-width:560px){.story-six{grid-template-columns:1fr}.grouped-series-list{grid-template-columns:1fr;gap:8px}.grouped-series{grid-template-columns:minmax(0,1fr) auto}.grouped-track{grid-column:1 / -1}.lollipop-row{grid-template-columns:17px 66px minmax(40px,1fr) 68px;gap:5px;padding:5px 2px}.lollipop-row .bar-label{font-size:9px}.lollipop-value{font-size:8px}.lollipop-axis{margin-left:90px;margin-right:68px}.grouped-series{grid-template-columns:minmax(0,1fr) auto;gap:5px 8px}.grouped-series label{font-size:7px}.map-control-row{align-items:flex-start}.map-control-row label{width:100%;justify-content:space-between}.map-control-row select{max-width:62%}.explorer-toolbar input[type=search]{min-width:100%}.source-content .source-grid{grid-template-columns:1fr}.district-search-wrap{min-width:100%!important}.district-suggestions{max-height:180px}.guided-panel{padding:16px}}
@media(hover:none){.tip-trigger:focus:after{display:block;opacity:1;transform:translateY(0)}.tip-trigger:focus-visible{outline:2px solid #d49b50;outline-offset:2px}}

`;


type Get = (key: string) => number;
interface DistrictRow { n: string; g: Get }
interface Metric { label: string; f: (g: Get) => number; unit?: string; decimals?: number }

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

const compact = (value: number, decimals = 1) => {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 10_000_000) return `${fmt(value / 10_000_000, decimals)} cr`;
  if (Math.abs(value) >= 100_000) return `${fmt(value / 100_000, decimals)} lakh`;
  if (Math.abs(value) >= 1_000) return `${fmt(value / 1_000, decimals)}k`;
  return fmt(value, decimals);
};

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

function BarList({ rows, value, label, color = '#167C70', format = (v: number) => fmt(v), selected = '', onPick, limit = 11, direction = 'desc', ranks = {}, detail }: {
  rows: ChartRow[]; value: (row: ChartRow) => number; label: string; color?: string; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void; limit?: number; direction?: 'asc' | 'desc'; ranks?: Record<string, number>; detail?: (row: ChartRow) => string;
}) {
  const valid = rows.filter((row) => Number.isFinite(value(row)));
  const sorted = [...valid].sort((a, b) => direction === 'asc' ? value(a) - value(b) : value(b) - value(a)).slice(0, limit);
  const max = Math.max(1, ...sorted.map(value));
  return <div className="bar-list">{sorted.map((row, index) => {
    const v = value(row); const rank = ranks[row.n] ?? index + 1;
    const message = `${row.n} · ${label}: ${format(v)} · District rank ${rank} of ${Object.keys(ranks).length || valid.length}${detail ? ` · ${detail(row)}` : ''}`;
    return <button key={row.n} type="button" className={`bar-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={message} data-tip={message} onClick={() => onPick?.(row.n)} aria-pressed={selected === row.n} aria-label={message}>
      <span className="bar-rank">{String(rank).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="bar-track"><i style={{ width: `${Math.max(1, (v / max) * 100)}%`, background: color }}/></span><b className="bar-value">{format(v)}</b>
    </button>;
  })}</div>;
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

function DumbbellChart({ rows, before, after, beforeLabel, afterLabel, format = (v: number) => `${fmt(v, 1)}%`, selected = '', onPick, maxValue }: {
  rows: ChartRow[]; before: string; after: string; beforeLabel: string; afterLabel: string; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void; maxValue?: number;
}) {
  const valid = rows.filter((r) => Number.isFinite(r.g(before)) && Number.isFinite(r.g(after))).sort((a, b) => (b.g(before) - b.g(after)) - (a.g(before) - a.g(after)));
  const max = maxValue ?? Math.max(1, ...valid.flatMap((r) => [r.g(before), r.g(after)]));
  return <><Legend items={[{ label: beforeLabel, color: '#A7B1AE' }, { label: afterLabel, color: '#167C70' }]}/><div className="dumbbell-list">{valid.map((row) => {
    const a = row.g(before), b = row.g(after), left = Math.min(a, b) / max * 100, width = Math.abs(a - b) / max * 100;
    const message = `${row.n} · ${beforeLabel}: ${format(a)} · ${afterLabel}: ${format(b)} · Gap (female-owned share minus female workforce share): ${format(b - a)}`;
    return <button type="button" key={row.n} className={`dumbbell-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={message} title={message} onClick={() => onPick?.(row.n)}>
      <span className="dumbbell-name">{row.n}</span><span className="dumbbell-track"><i className="dumbbell-line" style={{ left: `${left}%`, width: `${width}%` }}/><i className="dumbbell-dot before" style={{ left: `${a / max * 100}%` }}/><i className="dumbbell-dot after" style={{ left: `${b / max * 100}%` }}/></span><b>{format(a)} <span>→</span> {format(b)}</b>
    </button>;
  })}</div><div className="chart-axis-note"><span>Lower</span><span>Higher</span></div></>;
}

function ScatterChart({ rows, x, y, xLabel, yLabel, xFormat = (v: number) => fmt(v), yFormat = (v: number) => fmt(v), selected = '', onPick, size }: {
  rows: ChartRow[]; x: string; y: string; xLabel: string; yLabel: string; xFormat?: (v: number) => string; yFormat?: (v: number) => string; selected?: string; onPick?: (name: string) => void; size?: string;
}) {
  const valid = rows.filter((r) => Number.isFinite(r.g(x)) && Number.isFinite(r.g(y)));
  const xs = valid.map((r) => r.g(x)), ys = valid.map((r) => r.g(y));
  const minX = Math.min(...xs, 0), maxX = Math.max(...xs, 1), minY = Math.min(...ys, 0), maxY = Math.max(...ys, 1);
  const medianX = median(xs), medianY = median(ys);
  const xPosition = 4 + (medianX - minX) / (maxX - minX || 1) * 91;
  const yPosition = 4 + (medianY - minY) / (maxY - minY || 1) * 87;
  const maxSize = size ? Math.max(1, ...valid.map((v) => v.g(size))) : 1;
  return <div className="scatter-wrap"><div className="scatter-y-label">{yLabel}</div><div className="scatter-area">
    <div className="scatter-grid"><i/><i/><i/></div>
    {valid.length > 2 && <><div className="scatter-median-x" style={{ top: `${100 - yPosition}%` }}/><div className="scatter-median-y" style={{ left: `${xPosition}%` }}/><span className="scatter-quadrant q2">Below-median pay<br/>Above-median GVA</span><span className="scatter-quadrant q1">Above-median pay<br/>Above-median GVA</span><span className="scatter-quadrant q3">Below both medians</span><span className="scatter-quadrant q4">Above-median pay<br/>Below-median GVA</span></>}
    {valid.map((r) => {
      const left = 4 + (r.g(x) - minX) / (maxX - minX || 1) * 91, bottom = 4 + (r.g(y) - minY) / (maxY - minY || 1) * 87;
      const radius = size ? Math.max(7, Math.min(18, 6 + Math.sqrt((Math.max(0, r.g(size)) / maxSize) * 12))) : 9;
      const message = `${r.n} · ${xLabel}: ${xFormat(r.g(x))} · ${yLabel}: ${yFormat(r.g(y))}${size ? ` · Workers: ${fmt(r.g(size))}` : ''} · ${r.g(x) >= medianX ? 'Above' : 'Below'} median pay · ${r.g(y) >= medianY ? 'Above' : 'Below'} median GVA`;
      return <button type="button" key={r.n} className={`scatter-dot tip-trigger ${selected === r.n ? 'is-selected' : ''}`} style={{ left: `${left}%`, bottom: `${bottom}%`, width: `${radius * 2}px`, height: `${radius * 2}px` }} data-tip={message} title={message} aria-label={message} onClick={() => onPick?.(r.n)}>{r.n.slice(0, 1)}</button>;
    })}
  </div><div className="scatter-x-label">{xLabel}</div><div className="chart-axis-note"><span>Dashed guides: Vidarbha medians</span><span>Bubble size: workers</span></div></div>;
}

function SplitStory({ children, story }: { children: ReactNode; story: ReactNode }) {
  return <div className="visual-story-grid"><div>{children}</div><div>{story}</div></div>;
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


function LollipopChart({ rows, value, label, format, selected = '', onPick, medianValue }: { rows: ChartRow[]; value: (row: ChartRow) => number; label: string; format: (v: number) => string; selected?: string; onPick?: (name: string) => void; medianValue: number }) {
  const sorted = rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a));
  const max = Math.max(1, ...sorted.map(value));
  const medianPosition = Number.isFinite(medianValue) ? medianValue / max * 100 : 0;
  return <><div className="lollipop-list">{sorted.map((row, index) => {
    const v = value(row), width = Math.max(0, Math.min(100, v / max * 100));
    const message = `${row.n} · ${label}: ${format(v)} · Rank ${index + 1} of ${sorted.length} · ${Number.isFinite(medianValue) ? `${format(Math.abs(v - medianValue))} ${v >= medianValue ? 'above' : 'below'} the median` : 'Median unavailable'}`;
    return <button key={row.n} type="button" className={`lollipop-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={message} title={message} aria-label={message} aria-pressed={selected === row.n} onClick={() => onPick?.(row.n)}>
      <span className="bar-rank">{String(index + 1).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="lollipop-track"><i style={{ width: `${width}%` }}/><b className="median-marker" style={{ left: `${medianPosition}%` }}/></span><b className="lollipop-value">{format(v)}</b>
    </button>;
  })}</div><div className="lollipop-axis"><span>0</span><span>Median: {format(medianValue)}</span><span>{format(max)}</span></div></>;
}

function GroupedBarsChart({ rows, metrics, selected = '', onPick }: { rows: ChartRow[]; metrics: { key: string; label: string; color: string }[]; selected?: string; onPick?: (name: string) => void }) {
  const valid = rows.filter((row) => metrics.some((metric) => Number.isFinite(row.g(metric.key))));
  return <div className="grouped-bars">{valid.map((row) => <button type="button" key={row.n} className={`grouped-district ${selected === row.n ? 'is-selected' : ''}`} onClick={() => onPick?.(row.n)} aria-pressed={selected === row.n}>
    <div className="grouped-head"><span>{row.n}</span><span>All measures are percentages · select to focus</span></div>
    <div className={`grouped-series-list grouped-series-count-${Math.max(1, Math.min(3, metrics.length))}`}>
      {metrics.map((metric) => { const value = row.g(metric.key); const safe = Number.isFinite(value) ? value : 0; const tip = `${row.n} · ${metric.label}: ${Number.isFinite(value) ? `${fmt(value, 2)}%` : 'No data'}`; return <div className="grouped-series" key={metric.key} title={tip}><label>{metric.label}</label><b>{Number.isFinite(value) ? `${fmt(value, 1)}%` : '—'}</b><span className="grouped-track"><i style={{ width: `${Math.max(0, Math.min(100, safe))}%`, background: metric.color }}/></span></div>; })}
    </div>
  </button>)}</div>;
}

function CountUp({ value, format }: { value: number; format: (value: number) => string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!Number.isFinite(value)) { setShown(value); return; }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown(value); return; }
    let frame = 0;
    const start = performance.now();
    const duration = 720;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(value * eased);
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);
  return <span className="count-up">{format(shown)}</span>;
}



type Row = DistrictRow;
type Ctx = { rows: Row[]; sel: string; pick: (name: string) => void; json: any; metric: MetricConfig; median: number; format: (value: number) => string };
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
  map: [string, (row: Row) => number];
  head: (rows: Row[]) => string;
  metricDefault?: string;
  children: (context: Ctx) => ReactNode;
}

const SOURCE_PERIOD = 'ASUSE 2025 · January–December 2025';
const SOURCE_RELEASE = '10 September 2026';
const DATA_CONVERSION = '14 December 2026';

function csvCell(value: unknown) {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function DashboardLayout({ id, file, color, note, period, cols, ratios = [], map, head, metricDefault, children }: Props) {
  const json = useJSON(`/data/via/${file}.json`);
  const geo = useJSON('/data/districts.geojson');
  const [division, setDivision] = useState('All');
  const [selected, setSelected] = useState('');
  const [districtQuery, setDistrictQuery] = useState('');
  const [districtOpen, setDistrictOpen] = useState(false);
  const [metricIndex, setMetricIndex] = useState(0);
  const [mapMetricIndex, setMapMetricIndex] = useState(0);
  const [ranking, setRanking] = useState('All districts');
  const [compare, setCompare] = useState<string[]>([]);
  const [guidedOpen, setGuidedOpen] = useState(false);
  const [guidedStep, setGuidedStep] = useState(0);
  const [explorerQuery, setExplorerQuery] = useState('');
  const [explorerGroup, setExplorerGroup] = useState('All metrics');
  const [explorerMetrics, setExplorerMetrics] = useState<string[]>(cols.map(([key]) => key));
  const [explorerSortKey, setExplorerSortKey] = useState('number_of_establishments');
  const [explorerSortDirection, setExplorerSortDirection] = useState<'asc' | 'desc'>('desc');
  const [rseSortKey, setRseSortKey] = useState('gva_per_worker');
  const [rseDirection, setRseDirection] = useState<'asc' | 'desc'>('asc');

  const records = (json?.important_indicators ?? json?.data ?? []) as any[];
  const rseRecords = (json?.relative_standard_error ?? []) as any[];
  const metrics: MetricConfig[] = useMemo(() => [
    ...ratios.map(([label, f]) => ({ label, f })),
    ...cols.map(([key, label]) => ({ label, key, f: (row: Row) => row.g(key) })),
  ], [cols, ratios]);
  const defaultIndex = Math.max(0, metrics.findIndex((metric) => metric.label === metricDefault));
  const sourceRows = useMemo(() => DISTRICTS.map((name) => toRow(findDistrictRecord(records, name), name)), [records]);
  const rows = useMemo(() => sourceRows.filter((row) => division === 'All' || DIV[row.n] === division), [sourceRows, division]);
  const metric: MetricConfig = metrics[Math.min(metricIndex, Math.max(0, metrics.length - 1))] ?? { label: 'Indicator', f: () => NaN };
  const mapMetric: MetricConfig = metrics[Math.min(mapMetricIndex, Math.max(0, metrics.length - 1))] ?? { label: 'Indicator', f: () => NaN };
  const available = rows.filter((row) => Number.isFinite(metric.f(row)));
  const sorted = [...available].sort((a, b) => metric.f(b) - metric.f(a));
  const topFive = sorted.slice(0, 5);
  const bottomFive = sorted.slice(-5).reverse();
  const ranked = ranking === 'Top 5' ? topFive : ranking === 'Bottom 5' ? bottomFive : sorted;
  const rankMap: Record<string, number> = Object.fromEntries(sorted.map((row, index) => [row.n, index + 1]));
  const avg = average(available.map(metric.f));
  const med = median(available.map(metric.f));
  const leader = sorted[0];
  const last = sorted[sorted.length - 1];
  const focus = rows.find((row) => row.n === selected) ?? leader ?? rows[0];
  const dataCount = available.length;
  const page = PAGES.find(([key]) => key === id);
  const title = page?.[1] ?? 'District indicators';
  const delta = leader && last ? metric.f(leader) - metric.f(last) : NaN;
  const format = (value: number) => cleanFormat(value, metric.label);
  const mapFormat = (value: number) => cleanFormat(value, mapMetric.label);
  const rseByDistrict = useMemo(() => new Map(rseRecords.map((record) => [canonicalDistrict(record.district), record])), [rseRecords]);
  const selectedRse = focus && metric.key ? (rseByDistrict.get(canonicalDistrict(focus.n)) as any)?.[metric.key] : undefined;
  const mapMetricIndexActual = metrics.findIndex((item) => item.label === map[0]);

  useEffect(() => { setMetricIndex(defaultIndex); setMapMetricIndex(mapMetricIndexActual >= 0 ? mapMetricIndexActual : defaultIndex); }, [defaultIndex, mapMetricIndexActual]);

  const chooseDistrict = (name: string) => { if (DIV[name] && division !== 'All' && DIV[name] !== division) setDivision('All'); setSelected(name); setDistrictQuery(name); setDistrictOpen(false); };
  const toggleCompare = (name: string) => setCompare((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name].slice(-3));
  const reset = () => {
    setDivision('All'); setSelected(''); setDistrictQuery(''); setDistrictOpen(false); setMetricIndex(defaultIndex);
    setMapMetricIndex(mapMetricIndexActual >= 0 ? mapMetricIndexActual : defaultIndex); setRanking('All districts'); setCompare([]);
    setExplorerQuery(''); setExplorerGroup('All metrics'); setExplorerMetrics(cols.map(([key]) => key));
    setExplorerSortKey('number_of_establishments'); setExplorerSortDirection('desc'); setRseSortKey('gva_per_worker'); setRseDirection('asc');
    setGuidedOpen(false); setGuidedStep(0);
  };

  const districtOptions = rows.filter((row) => !districtQuery || norm(row.n).includes(norm(districtQuery)));
  const rseFor = (row: Row, key?: string) => {
    if (!key) return NaN;
    const entry = rseByDistrict.get(canonicalDistrict(row.n)) as any;
    const value = entry?.[key];
    return value == null || value === '' || !Number.isFinite(Number(value)) ? NaN : Number(value);
  };
  const rankDetail = (row: Row) => {
    const gap = metric.f(row) - med;
    const distance = Number.isFinite(gap) ? `${format(Math.abs(gap))} ${gap >= 0 ? 'above' : 'below'} the median` : 'Median unavailable';
    const rse = rseFor(row, metric.key);
    return `ASUSE 2025 · Jan–Dec 2025 · ${distance}${Number.isFinite(rse) ? ` · RSE ${fmt(rse, 1)}%` : ' · RSE not supplied for this measure'}`;
  };

  const districtMap = useMemo(() => {
    if (!geo?.features?.length) return null;
    const features = geo.features.map(fix);
    const collection = { type: 'FeatureCollection', features } as any;
    const projection = geoMercator().fitSize([500, 340], collection);
    return { features, path: geoPath(projection) };
  }, [geo]);

  const exportRows = rows.filter((row) => !explorerQuery || norm(row.n).includes(norm(explorerQuery)));
  const groupForMetric = (key: string) => {
    if (['sample_size', 'number_of_establishments'].includes(key)) return 'Scale';
    if (['percentage_of_market_establishments', 'percentage_of_proprietary_and_partnership_establishments'].includes(key)) return 'Business structure';
    if (['number_of_workers', 'percentage_of_female_workers', 'percentage_of_hired_worker_establishments'].includes(key)) return 'Workforce';
    if (key === 'percentage_of_establishments_registered_under_authority' || key === 'percentage_of_female_owned_proprietary_establishments') return 'Ownership & formalisation';
    return 'Value & pay';
  };
  const groupOptions = ['All metrics', 'Scale', 'Business structure', 'Workforce', 'Ownership & formalisation', 'Value & pay'];
  const explorerCols = cols.filter(([key]) => explorerMetrics.includes(key) && (explorerGroup === 'All metrics' || groupForMetric(key) === explorerGroup));
  const explorerSorted = [...exportRows].filter((row) => explorerCols.length === 0 || explorerCols.some(([key]) => Number.isFinite(row.g(key))))
    .sort((a, b) => { if (explorerSortKey === 'district') return explorerSortDirection === 'asc' ? a.n.localeCompare(b.n) : b.n.localeCompare(a.n); const av = a.g(explorerSortKey), bv = b.g(explorerSortKey); if (!Number.isFinite(av)) return 1; if (!Number.isFinite(bv)) return -1; return explorerSortDirection === 'asc' ? av - bv : bv - av; });
  const toggleExplorerSort = (key: string) => { if (explorerSortKey === key) setExplorerSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc'); else { setExplorerSortKey(key); setExplorerSortDirection('desc'); } };
  const toggleExplorerMetric = (key: string) => setExplorerMetrics((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);

  const downloadCsv = () => {
    const headers = ['District', ...explorerCols.map(([, label]) => label), ...explorerCols.filter(([key]) => rseRecords.some((record) => record[key] != null)).map(([, label]) => `RSE · ${label} (%)`)];
    const lines = [headers.map(csvCell).join(',')];
    explorerSorted.forEach((row) => {
      const record = rseByDistrict.get(canonicalDistrict(row.n)) as any;
      const values = [row.n, ...explorerCols.map(([key]) => Number.isFinite(row.g(key)) ? row.g(key) : ''), ...explorerCols.filter(([key]) => rseRecords.some((item) => item[key] != null)).map(([key]) => record?.[key] ?? '')];
      lines.push(values.map(csvCell).join(','));
    });
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'ASUSE-2025-Vidarbha-establishment-indicators.csv'; document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };

  const rseColumns: [string, string][] = [
    ['number_of_establishments', 'Establishments'], ['number_of_workers', 'Workers'], ['emoluments_per_hired_worker', 'Emoluments / hired worker'], ['gva_per_establishment', 'GVA / establishment'], ['gva_per_worker', 'GVA / worker'],
  ];
  const rseSortedRows = [...rows].sort((a, b) => {
    const av = rseFor(a, rseSortKey), bv = rseFor(b, rseSortKey);
    if (!Number.isFinite(av)) return 1; if (!Number.isFinite(bv)) return -1;
    return rseDirection === 'asc' ? av - bv : bv - av;
  });
  const toggleRseSort = (key: string) => { if (rseSortKey === key) setRseDirection((direction) => direction === 'asc' ? 'desc' : 'asc'); else { setRseSortKey(key); setRseDirection('asc'); } };

  const metricRowsForStory = sourceRows;
  const stat = (key: string) => {
    const valid = metricRowsForStory.filter((row) => Number.isFinite(row.g(key)));
    return { top: top(valid, (row) => row.g(key)), med: median(valid.map((row) => row.g(key))), avg: average(valid.map((row) => row.g(key))), count: valid.length };
  };
  const estStat = stat('number_of_establishments'), workerStat = stat('number_of_workers'), femaleStat = stat('percentage_of_female_workers'), ownershipStat = stat('percentage_of_female_owned_proprietary_establishments');
  const hiredStat = stat('percentage_of_hired_worker_establishments'), registrationStat = stat('percentage_of_establishments_registered_under_authority');
  const gvaStat = stat('gva_per_worker'), payStat = stat('emoluments_per_hired_worker');
    const bestRse = [...rows].map((row) => ({ n: row.n, value: rseFor(row, 'gva_per_worker') })).filter((item) => Number.isFinite(item.value)).sort((a, b) => a.value - b.value)[0];
  const highestRse = [...rows].map((row) => ({ n: row.n, value: rseFor(row, 'gva_per_worker') })).filter((item) => Number.isFinite(item.value)).sort((a, b) => b.value - a.value)[0];

  const storyParts = [
    { title: 'Business footprint', body: `${estStat.top?.n ?? 'No district'} has the highest estimated establishment count at ${fmt(estStat.top?.g('number_of_establishments') ?? NaN)}. The median across the 11 Vidarbha districts is ${fmt(estStat.med)} establishments. Counts describe estimated establishments, not registered companies alone.` },
    { title: 'Work and employment', body: `${workerStat.top?.n ?? 'No district'} records the highest estimated worker count at ${fmt(workerStat.top?.g('number_of_workers') ?? NaN)}. The number of workers measures people engaged in establishments; it should not be read as a count of formal payroll jobs.` },
    { title: 'Women at work and ownership', body: `${femaleStat.top?.n ?? 'No district'} has the highest female workforce share (${fmt(femaleStat.top?.g('percentage_of_female_workers') ?? NaN, 1)}%). ${ownershipStat.top?.n ?? 'No district'} leads the female-owned proprietary establishment measure (${fmt(ownershipStat.top?.g('percentage_of_female_owned_proprietary_establishments') ?? NaN, 1)}%). These percentages have different denominators and are not a like-for-like ownership-to-employment conversion.` },
    { title: 'Business structure and formalisation', body: `${hiredStat.top?.n ?? 'No district'} has the highest share of establishments with hired workers (${fmt(hiredStat.top?.g('percentage_of_hired_worker_establishments') ?? NaN, 1)}%). ${registrationStat.top?.n ?? 'No district'} records the highest registration share (${fmt(registrationStat.top?.g('percentage_of_establishments_registered_under_authority') ?? NaN, 1)}%). Registration is the source's reported authority/act measure.` },
    { title: 'Value added and pay', body: `${gvaStat.top?.n ?? 'No district'} has the highest GVA per worker (${fmt(gvaStat.top?.g('gva_per_worker') ?? NaN)}), while ${payStat.top?.n ?? 'No district'} leads emoluments per hired worker (${fmt(payStat.top?.g('emoluments_per_hired_worker') ?? NaN)}). GVA is value added, not salary, profit or a direct measure of household income.` },
    { title: 'How certain are the estimates?', body: `For GVA per worker, ${bestRse?.n ?? 'the lowest-RSE district'} has the lowest available RSE (${fmt(bestRse?.value ?? NaN, 1)}%) and ${highestRse?.n ?? 'the highest-RSE district'} has the highest (${fmt(highestRse?.value ?? NaN, 1)}%). RSE is available for five measures only. These are one survey period, so this page cannot show a time trend.` },
  ];

  if (!json || json?.__loadError) return <main className="loading-shell"><div className="loading-mark">VIA</div><p>{json?.__loadError ? 'The ASUSE source file could not be loaded.' : 'Preparing district data…'}</p>{json?.__loadError ? <small>{json.__loadError}</small> : <div className="loading-track"><i/></div>}</main>;

  const mapValues = rows.map(mapMetric.f).filter(Number.isFinite);
  const mapMax = Math.max(1, ...mapValues), mapMin = Math.min(0, ...mapValues);
  const getFill = (name: string) => {
    const row = rows.find((item) => canonicalDistrict(item.n) === canonicalDistrict(name));
    if (!row || !Number.isFinite(mapMetric.f(row))) return '#EEF1EE';
    const value = mapMetric.f(row), ratio = (value - mapMin) / (mapMax - mapMin || 1);
    return `color-mix(in srgb, ${color} ${16 + ratio * 66}%, white)`;
  };
  const chosenCompare = compare.filter((name) => rows.some((row) => row.n === name));
  const compareRows = chosenCompare.length ? rows.filter((row) => chosenCompare.includes(row.n)) : focus ? [focus] : [];
  const pageNumber = Math.max(1, PAGES.findIndex(([slug]) => slug === id) + 1);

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
          <div className="meta-line"><span>{period}</span><span>NSO · ASUSE district estimates</span><span>{dataCount} / 11 districts with {metric.label.toLowerCase()} values</span></div>
        </div>
        <div className="page-index"><span>DATA STORY</span><strong>{String(pageNumber).padStart(2, '0')}</strong><small> / 10</small></div>
      </header>

      <section className="filter-bar" aria-label="Dashboard filters">
        <label><span>Division</span><select value={division} onChange={(event) => { setDivision(event.target.value); setSelected(''); setDistrictQuery(''); setCompare([]); }}><option value="All">All Vidarbha</option><option>Amravati</option><option>Nagpur</option></select></label>
        <label className="district-search-wrap"><span>Search district</span><input type="search" value={districtQuery} placeholder="Type a district…" aria-label="Search and select district" role="combobox" aria-expanded={districtOpen} aria-controls="district-search-options" onFocus={() => setDistrictOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setDistrictOpen(false); if (event.key === 'Enter' && districtOptions[0]) { event.preventDefault(); chooseDistrict(districtOptions[0].n); } }} onChange={(event) => { setDistrictQuery(event.target.value); setDistrictOpen(true); const exact = rows.find((row) => norm(row.n) === norm(event.target.value)); if (exact) setSelected(exact.n); else setSelected(''); }}/>
          {districtOpen && <div className="district-suggestions" id="district-search-options" role="listbox">{districtOptions.length ? districtOptions.map((row) => <button type="button" role="option" aria-selected={selected === row.n} key={row.n} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseDistrict(row.n)}>{row.n} <span>· {DIV[row.n]} division</span></button>) : <small>No matching district</small>}</div>}
        </label>
        <label className="wide-filter"><span>Ranking indicator</span><select value={metricIndex} onChange={(event) => setMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label>
        <label><span>Show ranks</span><select value={ranking} onChange={(event) => setRanking(event.target.value)}><option>All districts</option><option>Top 5</option><option>Bottom 5</option></select></label>
        <button className="reset-button" type="button" onClick={reset}>Reset all</button>
      </section>

      <section className="kpi-strip" aria-label="Indicator summary">
        {selected && focus ? <>
          <div className="kpi"><span>Selected district · {metric.label}</span><strong><CountUp value={metric.f(focus)} format={format}/></strong><small>{focus.n} · ASUSE 2025</small></div>
          <div className="kpi kpi-ink"><span>District rank</span><strong><CountUp value={rankMap[focus.n] ?? NaN} format={(value) => Number.isFinite(value) ? `#${fmt(value)}` : '—'}/></strong><small>Of {dataCount} districts with values</small></div>
          <div className="kpi kpi-amber"><span>Gap vs Vidarbha median</span><strong><CountUp value={metric.f(focus) - med} format={(value) => `${value > 0 ? '+' : ''}${format(value)}`}/></strong><small>{metric.f(focus) >= med ? 'Above' : 'Below'} the median of {format(med)}</small></div>
          <div className="kpi"><span>Relative standard error</span><strong>{Number.isFinite(Number(selectedRse)) ? <CountUp value={Number(selectedRse)} format={(value) => `${fmt(value, 1)}%`}/> : 'Not supplied'}</strong><small>{metric.key ? 'For this estimate, where supplied' : 'No RSE field for derived ratio'}</small></div>
        </> : <>
          <div className="kpi"><span>District mean · unweighted</span><strong><CountUp value={avg} format={format}/></strong><small>Across districts with available data</small></div>
          <div className="kpi kpi-ink"><span>Vidarbha median</span><strong><CountUp value={med} format={format}/></strong><small>Middle district value</small></div>
          <div className="kpi"><span>Highest district</span><strong className="kpi-name">{leader?.n ?? '—'}</strong><small>{leader ? format(metric.f(leader)) : 'No value'}</small></div>
          <div className="kpi kpi-amber"><span>Highest-to-lowest spread</span><strong><CountUp value={delta} format={format}/></strong><small>{dataCount} districts compared</small></div>
        </>}
      </section>

      <section className="lead-grid">
        <div className="panel ranking-panel">
          <SectionHeading eyebrow="01 / COMPARE DISTRICTS" title={metric.label} description={`Rank the ${dataCount} Vidarbha districts with a recorded value. Select a row to focus the map, profile and comparisons.`} right={<span className="unit-tag">{ranking}</span>} />
          <BarList rows={ranked} value={metric.f} label={metric.label} selected={selected} onPick={chooseDistrict} color={color} format={format} direction={ranking === 'Bottom 5' ? 'asc' : 'desc'} ranks={rankMap} detail={rankDetail}/>
          <div className="panel-foot"><span>Rank 1 = highest recorded value</span><span>RSE appears only where the source supplies it</span></div>
        </div>
        <aside className="panel narrative-panel">
          <span className="eyebrow">02 / THE STORY BEHIND IT</span>
          <h2>{selected ? `${selected} in context` : leader ? `${leader.n} leads this measure` : 'No values available'}</h2>
          {leader && last ? <>
            <p className="narrative-lede">{focus?.n ?? leader.n} records <strong>{format(metric.f(focus ?? leader))}</strong> for {metric.label.toLowerCase()}.</p>
            <div className="narrative-stat"><strong>{format((focus ?? leader) ? metric.f(focus ?? leader) - med : NaN)}</strong><span>{selected ? 'is the selected district’s gap from the Vidarbha median.' : 'is the leader’s gap from the district median.'}</span></div>
            <p className="narrative-small">The district mean is {format(avg)} and the median is {format(med)}. These are simple, unweighted averages across districts with values; they are not population-weighted estimates.</p>
          </> : <p>There are no comparable values in the selected view.</p>}
          {selected && focus && Number.isFinite(metric.f(focus)) && <div className="selected-callout"><span className="eyebrow">SELECTED DISTRICT</span><strong>{focus.n}</strong><p>{format(metric.f(focus))} · rank {rankMap[focus.n] ?? '—'} of {sorted.length} for this indicator.</p></div>}
          <div className="plain-language"><b>How to read this</b><p>{note}</p></div>
        </aside>
      </section>

      <section className="map-profile-grid">
        <div className="panel map-panel">
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description="The map is independently controlled. Change its measure without changing the main ranking."/>
          <div className="map-control-row"><label>Map shading measure <select value={mapMetricIndex} onChange={(event) => setMapMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`map-${index}`} value={index}>{item.label}</option>)}</select></label><span className="unit-tag">{mapMetric.label}</span></div>
          {districtMap ? <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of the 11 Vidarbha districts">
            {districtMap.features.map((feature: any, index: number) => {
              const name = String(feature.properties?.name ?? feature.properties?.district ?? '');
              const selectedOnMap = selected === name;
              const pathD = districtMap.path(feature) ?? '';
              const centroid = districtMap.path.centroid(feature) as [number, number];
              const labelWidth = Math.max(26, name.length * 4.8 + 9);
              const mapValue = mapMetric.f(sourceRows.find((row) => canonicalDistrict(row.n) === canonicalDistrict(name)) ?? toRow(null, name));
              return <g key={name || index} className={`map-district ${selectedOnMap ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => chooseDistrict(name)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseDistrict(name); } }}>
                <title>{name}: {Number.isFinite(mapValue) ? mapFormat(mapValue) : 'No data'} · Map measure: {mapMetric.label}</title>
                <path d={pathD} fill={getFill(name)}/>
                <g className={`map-label ${selectedOnMap ? 'selected' : ''}`} transform={`translate(${centroid[0]},${centroid[1]})`}>
                  <rect x={-labelWidth / 2} y={-8} width={labelWidth} height={16} rx={4}/><text y={2.5}>{name}</text>
                </g>
              </g>;
            })}
          </svg> : <div className="map-empty"><b>Map boundary file could not be loaded.</b><p>The rest of the district dashboard is available. Check that <code>/data/districts.geojson</code> exists in the public folder.</p></div>}
          <div className="map-legend"><span><i className="legend-low"/>Lower value</span><span><i className="legend-high"/>Higher value</span><span><i className="legend-missing"/>No value</span></div>
        </div>
        <aside className="panel district-profile">
          <span className="eyebrow">DISTRICT PROFILE</span>
          <div className="profile-title"><h2>{focus?.n ?? 'Select a district'}</h2><span>{focus ? `${DIV[focus.n]} division` : 'Vidarbha'}</span></div>
          <div className="profile-focus"><small>{metric.label}</small><strong>{focus ? format(metric.f(focus)) : '—'}</strong><span>{focus && Number.isFinite(metric.f(focus)) ? `Rank ${rankMap[focus.n] ?? '—'} of ${sorted.length}` : 'No value available'}</span></div>
          <div className="profile-metrics">{cols.slice(0, 4).map(([key, label]) => <div key={label}><span>{label}</span><b>{focus ? cleanFormat(focus.g(key), label) : '—'}</b></div>)}</div>
          <p className="profile-help">Choose a district on the map, from the searchable selector or from a chart. Source values remain separate from calculated comparisons.</p>
          <button type="button" className="action-button" onClick={() => { setCompare((current) => current.includes(focus?.n ?? '') ? current : [...current, focus?.n ?? ''].filter(Boolean).slice(-3)); }}>Add {focus?.n ?? 'district'} to comparison</button>
        </aside>
      </section>

      <section className="topic-content">
        <div className="content-intro"><div><span className="eyebrow">04 / GO DEEPER</span><h2>Explore the indicator</h2></div><p>These views use the actual cross-sectional survey measures. They do not imply a time trend or causal relationship.</p></div>
        {children({ rows, sel: selected, pick: chooseDistrict, json, metric, median: med, format })}
      </section>

      <section className="panel compare-panel">
        <div className="compare-heading"><div><span className="eyebrow">05 / SIDE-BY-SIDE</span><h2>Compare districts</h2><p>Select up to three districts to compare source values. The grouped bars below use three percentage measures on the same 0–100% scale.</p></div><div className="compare-picker">{rows.map((row) => <button key={row.n} type="button" onClick={() => toggleCompare(row.n)} aria-pressed={compare.includes(row.n)}>{row.n}</button>)}</div></div>
        <div className="compare-table-wrap"><table className="data-table"><thead><tr><th>Indicator</th>{(compareRows.length ? compareRows : [focus].filter(Boolean) as Row[]).map((row) => <th key={row.n}>{row.n}</th>)}</tr></thead><tbody>{cols.map(([key, label]) => <tr key={key}><td>{label}</td>{(compareRows.length ? compareRows : [focus].filter(Boolean) as Row[]).map((row) => <td key={row.n}>{cleanFormat(row.g(key), label)}</td>)}</tr>)}</tbody></table></div>
        <div className="comparison-visual"><SectionHeading eyebrow="GROUPED COMPARISON / PERCENTAGE MEASURES" title="Different dimensions of business participation" description="Compare female workforce share, female-owned proprietary establishments and establishments with hired workers. These are three distinct denominators, not a single combined score."/>
          <GroupedBarsChart rows={compareRows.length ? compareRows : focus ? [focus] : []} selected={selected} onPick={chooseDistrict} metrics={[{ key: 'percentage_of_female_workers', label: 'Female workers', color: '#167c70' }, { key: 'percentage_of_female_owned_proprietary_establishments', label: 'Female-owned proprietary', color: '#d69a4b' }, { key: 'percentage_of_hired_worker_establishments', label: 'Hired-worker establishments', color: '#82978b' }]}/>
        </div>
      </section>

      <section className="panel explorer-panel">
        <SectionHeading eyebrow="06 / DATA EXPLORER" title="Search and inspect district values" description="Search districts, filter indicators by theme, click a column heading to sort, or export the current table and corresponding RSE fields." right={<button type="button" className="action-button primary" onClick={downloadCsv}>↓ Download CSV</button>}/>
        <div className="explorer-toolbar"><input type="search" value={explorerQuery} onChange={(event) => setExplorerQuery(event.target.value)} placeholder="Search district name…" aria-label="Search districts in data explorer"/><select value={explorerGroup} onChange={(event) => setExplorerGroup(event.target.value)} aria-label="Filter indicators by theme">{groupOptions.map((option) => <option key={option}>{option}</option>)}</select><span className="explorer-count">{explorerSorted.length} districts · {explorerCols.length} indicators</span></div>
        <div className="metric-filter-list" aria-label="Select indicators to display">{cols.map(([key, label]) => <label key={key}><input type="checkbox" checked={explorerMetrics.includes(key)} onChange={() => toggleExplorerMetric(key)}/>{label}</label>)}</div>
        <div className="compare-table-wrap"><table className="data-table explorer-table"><thead><tr><th><button type="button" onClick={() => toggleExplorerSort('district')}>District {explorerSortKey === 'district' && <span className="sort-indicator">{explorerSortDirection === 'asc' ? '↑' : '↓'}</span>}</button></th>{explorerCols.map(([key, label]) => <th key={key}><button type="button" onClick={() => toggleExplorerSort(key)}>{label}{explorerSortKey === key && <span className="sort-indicator">{explorerSortDirection === 'asc' ? '↑' : '↓'}</span>}</button></th>)}</tr></thead><tbody>{explorerSorted.map((row) => <tr key={row.n} className={selected === row.n ? 'selected-row' : ''}><td><button type="button" className="table-district-button" onClick={() => chooseDistrict(row.n)}>{row.n}</button></td>{explorerCols.map(([key, label]) => <td key={key} title={`${row.n} · ${label}: ${cleanFormat(row.g(key), label)}`}>{cleanFormat(row.g(key), label)}</td>)}</tr>)}</tbody></table></div>
        <p className="table-source-note">Null or missing values remain blank in the downloadable file. RSE values are separate sampling-error estimates and are included for the five indicators supplied by the source.</p>
      </section>

      <section className="panel story-hub">
        <SectionHeading eyebrow="07 / SIX-PART STORY" title="What the district estimates reveal" description="Six lenses on the unincorporated economy: scale, employment, gender, business structure, value added and estimate reliability." right={<button type="button" className="action-button primary" onClick={() => { setGuidedOpen((open) => !open); setGuidedStep(0); }}>{guidedOpen ? 'Close guided story' : 'Start guided story →'}</button>}/>
        {guidedOpen && <div className="guided-panel" aria-live="polite"><span className="eyebrow">GUIDED STORY · PART {guidedStep + 1} OF 6</span><h3>{storyParts[guidedStep].title}</h3><p>{storyParts[guidedStep].body}</p><div className="guided-progress"><i style={{ width: `${(guidedStep + 1) / storyParts.length * 100}%` }}/></div><div className="guided-actions"><button type="button" className="action-button" disabled={guidedStep === 0} onClick={() => setGuidedStep((step) => Math.max(0, step - 1))}>← Previous</button><span className="guided-step-count">{guidedStep + 1} / 6</span>{guidedStep < 5 ? <button type="button" className="action-button" onClick={() => setGuidedStep((step) => Math.min(5, step + 1))}>Next insight →</button> : <button type="button" className="action-button" onClick={() => { setGuidedStep(0); setGuidedOpen(false); }}>Finish story ✓</button>}</div></div>}
        <div className="story-six">{storyParts.map((part, index) => <article className="story-module" key={part.title}><span className="story-number">0{index + 1}</span><h3>{part.title}</h3><p>{part.body}</p></article>)}</div>
      </section>

      <section className="panel rse-panel">
        <SectionHeading eyebrow="08 / SURVEY CONTEXT" title="Read the estimates with their uncertainty" description="The source supplies relative standard errors (RSE) for five measures. A lower RSE indicates lower relative sampling error; it does not prove two close district values are statistically different."/>
        <div className="compare-table-wrap"><table className="data-table rse-table"><thead><tr><th>District</th>{rseColumns.map(([key, label]) => <th key={key}><button type="button" onClick={() => toggleRseSort(key)}>{label}<span className="sort-indicator">{rseSortKey === key ? (rseDirection === 'asc' ? ' ↑' : ' ↓') : ''}</span></button></th>)}</tr></thead><tbody>{rseSortedRows.map((row) => <tr key={row.n} className={selected === row.n ? 'selected-row' : ''}><td><button type="button" className="table-district-button" onClick={() => chooseDistrict(row.n)}>{row.n}</button></td>{rseColumns.map(([key, label]) => { const value = rseFor(row, key); return <td key={key} title={Number.isFinite(value) ? `RSE for ${label}: ${fmt(value, 2)}%` : `No RSE supplied for ${label}`}>{Number.isFinite(value) ? `${fmt(value, 1)}%` : '—'}</td>; })}</tr>)}</tbody></table></div>
        <p className="rse-sort-note">Sorted by {rseColumns.find(([key]) => key === rseSortKey)?.[1] ?? 'RSE'} · {rseDirection === 'asc' ? 'lowest RSE first' : 'highest RSE first'}. RSE is not supplied for all 12 indicators.</p>
        <div className="district-detail-list"><div className="district-detail"><span>Districts in this map</span><strong>11</strong><small>Vidarbha coverage</small></div><div className="district-detail"><span>Source indicators</span><strong>12</strong><small>Plus five RSE fields</small></div></div>
      </section>

      <details className="source-details" open={false}>
        <summary>Source, coverage and methodology</summary>
        <div className="source-content">
          <div className="source-grid">
            <p><b>Survey period</b><br/>{SOURCE_PERIOD}</p><p><b>Official district-level release</b><br/>{SOURCE_RELEASE}</p>
            <p><b>JSON conversion date</b><br/>{DATA_CONVERSION} (file conversion date, not survey period)</p><p><b>Coverage</b><br/>11 Vidarbha districts displayed from 35 Maharashtra district records in the source JSON.</p>
          </div>
          <p><b>Official source:</b> NSO / Ministry of Statistics and Programme Implementation — <span>Unincorporated Sector at the District Level: Insights from ASUSE 2025</span>.</p>
          <p><b>Source file:</b> {json.metadata?.source_file ?? file + '.json'} · Dataset ID: {json.metadata?.dataset_id ?? 'maharashtra_establishment_indicators'}.</p>
          <p><b>Measurement note:</b> GVA figures marked with an asterisk pertain only to market establishments. GVA per worker is value added per worker, not wages, salary or profit. Emoluments per hired worker is a separate measure.</p>
          <p><b>Coverage and missing values:</b> The dashboard displays the 11 Vidarbha districts in the project GeoJSON. Null values are displayed as unavailable, never converted to zero. District averages are unweighted arithmetic means across available district values.</p>
          <p><b>Survey limitation:</b> The dataset covers one survey period, January–December 2025. It cannot show year-on-year or monthly trends. Relative standard error is available for only five source measures.</p>
          <p><b>Validation:</b> {json.validation?.important_indicators?.extracted_district_rows ?? '—'} source district rows and {json.validation?.relative_standard_error?.extracted_district_rows ?? '—'} RSE rows; duplicate district keys: {json.validation?.important_indicators?.duplicate_district_keys?.length ?? 'not stated'}; source readiness: {json.validation?.ready_for_dashboard === true ? 'marked ready in JSON metadata' : 'review source metadata'}.</p>
        </div>
      </details>
      <footer className="page-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
    </main>
  );
}


export default function Page() {
  const cols: [string, string][] = [
    ['sample_size', 'Survey sample size'],
    ['number_of_establishments', 'Number of establishments'],
    ['percentage_of_market_establishments', 'Market establishments (%)'],
    ['percentage_of_proprietary_and_partnership_establishments', 'Proprietary and partnership establishments (%)'],
    ['percentage_of_hired_worker_establishments', 'Hired-worker establishments (%)'],
    ['number_of_workers', 'Number of workers'],
    ['percentage_of_female_workers', 'Female workers (%)'],
    ['percentage_of_establishments_registered_under_authority', 'Registered under an act / authority (%)'],
    ['percentage_of_female_owned_proprietary_establishments', 'Female-owned proprietary establishments (%)'],
    ['emoluments_per_hired_worker', 'Emoluments per hired worker (₹)'],
    ['gva_per_establishment', 'GVA per establishment (₹)*'],
    ['gva_per_worker', 'GVA per worker (₹)*'],
  ];
  return <DashboardLayout id="establishment-indicators" period={SOURCE_PERIOD} file="1789033680295_maharashtra" color="#167C70"
    metricDefault="GVA per worker (₹)*" note="GVA is value added created by an establishment after intermediate inputs; it is not a worker’s salary or a business’s profit. Emoluments per hired worker is a separate pay-related measure. GVA figures marked with an asterisk pertain only to market establishments. Read district differences alongside the source’s relative standard errors. The district mean shown is unweighted."
    ratios={[
      ['Workers per establishment', (row) => row.g('number_of_establishments') > 0 ? row.g('number_of_workers') / row.g('number_of_establishments') : NaN],
      ['Female workforce share (%)', (row) => row.g('percentage_of_female_workers')],
      ['Female-owned proprietary establishment share (%)', (row) => row.g('percentage_of_female_owned_proprietary_establishments')],
    ]}
    cols={cols} map={['GVA per worker (₹)*', (row) => row.g('gva_per_worker')]}
    head={(rows) => { const leader = top(rows, (row) => row.g('gva_per_worker')); return leader ? `${leader.n} records the highest GVA per worker among the Vidarbha districts shown. Compare it with workforce, pay, business structure and the survey’s relative standard errors.` : 'Explore establishment and workforce indicators across Vidarbha.'; }}>
    {({ rows, sel, pick, json, metric, median: selectedMedian, format: selectedFormat }) => {
      const valid = rows.filter((row) => Number.isFinite(row.g('gva_per_worker')));
      const gvaLeader = top(valid, (row) => row.g('gva_per_worker'));
      const gvaLowest = low(valid, (row) => row.g('gva_per_worker'));
      const femaleLeader = top(rows, (row) => row.g('percentage_of_female_workers'));
      const workforceAverage = average(rows.map((row) => row.g('percentage_of_female_workers')));
      const gvaGap = gvaLeader && gvaLowest ? gvaLeader.g('gva_per_worker') - gvaLowest.g('gva_per_worker') : NaN;
      const gvaRse = (json.relative_standard_error ?? []) as any[];
      const rseByDistrict = new Map(gvaRse.map((record) => [canonicalDistrict(record.district), record]));
      const getRse = (row: Row, key: string) => (rseByDistrict.get(canonicalDistrict(row.n)) as any)?.[key];
      return <>
        <SplitStory story={<StoryCard title="Value created is not the same as pay" note="GVA per worker estimates value added by business activity. Emoluments per hired worker records pay-related expenditure for hired workers. They answer different questions.">
          <p><strong>{gvaLeader?.n ?? '—'}</strong> records the highest GVA per worker at <strong>₹{fmt(gvaLeader?.g('gva_per_worker') ?? NaN)}</strong>.</p>
          <p>The highest-to-lowest district spread is <strong>₹{fmt(gvaGap)}</strong> per worker.</p>
          <p>The simple average female workforce share is <strong>{fmt(workforceAverage, 1)}%</strong>. {femaleLeader?.n ?? '—'} has the highest recorded share at <strong>{fmt(femaleLeader?.g('percentage_of_female_workers') ?? NaN, 1)}%</strong>.</p>
        </StoryCard>}>
          <ChartCard eyebrow="A / WOMEN AT WORK AND IN OWNERSHIP" title="Participation is not the same as ownership" description="Compare the share of female workers with the share of female-owned proprietary establishments. The measures have different denominators and should not be interpreted as a time change.">
            <DumbbellChart rows={rows} before="percentage_of_female_workers" after="percentage_of_female_owned_proprietary_establishments" beforeLabel="Female workers" afterLabel="Female-owned establishments" format={(value) => `${fmt(value, 1)}%`} selected={sel} onPick={pick} maxValue={100}/>
          </ChartCard>
        </SplitStory>

        <SplitStory story={<StoryCard eyebrow="READ THE RELATIONSHIP" title="A useful comparison, not a causal claim" note="The points show two reported district measures. The chart does not prove that higher pay causes higher productivity, or the reverse.">
          <p>The horizontal axis shows <strong>emoluments per hired worker</strong>. The vertical axis shows <strong>GVA per worker</strong>.</p>
          <p>Each dot is a district. Bubble size represents the number of workers. Dashed lines mark the Vidarbha medians; quadrant labels help read the relative position.</p>
          <p>The point positions describe a cross-sectional comparison for one survey period, not a trend.</p>
        </StoryCard>}>
          <ChartCard eyebrow="B / PRODUCTIVITY AND PAY" title="Do worker pay and value added move together?" description="Explore the relationship between two indicators without treating correlation as causation. Tap a district to connect it to the profile above.">
            <ScatterChart rows={rows} x="emoluments_per_hired_worker" y="gva_per_worker" xLabel="Emoluments per hired worker (₹)" yLabel="GVA per worker (₹)" xFormat={(value) => `₹${fmt(value)}`} yFormat={(value) => `₹${fmt(value)}`} size="number_of_workers" selected={sel} onPick={pick}/>
          </ChartCard>
        </SplitStory>

        <ChartCard eyebrow="C / DISTRICT DISTRIBUTION" title="Where does each district sit?" description="The lollipop chart displays all available values for the selected ranking measure. The dashed marker is the unweighted Vidarbha median.">
          <LollipopChart rows={rows} value={metric.f} label={metric.label} format={selectedFormat} selected={sel} onPick={pick} medianValue={selectedMedian}/>
        </ChartCard>

        <ChartCard eyebrow="D / BUSINESS STRUCTURE" title="How do establishment models differ?" description="Compare the share of market establishments, proprietary and partnership establishments, and establishments with hired workers. These percentages describe different aspects of business structure.">
          <GroupedBarsChart rows={rows} selected={sel} onPick={pick} metrics={[{ key: 'percentage_of_market_establishments', label: 'Market establishments', color: '#167c70' }, { key: 'percentage_of_proprietary_and_partnership_establishments', label: 'Proprietary & partnership', color: '#d69a4b' }, { key: 'percentage_of_hired_worker_establishments', label: 'Hired-worker establishments', color: '#82978b' }]}/>
        </ChartCard>

        <section className="panel">
          <SectionHeading eyebrow="E / SURVEY CONTEXT" title="Read the survey with its uncertainty" description="Relative standard errors are supplied for five estimates only. Lower RSE indicates lower relative sampling error; it is not a guarantee that two close district values are meaningfully different."/>
          <div className="compare-table-wrap"><table className="data-table rse-table"><thead><tr><th>District</th><th>Establishments</th><th>Workers</th><th>Emoluments / hired worker</th><th>GVA / establishment</th><th>GVA / worker</th></tr></thead><tbody>
            {rows.map((row) => { const rse = rseByDistrict.get(canonicalDistrict(row.n)) as any; return <tr key={row.n} className={sel === row.n ? 'selected-row' : ''}><td><button type="button" className="table-district-button" onClick={() => pick(row.n)}>{row.n}</button></td>{[['number_of_establishments','Establishments'],['number_of_workers','Workers'],['emoluments_per_hired_worker','Emoluments per hired worker'],['gva_per_establishment','GVA per establishment'],['gva_per_worker','GVA per worker']].map(([key,label]) => { const value = rse?.[key]; return <td key={key} title={value == null ? `No RSE value supplied for ${label}` : `Relative standard error for ${label}: ${fmt(Number(value), 2)}%`}>{value == null ? '—' : `${fmt(Number(value), 1)}%`}</td>; })}</tr>; })}
          </tbody></table></div>
          <p className="table-source-note">Source RSE values are percentages. RSE is not available for the female participation, registration, business-form or sample-size indicators.</p>
          <div className="district-detail-list"><div className="district-detail"><span>Vidarbha districts shown</span><strong>11</strong><small>Matched to project GeoJSON</small></div><div className="district-detail"><span>Source measures</span><strong>12</strong><small>Plus five RSE fields</small></div></div>
        </section>
      </>;
    }}
  </DashboardLayout>;
}
