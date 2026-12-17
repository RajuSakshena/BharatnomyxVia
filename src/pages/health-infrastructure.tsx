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
/* Ration-card page modules */
.ration-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 17px}
.ration-summary .kpi{min-height:90px}
.ration-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(300px,.9fr);gap:14px;margin:14px 0}
.ration-mix{display:grid;gap:7px}
.ration-mix-row{display:grid;grid-template-columns:88px minmax(80px,1fr) 86px;gap:9px;align-items:center;width:100%;padding:6px 4px;border:1px solid transparent;background:transparent;border-radius:8px;text-align:left}
.ration-mix-row:hover,.ration-mix-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.ration-mix-name{font-size:10px;font-weight:700;color:#314a40}
.ration-mix-track{height:18px;display:flex;overflow:hidden;border-radius:5px;background:#edf1ee;min-width:0}
.ration-mix-track i{display:block;height:100%;min-width:0}
.ration-mix-total{text-align:right;font:500 9px 'Geist Mono',monospace;color:#52665c;white-space:nowrap}
.ration-lollipop{display:grid;gap:5px}
.ration-lollipop-row{display:grid;grid-template-columns:18px 82px minmax(80px,1fr) 72px;align-items:center;gap:8px;width:100%;padding:6px 4px;border:1px solid transparent;background:transparent;border-radius:7px;text-align:left}
.ration-lollipop-row:hover,.ration-lollipop-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.ration-lollipop-track{height:15px;position:relative}
.ration-lollipop-track:before{content:"";position:absolute;top:7px;left:0;right:0;height:1px;background:#dfe8e2}
.ration-lollipop-track i{position:absolute;left:0;top:6px;height:3px;border-radius:9px;background:#a8c2b5}
.ration-lollipop-track i:after{content:"";position:absolute;right:-5px;top:-3px;width:9px;height:9px;border-radius:50%;background:#167c70;border:2px solid white;box-shadow:0 0 0 1px #167c70}
.ration-lollipop-value{text-align:right;font:500 9px 'Geist Mono',monospace;color:#40584d}
.ration-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
.ration-division-card{border:1px solid #e3eae4;border-radius:12px;padding:14px;background:#fbfcfb}
.ration-division-card h3{font:800 24px/1 Impact,'Arial Narrow',sans-serif;color:#1a443c;margin:0 0 5px}
.ration-division-card>p{font-size:9px;color:#809087;margin:0 0 12px}
.ration-division-stat{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #e8eee9;font-size:9px;color:#677a70}
.ration-division-stat b{font:700 11px 'Geist Mono',monospace;color:#29483d}
.ration-division-bar{height:9px;background:#e9efeb;border-radius:99px;overflow:hidden;margin:3px 0 10px}
.ration-division-bar i{display:block;height:100%;background:#167c70;border-radius:99px}
.ration-story-six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:14px 0 20px}
.ration-story-module{background:#fff;border:1px solid #e1e9e3;border-radius:12px;padding:15px;min-width:0}
.ration-story-module>span{font:800 26px/1 Impact,'Arial Narrow',sans-serif;color:#9fb9aa}
.ration-story-module h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0;color:#1b4038}
.ration-story-module p{font-size:10px;line-height:1.55;color:#687a70;margin:0}
.ration-story-module b{display:block;font:800 22px Impact,'Arial Narrow',sans-serif;color:#167c70;margin:8px 0 4px}
.ration-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}
.ration-guided .eyebrow{color:#a9d2c4}
.ration-guided h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0}
.ration-guided p{max-width:820px;font-size:12px;line-height:1.6;color:#d9e7df}
.ration-guided-progress{height:4px;background:#46635b;border-radius:99px;overflow:hidden;margin:13px 0}
.ration-guided-progress i{display:block;height:100%;background:#d8b57b}
.ration-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.ration-guided-actions button{background:#f5faf6;color:#183f39;border:1px solid #f5faf6;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}
.ration-guided-actions span{font-size:9px;color:#b9d0c6}
.ration-explorer{margin:16px 0 20px}
.ration-explorer-tools{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:8px 0 12px}
.ration-explorer-tools input,.ration-explorer-tools select{border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}
.ration-explorer-tools input{flex:1;min-width:210px}
.ration-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:750}
.ration-column-toggles{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}
.ration-column-toggles label{display:inline-flex;align-items:center;gap:5px;border:1px solid #e0e8e2;background:#f8faf8;border-radius:99px;padding:6px 8px;font-size:8px;color:#5a7065}
.ration-column-toggles input{accent-color:#167c70}
.ration-explorer .data-table{min-width:840px}
.ration-explorer .data-table th button{border:0;background:transparent;padding:0;color:inherit;font:inherit;text-align:inherit}
.ration-explorer .data-table th button:hover{color:#167c70}
.ration-explorer-count{font-size:9px;color:#87958d;margin-left:auto}
.ration-note{font-size:9px;line-height:1.55;color:#819087;margin-top:10px}
.ration-source-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.ration-source-grid p{background:#f7faf7;border-radius:8px;padding:10px;margin:0}
@media(max-width:900px){.ration-grid{grid-template-columns:1fr}.ration-story-six{grid-template-columns:repeat(2,minmax(0,1fr))}}
.district-search-wrap{position:relative;min-width:175px;flex:1}.district-search-wrap input{width:100%;min-width:155px;background:#fbfcfa;border:1px solid #dfe6e1;border-radius:8px;color:var(--ink);font-size:11px;padding:9px 10px}.map-control-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:-3px 0 8px}.map-control-row label{display:flex;align-items:center;gap:8px;font-size:9px;color:#6b7e74}.map-control-row select{max-width:240px;border:1px solid #dce5df;background:#fbfcfa;border-radius:7px;padding:7px 9px;color:#29473e;font-size:10px}
@media(max-width:650px){.ration-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.ration-story-six{grid-template-columns:1fr}.ration-division-grid{grid-template-columns:1fr}.ration-mix-row{grid-template-columns:65px minmax(45px,1fr) 66px;gap:6px}.ration-mix-name{font-size:9px}.ration-mix-total{font-size:8px}.ration-lollipop-row{grid-template-columns:16px 64px minmax(35px,1fr) 60px;gap:5px}.ration-lollipop-value{font-size:8px}.ration-explorer-tools input{min-width:100%}.ration-source-grid{grid-template-columns:1fr}}


/* Health infrastructure dashboard modules */
.health-summary-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 13px}.health-summary-strip>div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:13px 15px;min-width:0}.health-summary-strip span{display:block;font-size:9px;color:#74837b;font-weight:650}.health-summary-strip b{display:block;font:800 25px/1.1 Impact,'Arial Narrow',sans-serif;color:#165f55;margin:5px 0}.health-summary-strip small{font-size:9px;color:#87948c;line-height:1.35}.health-data-quality{display:flex;gap:12px;align-items:flex-start;background:#f5f0e7;border:1px solid #eadcc5;border-radius:10px;padding:11px 13px;margin:0 0 17px;color:#6c5a3d}.health-data-quality strong{font-size:10px;white-space:nowrap}.health-data-quality span{font-size:10px;line-height:1.5}.health-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;margin:0 0 16px;align-items:stretch}.health-grid-wide{grid-template-columns:minmax(0,1.35fr) minmax(290px,.65fr)}.health-grid>.chart-card,.health-grid>.story-card{min-width:0}.health-primary-grid{display:grid;gap:5px}.health-primary-head,.health-primary-row{display:grid;grid-template-columns:95px repeat(3,minmax(0,1fr));gap:9px;align-items:center}.health-primary-head{padding:0 6px 7px;border-bottom:1px solid #e8eee9}.health-primary-head b{font-size:8px;line-height:1.25;color:#718078}.health-primary-row{width:100%;border:1px solid transparent;background:transparent;border-radius:8px;padding:7px 6px;text-align:left;color:var(--ink)}.health-primary-row:hover,.health-primary-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.health-primary-row>strong{font-size:10px}.health-primary-cell{display:grid;grid-template-columns:minmax(20px,1fr) 31px;gap:6px;align-items:center}.health-primary-cell>i{height:8px;background:#edf1ee;border-radius:99px;overflow:hidden}.health-primary-cell>i>b{height:100%;display:block;border-radius:99px;min-width:1px}.health-primary-cell small{font:500 8px 'Geist Mono',monospace;color:#576b61;text-align:right}.health-type-mix{display:grid;gap:5px}.health-type-row{display:grid;grid-template-columns:76px minmax(30px,1fr) 46px;gap:8px;align-items:center;width:100%;border:1px solid transparent;background:transparent;border-radius:7px;padding:6px 4px;text-align:left}.health-type-row:hover,.health-type-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.health-type-row>span{font-size:9px;font-weight:650}.health-type-row>i{height:13px;display:flex;background:#edf1ee;border-radius:99px;overflow:hidden}.health-type-row>i>b{height:100%;min-width:0}.health-type-row>strong{font:500 9px 'Geist Mono',monospace;text-align:right;color:#52665c}.health-footnote{font-size:9px;line-height:1.5;color:#829087;margin:10px 0 0}.health-hospital-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.health-hospital-card{border:1px solid #e5ebe6;border-radius:11px;padding:11px;min-width:0}.health-hospital-head{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;margin-bottom:8px}.health-hospital-head b{font-size:10px}.health-hospital-head span,.health-hospital-card>small{font-size:8px;color:#829087}.health-hospital-card>small{display:block;margin-top:8px}.health-lollipop{display:grid;gap:5px}.health-lollipop-row{display:grid;grid-template-columns:18px 76px minmax(40px,1fr) 42px;gap:7px;align-items:center;width:100%;border:1px solid transparent;background:transparent;border-radius:7px;padding:6px 3px;text-align:left}.health-lollipop-row:hover,.health-lollipop-row.is-selected{background:#f0f6f2;border-color:#d5e7de}.health-lollipop-row>span{font:500 9px 'Geist Mono',monospace;color:#9aa69f}.health-lollipop-row>b{font-size:9px}.health-lollipop-row>i{height:17px;position:relative;background:linear-gradient(90deg,transparent 24.8%,#e8eee9 25%,transparent 25.2%,transparent 49.8%,#e8eee9 50%,transparent 50.2%,transparent 74.8%,#e8eee9 75%,transparent 75.2%)}.health-lollipop-row>i:before{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:#dfe8e2}.health-lollipop-row>i>strong{position:absolute;top:7px;left:0;height:3px;background:#a8c4b7;border-radius:99px}.health-lollipop-row>i>u{position:absolute;top:4px;transform:translateX(-50%);width:9px;height:9px;border-radius:50%;background:#167c70;border:2px solid white;box-shadow:0 0 0 1px #167c70;text-decoration:none}.health-lollipop-row>i>em{position:absolute;top:0;bottom:0;border-left:1px dashed #d49b50}.health-lollipop-row>small{font:500 9px 'Geist Mono',monospace;text-align:right;color:#51675d}.health-scatter-wrap{position:relative;padding:10px 6px 23px 28px}.health-scatter{height:250px;position:relative;border-left:1px solid #cfd9d2;border-bottom:1px solid #cfd9d2;background:linear-gradient(180deg,transparent 49.5%,#edf1ee 50%,transparent 50.5%),linear-gradient(90deg,transparent 49.5%,#edf1ee 50%,transparent 50.5%)}.health-quadrant{position:absolute;z-index:1;color:#87958d;text-transform:uppercase;letter-spacing:.05em;font-size:7px;line-height:1.25;font-weight:750;pointer-events:none}.health-quadrant.q-tl{left:4%;top:4%}.health-quadrant.q-tr{right:4%;top:4%;text-align:right}.health-quadrant.q-bl{left:4%;bottom:4%}.health-quadrant.q-br{right:4%;bottom:4%;text-align:right}.health-median-x,.health-median-y{position:absolute;z-index:1;border-color:#d49b50;border-style:dashed;pointer-events:none;opacity:.85}.health-median-x{left:4%;right:5%;border-top-width:1px;border-top-style:dashed}.health-median-y{top:4%;bottom:5%;border-left-width:1px;border-left-style:dashed}.health-scatter-dot{position:absolute;z-index:2;transform:translate(-50%,50%);border:2px solid white;background:#167c70;border-radius:50%;color:white;font:700 7px Geist,sans-serif;display:grid;place-items:center;padding:0;box-shadow:0 2px 7px #173c3528}.health-scatter-dot:hover,.health-scatter-dot.is-selected{background:#d19445;z-index:4}.health-scatter-y{position:absolute;left:0;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#718078;white-space:nowrap}.health-scatter-x{text-align:center;font-size:9px;color:#718078;margin-top:7px}.health-scatter-note{font-size:8px;color:#8a9890;text-align:center;margin-top:8px}.health-profile-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.health-profile-item,.health-profile-total{border:1px solid #e4ebe5;background:#f8faf8;border-radius:10px;padding:11px;min-width:0}.health-profile-item>span,.health-profile-total>span{display:block;font-size:9px;color:#718078}.health-profile-item>strong,.health-profile-total>strong{display:block;font:800 23px/1.1 Impact,'Arial Narrow',sans-serif;color:#165f55;margin:5px 0}.health-profile-item>small,.health-profile-total>small{display:block;font-size:8px;line-height:1.4;color:#87948c}.health-profile-total{background:#eaf2ed;border-color:#d7e5dc}.health-profile-total>strong{font-size:27px}.health-story-six{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:16px 0}.health-story-six article{background:#fff;border:1px solid #e1e9e2;border-radius:13px;padding:14px;min-width:0}.health-story-six article>span{font:800 25px/1 Impact,'Arial Narrow',sans-serif;color:#9db7a9}.health-story-six h3{font:800 20px/1.05 Impact,'Arial Narrow',sans-serif;margin:7px 0;color:#1a4039}.health-story-six article>b{display:block;font:800 18px/1.2 Impact,'Arial Narrow',sans-serif;color:#167c70;margin:6px 0}.health-story-six p{font-size:9px;line-height:1.5;color:#74837b;margin:0}.health-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}.health-guided .eyebrow{color:#a9d2c4}.health-guided h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0}.health-guided>p{max-width:820px;font-size:12px;line-height:1.6;color:#d9e7df}.health-guided-stat{display:flex;align-items:baseline;gap:12px;border-top:1px solid #45635b;padding-top:10px}.health-guided-stat strong{font:800 26px Impact,'Arial Narrow',sans-serif;color:#e2c18b}.health-guided-stat span{font-size:9px;color:#bfd1c8}.health-guided-progress{height:4px;background:#46635b;border-radius:99px;overflow:hidden;margin:13px 0}.health-guided-progress i{display:block;height:100%;background:#d8b57b}.health-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.health-guided-actions button,.health-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}.health-guided-actions button:disabled{opacity:.4;cursor:not-allowed}.health-guided-actions span,.health-explorer-tools>span{font-size:9px;color:#b9d0c6}.health-explorer{margin:16px 0 20px}.health-explorer-tools{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:8px 0 12px}.health-explorer-tools input,.health-explorer-tools select{border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}.health-explorer-tools input{flex:1;min-width:200px}.health-explorer-tools>span{color:#87958d;margin-left:auto}.health-column-toggles{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 13px}.health-column-toggles label{display:inline-flex;align-items:center;gap:5px;border:1px solid #e0e8e2;background:#f8faf8;border-radius:99px;padding:6px 8px;font-size:8px;color:#5a7065}.health-column-toggles input{accent-color:#167c70}.health-explorer-table .data-table{min-width:940px}.health-explorer .data-table th button{border:0;background:transparent;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer}.health-explorer .data-table th button:hover{color:#167c70}.health-explorer .data-table tfoot{background:#f6f9f6}.health-division-table th small{display:block;font-size:8px;font-weight:500;color:#839188;margin-top:3px}.health-total-row{background:#f0f5f1;font-weight:800}.health-division-detail{margin:0 0 19px}
@media(max-width:980px){.health-grid,.health-grid-wide{grid-template-columns:1fr}.health-summary-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.health-primary-head,.health-primary-row{grid-template-columns:76px repeat(3,minmax(0,1fr));gap:5px}.health-primary-head b{font-size:7px}.health-primary-row>strong{font-size:8px}.health-primary-cell{grid-template-columns:minmax(15px,1fr) 24px;gap:3px}.health-primary-cell small{font-size:7px}.health-hospital-grid{grid-template-columns:1fr}.health-story-six{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.health-summary-strip{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.health-summary-strip>div{padding:10px}.health-summary-strip b{font-size:22px}.health-data-quality{display:block}.health-data-quality span{display:block;margin-top:5px}.health-primary-head,.health-primary-row{grid-template-columns:64px repeat(3,minmax(0,1fr));gap:4px;padding-left:2px;padding-right:2px}.health-primary-head b{font-size:6px}.health-primary-row>strong{font-size:7px}.health-primary-cell{grid-template-columns:minmax(8px,1fr) 20px;gap:2px}.health-primary-cell>i{height:6px}.health-primary-cell small{font-size:6px}.health-type-row{grid-template-columns:62px minmax(24px,1fr) 38px;gap:5px}.health-type-row>span,.health-type-row>strong{font-size:8px}.health-lollipop-row{grid-template-columns:15px 60px minmax(25px,1fr) 38px;gap:5px}.health-lollipop-row>b,.health-lollipop-row>small{font-size:8px}.health-scatter{height:220px}.health-story-six{grid-template-columns:1fr}.health-profile-grid{grid-template-columns:1fr}.health-explorer-tools input{min-width:100%}.health-explorer-tools>span{margin-left:0}}
@media(prefers-reduced-motion:reduce){.health-primary-cell>i>b,.health-type-row>i>b{transition:none!important}}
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

function BarList({ rows, value, label, color = '#167C70', format = (v: number) => fmt(v), selected = '', onPick, limit = 11, ranks = {} }: {
  rows: ChartRow[]; value: (row: ChartRow) => number; label: string; color?: string; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void; limit?: number; ranks?: Record<string, number>;
}) {
  const sorted = rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(b) - value(a)).slice(0, limit);
  const max = Math.max(1, ...sorted.map(value));
  return <div className="bar-list">{sorted.map((row, index) => {
    const v = value(row); const rank = ranks[row.n] ?? index + 1; const message = `${row.n} · ${label}: ${format(v)} · Rank ${rank} of ${Object.keys(ranks).length || sorted.length}`;
    return <button key={row.n} type="button" className={`bar-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={message} data-tip={message} onClick={() => onPick?.(row.n)} aria-pressed={selected === row.n}>
      <span className="bar-rank">{String(rank).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="bar-track"><i style={{ width: `${Math.max(1, (v / max) * 100)}%`, background: color }}/></span><b className="bar-value">{format(v)}</b>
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
  if (/ratio|per phc/i.test(label)) return fmt(value, 1);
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
  const [districtSearch, setDistrictSearch] = useState('');
  const metricLabels = [...ratios.map(([label]) => label), ...cols.map(([, label]) => label)];
  const [metricIndex, setMetricIndex] = useState(() => Math.max(0, metricLabels.findIndex((label) => label === metricDefault)));
  const [mapMetricIndex, setMapMetricIndex] = useState(() => Math.max(0, metricLabels.findIndex((label) => label === map[0])));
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
  const chooseDistrict = (name: string) => { setSelected(name); setDistrictSearch(name); };
  const select = (name: string) => { const next = selected === name ? '' : name; setSelected(next); setDistrictSearch(next); };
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

  const mapMetricConfig = metrics[Math.min(mapMetricIndex, Math.max(0, metrics.length - 1))];
  const mapMetric = mapMetricConfig?.f ?? map[1];
  const mapMetricLabel = mapMetricConfig?.label ?? map[0];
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
        <label><span>Division</span><select value={division} onChange={(event) => { setDivision(event.target.value); setSelected(''); setDistrictSearch(''); setCompare([]); }}><option>All</option><option>Amravati</option><option>Nagpur</option></select></label>
        <label className="district-search-wrap"><span>Search district</span><input list={`district-options-${id}`} value={districtSearch} placeholder="Type a district…" onChange={(event) => { const value = event.target.value; setDistrictSearch(value); const match = rows.find((row) => row.n.toLowerCase() === value.trim().toLowerCase()); setSelected(match?.n ?? ''); }} /><datalist id={`district-options-${id}`}>{rows.map((row) => <option key={row.n} value={row.n}/>)}</datalist></label>
        <label className="wide-filter"><span>Show me</span><select value={metricIndex} onChange={(event) => setMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-${index}`} value={index}>{item.label}</option>)}</select></label>
        <label><span>Ranking</span><select value={ranking} onChange={(event) => setRanking(event.target.value)}><option>All districts</option><option>Top 5</option><option>Bottom 5</option></select></label>
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setDistrictSearch(''); setRanking('All districts'); setCompare([]); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); setMapMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === map[0]))); }}>Reset view</button>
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
          <BarList rows={ranked} value={metric.f} label={metric.label} selected={selected} onPick={select} color={color} format={format} ranks={Object.fromEntries(sorted.map((row, index) => [row.n, index + 1]))}/>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`Select a measure for the map independently of the main ranking. District selection updates the profile and comparison.`}/>
          <div className="map-control-row"><label><span>Map metric</span><select value={mapMetricIndex} onChange={(event) => setMapMetricIndex(Number(event.target.value))}>{metrics.map((item, index) => <option key={`${item.label}-map`} value={index}>{item.label}</option>)}</select></label><span className="unit-tag">{mapMetricLabel}</span></div>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => chooseDistrict(name)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseDistrict(name); } }}>
                <title>{name}: {rows.find((row) => norm(row.n) === norm(name)) ? cleanFormat(mapMetric(rows.find((row) => norm(row.n) === norm(name))!), mapMetricLabel) : 'No data'}</title>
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
        {children({ rows, allRows, sel: selected, pick: chooseDistrict, json })}
      </section>

      <section className="panel compare-panel">
        <div className="compare-heading"><div><span className="eyebrow">05 / SIDE-BY-SIDE</span><h2>Compare districts</h2><p>Select up to three districts to compare the recorded values directly.</p></div><div className="compare-picker">{rows.map((row) => <button key={row.n} type="button" onClick={() => toggleCompare(row.n)} aria-pressed={compare.includes(row.n)}>{row.n}</button>)}</div></div>
        <div className="compare-table-wrap"><table className="data-table"><thead><tr><th>Indicator</th>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => <th key={name}>{name}</th>)}</tr></thead><tbody>{cols.map(([key, label]) => <tr key={key}><td>{label}</td>{(compare.length ? compare : [focus?.n ?? '—']).map((name) => { const row = rows.find((item) => item.n === name); return <td key={name}>{row ? cleanFormat(row.g(key), label) : '—'}</td>; })}</tr>)}</tbody></table></div>
      </section>

      <details className="source-details">
        <summary>Source, coverage and methodology</summary>
        <div className="source-content"><p><b>Source:</b> Economic Survey of Maharashtra 2025–26 · Annexure {json.metadata?.annexure ?? '10.8'} · {json.metadata?.title ?? 'District-wise Health Infrastructure'}</p><p><b>Department:</b> Directorate of Health Services, Government of Maharashtra.</p><p><b>Reporting period:</b> {period}</p><p>{note}</p><p><b>Source file:</b> {json.metadata?.source_file ?? file + '.json'}</p><p><b>Coverage:</b> This dashboard view is limited to the 11 Vidarbha districts in the project map. The source JSON contains {json.validation?.extracted_district_rows ?? 'the stated'} Maharashtra district rows. Missing or null values are displayed as unavailable and are not converted to zero.</p><p><b>Time limitation:</b> This is a single-date snapshot; the source does not provide a prior-period series or population/eligible-household denominator for trend or per-capita coverage calculations.</p><p><b>Source validation:</b> {json.validation ? `${json.validation.extracted_district_rows ?? 'Not stated'} extracted rows; duplicate district keys: ${(json.validation.duplicate_district_keys ?? []).length}; source readiness: ${json.validation.ready_for_dashboard === false ? 'review required' : json.validation.ready_for_dashboard === true ? 'marked ready' : 'not specified'}.` : 'This source file does not include validation metadata.'}</p></div>
      </details>
      <footer className="page-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
    </main>
  );
}



const FACILITIES: Segment[] = [
  { key: 'sub_centres', label: 'Sub-centres', color: '#167C70' },
  { key: 'primary_health_centres', label: 'Primary health centres', color: '#D69A4B' },
  { key: 'dispensaries', label: 'Dispensaries', color: '#638D9A' },
  { key: 'sub_district_hospitals', label: 'Sub-district hospitals', color: '#A8B8A8' },
  { key: 'district_hospitals', label: 'District hospitals', color: '#405E59' },
  { key: 'general_hospitals', label: 'General hospitals', color: '#B7A6C9' },
  { key: 'women_hospitals', label: 'Women hospitals', color: '#C58C70' },
  { key: 'rural_hospitals', label: 'Rural hospitals', color: '#91A58C' },
];

const PRIMARY_KEYS = ['sub_centres', 'primary_health_centres', 'dispensaries'];
const HOSPITAL_KEYS = ['sub_district_hospitals', 'district_hospitals', 'general_hospitals', 'women_hospitals', 'rural_hospitals'];

const sumFields = (row: Row, keys: string[]) => sum(keys.map((key) => row.g(key)));
const listedFacilityCount = (row: Row) => sumFields(row, FACILITIES.map((item) => item.key));
const primaryGroupCount = (row: Row) => sumFields(row, PRIMARY_KEYS);
const hospitalGroupCount = (row: Row) => sumFields(row, HOSPITAL_KEYS);
const safeShare = (part: number, total: number) => Number.isFinite(part) && Number.isFinite(total) && total > 0 ? part / total * 100 : NaN;
const low = <T extends { n: string }>(rows: T[], value: (row: T) => number) => rows.filter((row) => Number.isFinite(value(row))).sort((a, b) => value(a) - value(b))[0];

function HealthPrimaryCareGrid({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const keys = FACILITIES.filter((item) => PRIMARY_KEYS.includes(item.key));
  const max = Math.max(1, ...rows.flatMap((row) => keys.map((item) => row.g(item.key)).filter(Number.isFinite)));
  const sorted = [...rows].sort((a, b) => primaryGroupCount(b) - primaryGroupCount(a));
  return <div className="health-primary-grid">
    <div className="health-primary-head"><b>District</b>{keys.map((item) => <b key={item.key}>{item.label}</b>)}</div>
    {sorted.map((row) => <button key={row.n} type="button" className={`health-primary-row ${selected === row.n ? 'is-selected' : ''}`} onClick={() => onPick(row.n)} aria-pressed={selected === row.n}>
      <strong>{row.n}</strong>
      {keys.map((item) => {
        const value = row.g(item.key);
        const tip = `${row.n} · ${item.label}: ${fmt(value)} facilities`;
        return <span className="health-primary-cell" key={item.key} title={tip} data-tip={tip}><i><b style={{ width: `${Number.isFinite(value) ? value / max * 100 : 0}%`, background: item.color }}/></i><small>{fmt(value)}</small></span>;
      })}
    </button>)}
  </div>;
}

function HealthTypeMix({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const sorted = [...rows].sort((a, b) => listedFacilityCount(b) - listedFacilityCount(a));
  return <>
    <Legend items={FACILITIES.map((item) => ({ label: item.label, color: item.color }))}/>
    <div className="health-type-mix">{sorted.map((row) => {
      const total = listedFacilityCount(row);
      const detail = FACILITIES.map((item) => `${item.label}: ${fmt(row.g(item.key))} (${fmt(safeShare(row.g(item.key), total), 1)}%)`).join(' · ');
      const tip = `${row.n} · Sum of eight listed category counts: ${fmt(total)} · ${detail}`;
      return <button key={row.n} type="button" className={`health-type-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} onClick={() => onPick(row.n)} aria-pressed={selected === row.n}>
        <span>{row.n}</span><i>{FACILITIES.map((item) => <b key={item.key} style={{ width: `${total > 0 ? Math.max(0, row.g(item.key)) / total * 100 : 0}%`, background: item.color }}/>)}</i><strong>{fmt(total)}</strong>
      </button>;
    })}</div>
    <p className="health-footnote">Each bar shows the share of the district's summed counts across the eight listed facility categories. It is a composition of source counts, not a measure of service capacity or access.</p>
  </>;
}

function HealthLollipop({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const values = rows.map((row) => ({ row, value: row.g('sub_centres') / row.g('primary_health_centres') })).filter((item) => Number.isFinite(item.value));
  const ranked = [...values].sort((a, b) => b.value - a.value);
  const max = Math.max(1, ...ranked.map((item) => item.value));
  const med = median(ranked.map((item) => item.value));
  return <div className="health-lollipop">{ranked.map(({ row, value }, index) => {
    const tip = `${row.n} · ${fmt(row.g('sub_centres'))} sub-centres ÷ ${fmt(row.g('primary_health_centres'))} PHCs = ${fmt(value, 2)} sub-centres per PHC · Rank ${index + 1} of ${ranked.length}`;
    return <button key={row.n} type="button" className={`health-lollipop-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} onClick={() => onPick(row.n)} aria-pressed={selected === row.n}>
      <span>{String(index + 1).padStart(2, '0')}</span><b>{row.n}</b><i><em style={{ left: `${med / max * 100}%` }}/><strong style={{ width: `${value / max * 100}%` }}/><u style={{ left: `${value / max * 100}%` }}/></i><small>{fmt(value, 2)}</small>
    </button>;
  })}<div className="panel-foot"><span>Sub-centres per PHC · simple count ratio</span><span>Median {fmt(med, 2)}</span></div></div>;
}

function HealthScatter({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const valid = rows.filter((row) => Number.isFinite(row.g('primary_health_centres')) && Number.isFinite(row.g('sub_centres')));
  const xs = valid.map((row) => row.g('primary_health_centres'));
  const ys = valid.map((row) => row.g('sub_centres'));
  const minX = Math.min(...xs, 0), maxX = Math.max(...xs, 1), minY = Math.min(...ys, 0), maxY = Math.max(...ys, 1);
  const medX = median(xs), medY = median(ys);
  const xLine = 4 + (medX - minX) / (maxX - minX || 1) * 91;
  const yLine = 4 + (medY - minY) / (maxY - minY || 1) * 87;
  const maxDisp = Math.max(1, ...valid.map((row) => row.g('dispensaries')));
  return <div className="health-scatter-wrap"><div className="health-scatter-y">Sub-centres</div><div className="health-scatter">
    <div className="health-quadrant q-tl">More sub-centres<br/>Fewer PHCs</div><div className="health-quadrant q-tr">Higher on both<br/>counts</div><div className="health-quadrant q-bl">Lower on both<br/>counts</div><div className="health-quadrant q-br">More PHCs<br/>Fewer sub-centres</div>
    <i className="health-median-x" style={{ top: `${100 - yLine}%` }}/><i className="health-median-y" style={{ left: `${xLine}%` }}/>
    {valid.map((row) => {
      const left = 4 + (row.g('primary_health_centres') - minX) / (maxX - minX || 1) * 91;
      const bottom = 4 + (row.g('sub_centres') - minY) / (maxY - minY || 1) * 87;
      const size = 10 + Math.sqrt(Math.max(0, row.g('dispensaries')) / maxDisp) * 13;
      const tip = `${row.n} · PHCs: ${fmt(row.g('primary_health_centres'))} · Sub-centres: ${fmt(row.g('sub_centres'))} · Dispensaries (bubble size): ${fmt(row.g('dispensaries'))}`;
      return <button key={row.n} type="button" className={`health-scatter-dot tip-trigger ${selected === row.n ? 'is-selected' : ''}`} style={{ left: `${left}%`, bottom: `${bottom}%`, width: `${size}px`, height: `${size}px` }} title={tip} data-tip={tip} aria-label={tip} onClick={() => onPick(row.n)}>{row.n.slice(0, 1)}</button>;
    })}
  </div><div className="health-scatter-x">Primary health centres</div><div className="health-scatter-note">Bubble size = dispensary count · Dashed guides = Vidarbha medians ({fmt(medX)} PHCs; {fmt(medY)} sub-centres)</div></div>;
}

function HealthDivisionTable({ rows }: { rows: Row[] }) {
  const divisions = ['Amravati', 'Nagpur'].map((name) => {
    const items = rows.filter((row) => DIV[row.n] === name);
    return { name, items, count: items.length, totals: FACILITIES.map((facility) => sum(items.map((row) => row.g(facility.key)))), combined: sum(items.map(listedFacilityCount)) };
  });
  return <div className="compare-table-wrap"><table className="data-table health-division-table"><thead><tr><th>Facility category</th>{divisions.map((item) => <th key={item.name}>{item.name}<small>{item.count} districts</small></th>)}</tr></thead><tbody>
    {FACILITIES.map((facility, index) => <tr key={facility.key}><td>{facility.label}</td>{divisions.map((item) => <td key={item.name}>{fmt(item.totals[index])}</td>)}</tr>)}
    <tr className="health-total-row"><td>Sum across 8 listed categories</td>{divisions.map((item) => <td key={item.name}>{fmt(item.combined)}</td>)}</tr>
    <tr><td>Average per district</td>{divisions.map((item) => <td key={item.name}>{fmt(item.count ? item.combined / item.count : NaN, 1)}</td>)}</tr>
  </tbody></table></div>;
}

function downloadHealthCsv(rows: Row[], keys: string[]) {
  const columns = [...keys, 'listed_facility_sum'];
  const labels: Record<string, string> = Object.fromEntries(FACILITIES.map((item) => [item.key, item.label]));
  labels.listed_facility_sum = 'Sum across eight listed facility categories';
  const quote = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const content = [
    ['District', ...columns.map((key) => labels[key] ?? key)].map(quote).join(','),
    ...rows.map((row) => [row.n, ...keys.map((key) => Number.isFinite(row.g(key)) ? row.g(key) : ''), listedFacilityCount(row)].map(quote).join(',')),
  ].join('\r\n');
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'vidarbha-health-infrastructure-up-to-2025-12.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export default function Page() {
  const cols: [string, string][] = FACILITIES.map((item) => [item.key, item.label]);
  const ratios: [string, (row: Row) => number][] = [
    ['Primary & ambulatory category count (derived sum)', (row) => primaryGroupCount(row)],
    ['Hospital-type category count (derived sum)', (row) => hospitalGroupCount(row)],
    ['Sum across eight listed categories (derived)', (row) => listedFacilityCount(row)],
    ['Sub-centres per PHC (ratio)', (row) => row.g('primary_health_centres') > 0 ? row.g('sub_centres') / row.g('primary_health_centres') : NaN],
    ['Sub-centres share of primary & ambulatory categories (%)', (row) => safeShare(row.g('sub_centres'), primaryGroupCount(row))],
  ];

  const [compositionKey, setCompositionKey] = useState('sub_centres');
  const [storyStep, setStoryStep] = useState(0);
  const [explorerSearch, setExplorerSearch] = useState('');
  const [explorerCategory, setExplorerCategory] = useState('all');
  const [explorerCondition, setExplorerCondition] = useState('all');
  const [visibleColumns, setVisibleColumns] = useState<string[]>(() => FACILITIES.map((item) => item.key));
  const [sortKey, setSortKey] = useState('sub_centres');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const toggleVisibleColumn = (key: string) => setVisibleColumns((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  const changeSort = (key: string) => {
    if (sortKey === key) setSortDirection((current) => current === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDirection('desc'); }
  };

  return <DashboardLayout id="health-infrastructure" period="Up to December 2025" file="district_wise_health_infrastructure_in_state" color="#167C70" metricDefault="Primary health centres"
    note="The source records counts for eight facility types. These are inventory counts, not measures of population coverage, staffing, beds, service quality or adequacy. The statewide extraction contains 35 rows against 36 expected; Brihan Mumbai has dashes for the first three fields, retained as null. All eight fields are populated for the 11 Vidarbha districts shown."
    ratios={ratios} cols={cols} map={['Primary health centres', (row) => row.g('primary_health_centres')]}
    head={(rows) => {
      const count = sum(rows.map(listedFacilityCount));
      const leader = top(rows, listedFacilityCount);
      return `${fmt(count)} combined counts across the eight listed facility categories in ${rows.length} Vidarbha districts. ${leader ? `${leader.n} has the highest sum of listed category counts.` : ''} Select a measure to explore the network by type.`;
    }}>
    {({ rows, allRows, sel, pick, json }) => {
      const totalAcrossTypes = sum(rows.map(listedFacilityCount));
      const primaryCount = sum(rows.map(primaryGroupCount));
      const hospitalCount = sum(rows.map(hospitalGroupCount));
      const subCentres = sum(rows.map((row) => row.g('sub_centres')));
      const phcs = sum(rows.map((row) => row.g('primary_health_centres')));
      const dispensaries = sum(rows.map((row) => row.g('dispensaries')));
      const ruralHospitals = sum(rows.map((row) => row.g('rural_hospitals')));
      const leadingDistrict = top(rows, listedFacilityCount);
      const lowestDistrict = low(rows, listedFacilityCount);
      const topThree = [...rows].sort((a, b) => listedFacilityCount(b) - listedFacilityCount(a)).slice(0, 3);
      const topThreeShare = safeShare(sum(topThree.map(listedFacilityCount)), totalAcrossTypes);
      const leadingFacility = [...FACILITIES].map((facility) => ({ ...facility, total: sum(rows.map((row) => row.g(facility.key))) })).sort((a, b) => b.total - a.total)[0];
      const ruralShareOfHospitalTypes = safeShare(ruralHospitals, hospitalCount);
      const selectedCategory = FACILITIES.find((item) => item.key === compositionKey) ?? FACILITIES[0];
      const selectedRow = rows.find((row) => row.n === sel) ?? leadingDistrict ?? rows[0];

      const guidedSteps = [
        { title: 'Start with the listed inventory', copy: 'This opening figure adds the counts in all eight columns for the districts currently in view. It is a sum of reported category counts, not a measure of beds, staffing, patient capacity or access.', stat: fmt(totalAcrossTypes), label: 'Combined counts across eight listed types' },
        { title: 'The listed counts are concentrated in three categories', copy: 'Sub-centres, primary health centres and dispensaries make up the largest part of the recorded inventory. This grouping is used here for exploration and is not presented as a formal classification from the source.', stat: `${fmt(safeShare(primaryCount, totalAcrossTypes), 1)}%`, label: 'Share represented by the three selected categories' },
        { title: 'Sub-centres and PHCs vary by district', copy: 'Compare the two counts together. The scatter plot places districts against the Vidarbha medians; bubble size adds dispensary counts. None of these counts is adjusted for population or geography.', stat: `${fmt(subCentres)} / ${fmt(phcs)}`, label: 'Sub-centres / primary health centres' },
        { title: 'Hospital-type counts are a smaller part of this inventory', copy: 'The five hospital-type columns total separately from the three primary and ambulatory categories. Rural hospitals are the largest of those five source columns in this view.', stat: `${fmt(ruralHospitals)} · ${fmt(ruralShareOfHospitalTypes, 1)}%`, label: 'Rural hospitals / share of hospital-type category counts' },
        { title: 'District totals are uneven', copy: 'The sum of the eight listed categories differs across districts. The three highest district sums account for the displayed share, but this is not a ranking of healthcare need or performance.', stat: `${fmt(topThreeShare, 1)}%`, label: 'Top three districts’ share of summed category counts' },
        { title: 'Read the data limits before drawing conclusions', copy: 'The statewide extraction has one fewer district row than expected. The 11 Vidarbha rows contain all eight values; nulls elsewhere are retained as unavailable. Population, beds, staffing and service-use denominators are not supplied.', stat: '11 / 11', label: 'Vidarbha district rows with all eight fields' },
      ];
      const story = guidedSteps[Math.min(storyStep, guidedSteps.length - 1)];

      const explorerRows = rows
        .filter((row) => row.n.toLowerCase().includes(explorerSearch.trim().toLowerCase()))
        .filter((row) => explorerCategory === 'all' || (explorerCondition === 'positive' ? row.g(explorerCategory) > 0 : explorerCondition === 'zero' ? row.g(explorerCategory) === 0 : explorerCondition === 'missing' ? !Number.isFinite(row.g(explorerCategory)) : true))
        .sort((a, b) => {
          const av = sortKey === 'listed_facility_sum' ? listedFacilityCount(a) : a.g(sortKey);
          const bv = sortKey === 'listed_facility_sum' ? listedFacilityCount(b) : b.g(sortKey);
          return sortDirection === 'asc' ? av - bv : bv - av;
        });

      const categoryRanks = [...rows].filter((row) => Number.isFinite(row.g(compositionKey))).sort((a, b) => b.g(compositionKey) - a.g(compositionKey));
      const categoryLeader = categoryRanks[0];
      const categoryLast = categoryRanks[categoryRanks.length - 1];

      return <>
        <div className="health-summary-strip">
          <div><span>All listed categories</span><b>{fmt(totalAcrossTypes)}</b><small>Sum of eight source columns</small></div>
          <div><span>Primary & ambulatory grouping</span><b>{fmt(primaryCount)}</b><small>Sub-centres + PHCs + dispensaries</small></div>
          <div><span>Hospital-type grouping</span><b>{fmt(hospitalCount)}</b><small>Sum of five hospital columns</small></div>
          <div><span>Sub-centres per PHC</span><b>{fmt(phcs ? subCentres / phcs : NaN, 2)}</b><small>Simple regional count ratio</small></div>
        </div>

        <div className="health-data-quality" role="note">
          <strong>Data quality note</strong>
          <span>Statewide extraction: {json.validation?.extracted_district_rows ?? 35} of {json.validation?.expected_district_rows ?? 36} expected district rows. All 11 Vidarbha districts have values in all eight fields. Brihan Mumbai dashes remain null; they are not converted to zero.</span>
        </div>

        <section className="health-grid health-grid-wide">
          <ChartCard eyebrow="A / PRIMARY & AMBULATORY NETWORK" title="How are the first three facility counts distributed?" description="Each district is compared across sub-centres, primary health centres and dispensaries using one shared count scale. Select a row to sync the map and profile.">
            <HealthPrimaryCareGrid rows={rows} selected={sel} onPick={pick}/>
            <div className="panel-foot"><span>Shared count scale across all three categories</span><span>Districts sorted by combined count of these three columns</span></div>
          </ChartCard>
          <StoryCard eyebrow="READ THE PRIMARY NETWORK" title="More units do not automatically mean better access" note="A fair access assessment also needs population, settlement patterns, travel time, health-worker availability, operating status and service volume. Those fields are not in this dataset.">
            <p>The current view records <strong>{fmt(subCentres)}</strong> sub-centres, <strong>{fmt(phcs)}</strong> primary health centres and <strong>{fmt(dispensaries)}</strong> dispensaries.</p>
            <p><strong>{top(rows, (row) => row.g('sub_centres'))?.n ?? '—'}</strong> has the highest sub-centre count, while <strong>{top(rows, (row) => row.g('primary_health_centres'))?.n ?? '—'}</strong> has the highest PHC count.</p>
            <p>The three columns are shown side by side rather than merged into a single score.</p>
          </StoryCard>
        </section>

        <section className="health-grid">
          <ChartCard eyebrow="B / CATEGORY SHARE" title="What does each district’s facility mix look like?" description="The bars show the share of the sum across eight listed source categories. Select a district to view its detailed counts.">
            <HealthTypeMix rows={rows} selected={sel} onPick={pick}/>
          </ChartCard>
          <ChartCard eyebrow="C / FACILITY-TYPE RANKING" title={`Where are ${selectedCategory.label.toLowerCase()} recorded?`} description="Choose any of the eight facility types. The ranking uses the source count, not a per-capita or capacity measure.">
            <div className="metric-switch" role="group" aria-label="Choose facility type">{FACILITIES.map((item) => <button key={item.key} type="button" onClick={() => setCompositionKey(item.key)} aria-pressed={compositionKey === item.key}>{item.label}</button>)}</div>
            <BarList rows={rows} value={(row) => row.g(compositionKey)} label={selectedCategory.label} selected={sel} onPick={pick} color={selectedCategory.color} format={(value) => fmt(value)} ranks={Object.fromEntries(categoryRanks.map((row, index) => [row.n, index + 1]))}/>
            <div className="panel-foot"><span>{categoryLeader?.n ?? '—'} highest · {fmt(categoryLeader?.g(compositionKey) ?? NaN)}</span><span>{categoryLast?.n ?? '—'} lowest · {fmt(categoryLast?.g(compositionKey) ?? NaN)}</span></div>
          </ChartCard>
        </section>

        <section className="health-grid">
          <ChartCard eyebrow="D / HOSPITAL-TYPE INVENTORY" title="A closer look at the five hospital columns" description="These small multiples keep unlike hospital categories separate, so rare categories remain visible rather than disappearing on a common scale.">
            <div className="health-hospital-grid">{FACILITIES.filter((item) => HOSPITAL_KEYS.includes(item.key)).map((item) => {
              const values = rows.map((row) => row.g(item.key));
              const zeroCount = values.filter((value) => value === 0).length;
              return <div className="health-hospital-card" key={item.key}><div className="health-hospital-head"><b>{item.label}</b><span>{fmt(sum(values))} total</span></div><BarList rows={rows} value={(row) => row.g(item.key)} label={item.label} color={item.color} selected={sel} onPick={pick} limit={11} format={(value) => fmt(value)}/><small>{zeroCount} of {rows.length} districts record zero in this column.</small></div>;
            })}</div>
          </ChartCard>
          <ChartCard eyebrow="E / STRUCTURAL RATIO" title="How many sub-centres are recorded per PHC?" description="A count ratio that helps describe the relative size of two facility categories. It is not a staffing, workload or service standard.">
            <HealthLollipop rows={rows} selected={sel} onPick={pick}/>
            <p className="health-footnote">The ratio is calculated as sub-centres divided by primary health centres for each district. No benchmark or adequacy threshold is implied.</p>
          </ChartCard>
        </section>

        <section className="health-grid">
          <ChartCard eyebrow="F / DISTRICT RELATIONSHIP" title="Do districts with more PHCs also have more sub-centres?" description="Each point is a district. Dashed lines show the medians of the 11 districts; bubble size represents dispensary count.">
            <HealthScatter rows={rows} selected={sel} onPick={pick}/>
          </ChartCard>
          <ChartCard eyebrow="G / DIVISION LENS" title="How do Amravati and Nagpur divisions compare?" description="Totals reflect the different numbers of districts in each division. The average per district is included as a simple unweighted comparison.">
            <HealthDivisionTable rows={allRows}/>
            <p className="health-footnote">Division figures use all 11 Vidarbha districts, independent of the active division filter. Counts are not adjusted for population, area or healthcare demand.</p>
          </ChartCard>
        </section>

        <section className="health-grid">
          <ChartCard eyebrow="H / SELECTED DISTRICT PROFILE" title={`${selectedRow?.n ?? 'District'}: all eight recorded facility types`} description="Source counts for the selected district. Shares are calculated against the sum of the eight listed category counts for this district.">
            {selectedRow ? <div className="health-profile-grid">{FACILITIES.map((item) => {
              const value = selectedRow.g(item.key);
              const share = safeShare(value, listedFacilityCount(selectedRow));
              const rank = [...allRows].sort((a, b) => b.g(item.key) - a.g(item.key)).findIndex((row) => row.n === selectedRow.n) + 1;
              return <div className="health-profile-item" key={item.key}><span>{item.label}</span><strong>{fmt(value)}</strong><small>{fmt(share, 1)}% of district’s summed listed counts · Rank {rank} / 11</small></div>;
            })}<div className="health-profile-total"><span>Sum across eight listed categories</span><strong>{fmt(listedFacilityCount(selectedRow))}</strong><small>Derived from source columns; not a capacity or access score.</small></div></div> : <p>No district selected.</p>}
          </ChartCard>
          <StoryCard eyebrow="WHAT THE DATA SAYS" title="The district pattern is not a service-access ranking" note="Do not interpret the largest inventory as the best-served district or the smallest as the worst-served. Population, geography, staffing, bed strength and facility functionality are not included.">
            <p><strong>{leadingDistrict?.n ?? '—'}</strong> has the highest sum across eight listed categories at <strong>{fmt(leadingDistrict ? listedFacilityCount(leadingDistrict) : NaN)}</strong>.</p>
            <p><strong>{lowestDistrict?.n ?? '—'}</strong> has the lowest such sum at <strong>{fmt(lowestDistrict ? listedFacilityCount(lowestDistrict) : NaN)}</strong>.</p>
            <p>The leading source category across the current view is <strong>{leadingFacility?.label ?? '—'}</strong>, with <strong>{fmt(leadingFacility?.total ?? NaN)}</strong> recorded counts.</p>
          </StoryCard>
        </section>

        <section className="health-story-six" aria-label="Six key health infrastructure observations">
          <article><span>01</span><h3>Inventory</h3><b>{fmt(totalAcrossTypes)}</b><p>Sum of counts across the eight categories listed in the source.</p></article>
          <article><span>02</span><h3>Primary & ambulatory grouping</h3><b>{fmt(primaryCount)} · {fmt(safeShare(primaryCount, totalAcrossTypes), 1)}%</b><p>Dashboard grouping of sub-centres, PHCs and dispensaries.</p></article>
          <article><span>03</span><h3>Sub-centre leader</h3><b>{top(rows, (row) => row.g('sub_centres'))?.n ?? '—'} · {fmt(top(rows, (row) => row.g('sub_centres'))?.g('sub_centres') ?? NaN)}</b><p>Highest recorded sub-centre count in the current view.</p></article>
          <article><span>04</span><h3>PHC leader</h3><b>{top(rows, (row) => row.g('primary_health_centres'))?.n ?? '—'} · {fmt(top(rows, (row) => row.g('primary_health_centres'))?.g('primary_health_centres') ?? NaN)}</b><p>Highest recorded primary health centre count.</p></article>
          <article><span>05</span><h3>Hospital-type grouping</h3><b>{fmt(hospitalCount)}</b><p>Sum of five hospital-type source columns; rural hospitals are the largest column.</p></article>
          <article><span>06</span><h3>Coverage check</h3><b>11 / 11</b><p>All Vidarbha district rows have all eight fields; statewide extraction is 35 / 36 expected.</p></article>
        </section>

        <section className="health-guided" aria-label="Guided health infrastructure story">
          <span className="eyebrow">GUIDED STORY · {String(storyStep + 1).padStart(2, '0')} / 06</span>
          <h3>{story.title}</h3>
          <p>{story.copy}</p>
          <div className="health-guided-stat"><strong>{story.stat}</strong><span>{story.label}</span></div>
          <div className="health-guided-progress"><i style={{ width: `${(storyStep + 1) / guidedSteps.length * 100}%` }}/></div>
          <div className="health-guided-actions"><button type="button" onClick={() => setStoryStep((step) => Math.max(0, step - 1))} disabled={storyStep === 0}>Previous</button><span>Step {storyStep + 1} of {guidedSteps.length}</span><button type="button" onClick={() => setStoryStep((step) => Math.min(guidedSteps.length - 1, step + 1))} disabled={storyStep === guidedSteps.length - 1}>Next insight</button></div>
        </section>

        <section className="chart-card health-explorer">
          <SectionHeading eyebrow="I / FULL DATA EXPLORER" title="Inspect all district records" description="Search by district, filter for positive or zero values in a facility type, choose the columns to display, sort any column and export the visible rows."/>
          <div className="health-explorer-tools">
            <input type="search" placeholder="Search a district…" value={explorerSearch} onChange={(event) => setExplorerSearch(event.target.value)} aria-label="Search district records"/>
            <select value={explorerCategory} onChange={(event) => { setExplorerCategory(event.target.value); setExplorerCondition('all'); }} aria-label="Facility type filter"><option value="all">All facility types</option>{FACILITIES.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select>
            <select value={explorerCondition} onChange={(event) => setExplorerCondition(event.target.value)} disabled={explorerCategory === 'all'} aria-label="Facility count filter"><option value="all">Any recorded count</option><option value="positive">Positive only</option><option value="zero">Zero only</option><option value="missing">Missing only</option></select>
            <button type="button" onClick={() => downloadHealthCsv(explorerRows, visibleColumns)}>Download CSV</button>
            <span>{explorerRows.length} of {rows.length} districts</span>
          </div>
          <div className="health-column-toggles" aria-label="Choose visible facility categories">{FACILITIES.map((item) => <label key={item.key}><input type="checkbox" checked={visibleColumns.includes(item.key)} onChange={() => toggleVisibleColumn(item.key)}/>{item.label}</label>)}</div>
          <div className="compare-table-wrap health-explorer-table"><table className="data-table">
            <thead><tr><th scope="col">District</th>{FACILITIES.filter((item) => visibleColumns.includes(item.key)).map((item) => <th scope="col" key={item.key}><button type="button" onClick={() => changeSort(item.key)}>{item.label}<span className="sort-indicator">{sortKey === item.key ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</span></button></th>)}<th scope="col"><button type="button" onClick={() => changeSort('listed_facility_sum')}>Sum of listed counts<span className="sort-indicator">{sortKey === 'listed_facility_sum' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</span></button></th></tr></thead>
            <tbody>{explorerRows.map((row) => <tr key={row.n}><td>{row.n}</td>{FACILITIES.filter((item) => visibleColumns.includes(item.key)).map((item) => <td key={item.key}>{fmt(row.g(item.key))}</td>)}<td><strong>{fmt(listedFacilityCount(row))}</strong></td></tr>)}{!explorerRows.length && <tr><td colSpan={visibleColumns.length + 2}>No districts match the current filters.</td></tr>}</tbody>
            <tfoot><tr><th>Visible sum</th>{FACILITIES.filter((item) => visibleColumns.includes(item.key)).map((item) => <th key={item.key}>{fmt(sum(explorerRows.map((row) => row.g(item.key))))}</th>)}<th>{fmt(sum(explorerRows.map(listedFacilityCount)))}</th></tr></tfoot>
          </table></div>
          <p className="health-footnote">The CSV contains the currently filtered districts, selected source columns and the derived sum across all eight source categories. Original source values are not changed. A null is exported as a blank cell; an explicit zero remains 0.</p>
        </section>

        <section className="panel health-division-detail">
          <div className="compare-heading"><div><span className="eyebrow">J / DIVISIONAL DETAIL</span><h2>Facility mix by division</h2><p>Compare recorded category counts across the five Amravati-division districts and six Nagpur-division districts.</p></div></div>
          <HealthDivisionTable rows={allRows}/>
          <p className="health-footnote">The division table uses all 11 Vidarbha districts even when the main dashboard is filtered to one division. A larger total may reflect a larger district population, area or administrative footprint; those denominators are not included here.</p>
        </section>
      </>;
    }}
  </DashboardLayout>;
}
