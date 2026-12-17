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

/* Human development historical-series modules */
.hdi-map-control{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:-4px 0 8px;flex-wrap:wrap}
.hdi-map-control label{display:flex;align-items:center;gap:7px;font-size:9px;color:#64776d}
.hdi-map-control select,.hdi-explorer-toolbar input,.hdi-explorer-toolbar select{border:1px solid #dce5df;background:#fbfcfa;color:#29483e;border-radius:8px;padding:8px 10px;font-size:10px}
.hdi-map-control select{max-width:280px}
.hdi-period-strip{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.hdi-period-strip span{border:1px solid #e1e9e3;border-radius:99px;background:#f7faf7;color:#60746a;padding:6px 9px;font-size:8px}
.hdi-warning{display:flex;gap:11px;align-items:flex-start;border:1px solid #eadfc9;background:#fbf7ef;border-radius:12px;padding:12px 14px;margin:0 0 16px;color:#6d5a3e}
.hdi-warning b{display:block;font-size:10px;margin-bottom:3px;color:#594629}
.hdi-warning p{font-size:9px;line-height:1.5;margin:0}
.hdi-lollipop-list{display:grid;gap:3px}
.hdi-lollipop-row{display:grid;grid-template-columns:22px 92px minmax(60px,1fr) 76px;gap:9px;align-items:center;width:100%;padding:6px 5px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left;color:var(--ink)}
.hdi-lollipop-row:hover,.hdi-lollipop-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.hdi-lollipop-rank{font:500 9px 'Geist Mono',monospace;color:#9aa69f}
.hdi-lollipop-name{font-size:10px;font-weight:700;white-space:nowrap}
.hdi-lollipop-track{height:17px;position:relative;background:linear-gradient(90deg,transparent 24.8%,#e8eee9 25%,transparent 25.2%,transparent 49.8%,#e8eee9 50%,transparent 50.2%,transparent 74.8%,#e8eee9 75%,transparent 75.2%)}
.hdi-lollipop-track:before{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:#dfe8e2}
.hdi-lollipop-track i{position:absolute;left:0;top:7px;height:3px;border-radius:9px;background:#9bbdaf}
.hdi-lollipop-track i:after{content:"";position:absolute;right:-5px;top:-3px;width:9px;height:9px;border-radius:50%;background:#167c70;border:2px solid #fff;box-shadow:0 0 0 1px #167c70}
.hdi-lollipop-value{font:500 9px 'Geist Mono',monospace;text-align:right;color:#40584e;white-space:nowrap}
.hdi-chart-axis{display:flex;justify-content:space-between;margin:4px 80px 0 123px;font-size:8px;color:#98a59d}
.hdi-paired-list{display:grid;gap:4px}
.hdi-paired-row{display:grid;grid-template-columns:88px minmax(80px,1fr) 110px;gap:9px;align-items:center;width:100%;padding:6px 5px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left}
.hdi-paired-row:hover,.hdi-paired-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.hdi-paired-name{font-size:10px;font-weight:700}
.hdi-paired-tracks{display:grid;gap:4px}
.hdi-paired-tracks i{height:7px;border-radius:99px;background:#edf1ee;overflow:hidden}
.hdi-paired-tracks b{display:block;height:100%;border-radius:99px;background:#167c70}
.hdi-paired-tracks i:nth-child(2) b{background:#d69a4b}
.hdi-paired-values{display:grid;gap:3px;text-align:right;font:500 8px 'Geist Mono',monospace;color:#52675d}
.hdi-scatter-area{height:285px;position:relative;border-left:1px solid #ccd8d0;border-bottom:1px solid #ccd8d0;background:linear-gradient(180deg,transparent 49.6%,#e8eee9 50%,transparent 50.4%),linear-gradient(90deg,transparent 49.6%,#e8eee9 50%,transparent 50.4%)}
.hdi-scatter-median-x,.hdi-scatter-median-y{position:absolute;z-index:1;border-color:#d49b50;border-style:dashed;pointer-events:none;opacity:.85}
.hdi-scatter-median-x{left:3%;right:3%;border-top:1px dashed #d49b50}
.hdi-scatter-median-y{top:3%;bottom:3%;border-left:1px dashed #d49b50}
.hdi-scatter-point{position:absolute;z-index:3;transform:translate(-50%,50%);width:13px;height:13px;border:2px solid #fff;border-radius:50%;background:#167c70;box-shadow:0 1px 7px #173c3530;padding:0}
.hdi-scatter-point:hover,.hdi-scatter-point.is-selected{background:#d19445;transform:translate(-50%,50%) scale(1.4)}
.hdi-quadrant{position:absolute;z-index:2;max-width:45%;font-size:7px;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;font-weight:800;color:#8a9990;pointer-events:none}
.hdi-quadrant.q1{right:3%;top:3%;text-align:right}.hdi-quadrant.q2{left:3%;top:3%}.hdi-quadrant.q3{left:3%;bottom:3%}.hdi-quadrant.q4{right:3%;bottom:3%;text-align:right}
.hdi-scatter-x-label{text-align:center;font-size:9px;color:#708078;margin-top:8px}
.hdi-scatter-y-label{position:absolute;left:-4px;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font-size:9px;color:#708078;white-space:nowrap}
.hdi-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:12px 0 18px}
.hdi-story-module{border:1px solid #e0e9e2;border-radius:13px;background:#fff;padding:15px;min-width:0}
.hdi-story-module>span{font:800 28px/1 Impact,'Arial Narrow',sans-serif;color:#a2b9ac}
.hdi-story-module h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0;color:#1c4039}
.hdi-story-module p{font-size:9px;line-height:1.55;color:#6b7d73;margin:0}
.hdi-story-module strong{display:block;font:800 21px Impact,'Arial Narrow',sans-serif;color:#167c70;margin:8px 0 5px}
.hdi-guide{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 18px}
.hdi-guide .eyebrow{color:#a8d3c5}.hdi-guide h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0}
.hdi-guide p{font-size:11px;line-height:1.6;color:#dce9e1;max-width:850px;margin:0}
.hdi-guide-progress{height:4px;background:#45635b;border-radius:99px;overflow:hidden;margin:13px 0}
.hdi-guide-progress i{height:100%;display:block;background:#d8b57b;transition:width .25s}
.hdi-guide-actions{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.hdi-guide-actions button,.hdi-download{border:1px solid #f7fbf7;background:#f7fbf7;color:#183f39;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:800}
.hdi-guide-actions button:disabled{opacity:.45;cursor:not-allowed}.hdi-guide-actions small{font-size:8px;color:#bfd3c8}
.hdi-division-table{width:100%;border-collapse:collapse;font-size:9px}.hdi-division-table th,.hdi-division-table td{padding:9px 8px;border-bottom:1px solid #e8ede9;text-align:right;white-space:nowrap}.hdi-division-table th{background:#f7f9f7;color:#718078;font-size:8px}.hdi-division-table td:first-child,.hdi-division-table th:first-child{text-align:left;font-weight:700}
.hdi-explorer{margin:16px 0 20px}.hdi-explorer-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 11px}
.hdi-explorer-toolbar input[type=search]{min-width:190px;flex:1}.hdi-explorer-toolbar select{min-width:150px}
.hdi-filter-pills{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 12px}
.hdi-filter-pills button{border:1px solid #dce5df;background:#fff;color:#596d63;border-radius:99px;padding:6px 9px;font-size:8px}
.hdi-filter-pills button[aria-pressed=true]{background:#173e39;color:#fff;border-color:#173e39}
.hdi-explorer-count{font-size:8px;color:#8a9890;margin-left:auto}
.hdi-sort-button{border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer}
.hdi-sort-button:hover{color:#167c70}.hdi-sort-mark{color:#167c70;padding-left:3px}
.hdi-data-table{min-width:760px}.hdi-data-table th:first-child,.hdi-data-table td:first-child{text-align:left}
.hdi-source-note{font-size:9px;line-height:1.55;color:#819087;margin-top:10px}
@media(max-width:900px){.hdi-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.hdi-story-grid{grid-template-columns:1fr}.hdi-lollipop-row{grid-template-columns:17px 68px minmax(35px,1fr) 65px;gap:5px;padding:5px 2px}.hdi-lollipop-name{font-size:9px}.hdi-lollipop-value{font-size:8px}.hdi-chart-axis{margin-left:90px;margin-right:65px}.hdi-paired-row{grid-template-columns:65px minmax(35px,1fr) 72px;gap:6px}.hdi-paired-name{font-size:9px}.hdi-paired-values{font-size:7px}.hdi-scatter-area{height:220px}.hdi-explorer-toolbar input[type=search]{min-width:100%}.hdi-map-control{justify-content:flex-start}.hdi-map-control label{width:100%;justify-content:space-between}.hdi-map-control select{max-width:65%}}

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



type Row = DistrictRow;
type Ctx = { rows: Row[]; sel: string; pick: (name: string) => void; json: any };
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
  if (/₹|rupee|emolument|gva|per capita district domestic product|pcddp/i.test(label)) return `₹${fmt(value)}`;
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
  const [mapMetricLabel, setMapMetricLabel] = useState(map[0]);
  const [ranking, setRanking] = useState('All districts');
  const [compare, setCompare] = useState<string[]>([]);

  const records = (json?.important_indicators ?? json?.data ?? []) as any[];
  const metrics: MetricConfig[] = useMemo(() => [
    ...ratios.map(([label, f]) => ({ label, f })),
    ...cols.map(([key, label]) => ({ label, key, f: (row: Row) => row.g(key) })),
  ], [cols, ratios]);
  const rows = useMemo(() => DISTRICTS
    .filter((name) => division === 'All' || DIV[name] === division)
    .map((name) => toRow(findDistrictRecord(records, name), name)), [records, division]);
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

  const activeMapMetric = metrics.find((item) => item.label === mapMetricLabel) ?? metrics.find((item) => item.label === map[0]);
  const mapMetric = activeMapMetric?.f ?? map[1];
  const mapMetricTitle = activeMapMetric?.label ?? map[0];
  const mapFormat = (value: number) => cleanFormat(value, mapMetricTitle);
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
  const selectedMetrics = focus ? cols.slice(0, 5).map(([key, label]) => ({ label, value: focus.g(key) })) : [];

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
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setRanking('All districts'); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); setMapMetricLabel(map[0]); }}>Reset view</button>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded by ${mapMetricTitle.toLowerCase()}. Select a district to update its profile and comparisons.`}/>
          <div className="hdi-map-control"><label><span>Map colour</span><select value={mapMetricLabel} onChange={(event) => setMapMetricLabel(event.target.value)}>{metrics.map((item) => <option key={item.label} value={item.label}>{item.label}</option>)}</select></label></div>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => setSelected(name)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(name); } }}>
                <title>{name}: {rows.find((row) => row.n === name) ? mapFormat(mapMetric(rows.find((row) => row.n === name)!)) : 'No data'}</title>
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
        {children({ rows, sel: selected, pick: (name) => setSelected(name), json })}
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


type HdiMetricKey = 'hdi_2011' | 'total_literacy_rate_2011' | 'gross_enrolment_ratio_2011_12' | 'infant_mortality_rate_2007_08' | 'pcddp_constant_price_1999_2000';

const HDI_COLUMNS: { key: HdiMetricKey; label: string; period: string; group: 'HDI' | 'Education' | 'Health' | 'Income'; unit: string }[] = [
  { key: 'hdi_2011', label: 'HDI', period: '2011', group: 'HDI', unit: 'Index (0–1)' },
  { key: 'total_literacy_rate_2011', label: 'Literacy rate', period: '2011', group: 'Education', unit: '%' },
  { key: 'gross_enrolment_ratio_2011_12', label: 'Gross enrolment ratio', period: '2011–12', group: 'Education', unit: '%' },
  { key: 'infant_mortality_rate_2007_08', label: 'Infant mortality rate', period: '2007–08', group: 'Health', unit: 'Per 1,000 live births' },
  { key: 'pcddp_constant_price_1999_2000', label: 'Per-capita district domestic product', period: '1999–2000 prices', group: 'Income', unit: '₹' },
];

function hdiFmt(key: HdiMetricKey, value: number) {
  if (!Number.isFinite(value)) return '—';
  if (key === 'hdi_2011') return fmt(value, 3);
  if (key === 'total_literacy_rate_2011' || key === 'gross_enrolment_ratio_2011_12') return `${fmt(value, 1)}%`;
  if (key === 'pcddp_constant_price_1999_2000') return `₹${fmt(value)}`;
  return fmt(value, 0);
}

function HdiLollipop({ rows, metric, label, selected, onPick, order = 'desc' }: {
  rows: Row[]; metric: HdiMetricKey; label: string; selected: string; onPick: (name: string) => void; order?: 'asc' | 'desc';
}) {
  const valid = rows.filter((row) => Number.isFinite(row.g(metric))).sort((a, b) => order === 'asc' ? a.g(metric) - b.g(metric) : b.g(metric) - a.g(metric));
  const max = Math.max(1, ...valid.map((row) => row.g(metric)));
  return <div className="hdi-lollipop-list">{valid.map((row, index) => {
    const value = row.g(metric);
    const tip = `${row.n} · ${label}: ${hdiFmt(metric, value)} · Rank ${index + 1} of ${valid.length} ${order === 'asc' ? '(lower to higher)' : '(higher to lower)'}`;
    return <button type="button" key={row.n} className={`hdi-lollipop-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} aria-label={tip} aria-pressed={selected === row.n} onClick={() => onPick(row.n)}>
      <span className="hdi-lollipop-rank">{String(index + 1).padStart(2, '0')}</span><span className="hdi-lollipop-name">{row.n}</span><span className="hdi-lollipop-track"><i style={{ width: `${Math.max(1, value / max * 100)}%` }}/></span><b className="hdi-lollipop-value">{hdiFmt(metric, value)}</b>
    </button>;
  })}</div>;
}

function HdiScatter({ rows, xKey, yKey, xLabel, yLabel, selected, onPick }: {
  rows: Row[]; xKey: HdiMetricKey; yKey: HdiMetricKey; xLabel: string; yLabel: string; selected: string; onPick: (name: string) => void;
}) {
  const valid = rows.filter((row) => Number.isFinite(row.g(xKey)) && Number.isFinite(row.g(yKey)));
  const xs = valid.map((row) => row.g(xKey));
  const ys = valid.map((row) => row.g(yKey));
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const medX = median(xs), medY = median(ys);
  const xLine = 3 + (medX - minX) / (maxX - minX || 1) * 94;
  const yLineFromTop = 3 + (maxY - medY) / (maxY - minY || 1) * 94;
  return <div className="scatter-wrap"><div className="hdi-scatter-y-label">{yLabel}</div><div className="hdi-scatter-area">
    <div className="hdi-scatter-median-x" style={{ top: `${yLineFromTop}%` }}/><div className="hdi-scatter-median-y" style={{ left: `${xLine}%` }}/>
    <span className="hdi-quadrant q1">Above both medians</span><span className="hdi-quadrant q2">Lower {xLabel.toLowerCase()}<br/>Above-median {yLabel.toLowerCase()}</span><span className="hdi-quadrant q3">Below both medians</span><span className="hdi-quadrant q4">Higher {xLabel.toLowerCase()}<br/>Below-median {yLabel.toLowerCase()}</span>
    {valid.map((row) => {
      const left = 3 + (row.g(xKey) - minX) / (maxX - minX || 1) * 94;
      const bottom = 3 + (row.g(yKey) - minY) / (maxY - minY || 1) * 94;
      const message = `${row.n} · ${xLabel}: ${hdiFmt(xKey, row.g(xKey))} · ${yLabel}: ${hdiFmt(yKey, row.g(yKey))}`;
      return <button key={row.n} type="button" className={`hdi-scatter-point tip-trigger ${selected === row.n ? 'is-selected' : ''}`} style={{ left: `${left}%`, bottom: `${bottom}%` }} title={message} data-tip={message} aria-label={message} onClick={() => onPick(row.n)}/>;
    })}
  </div><div className="hdi-scatter-x-label">{xLabel}</div><div className="chart-axis-note"><span>Dashed lines = Vidarbha medians</span><span>{valid.length} districts</span></div></div>;
}

function HdiPairedBars({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const max = 100;
  return <><Legend items={[{ label: 'Literacy · 2011', color: '#167c70' }, { label: 'Gross enrolment · 2011–12', color: '#d69a4b' }]}/><div className="hdi-paired-list">{[...rows].sort((a, b) => b.g('total_literacy_rate_2011') - a.g('total_literacy_rate_2011')).map((row) => {
    const literacy = row.g('total_literacy_rate_2011'), enrolment = row.g('gross_enrolment_ratio_2011_12');
    const tip = `${row.n} · Literacy 2011: ${hdiFmt('total_literacy_rate_2011', literacy)} · Gross enrolment 2011–12: ${hdiFmt('gross_enrolment_ratio_2011_12', enrolment)}. Different reference periods; this is not a change chart.`;
    return <button key={row.n} type="button" className={`hdi-paired-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} title={tip} data-tip={tip} onClick={() => onPick(row.n)}>
      <span className="hdi-paired-name">{row.n}</span><span className="hdi-paired-tracks"><i><b style={{ width: `${Math.max(0, literacy / max * 100)}%` }}/></i><i><b style={{ width: `${Math.max(0, enrolment / max * 100)}%` }}/></i></span><span className="hdi-paired-values"><b>{fmt(literacy, 1)}%</b><b>{fmt(enrolment, 1)}%</b></span>
    </button>;
  })}</div><div className="chart-axis-note"><span>0%</span><span>100% scale</span></div></>;
}

function HdiExplorer({ rows, selected, onPick }: { rows: Row[]; selected: string; onPick: (name: string) => void }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');
  const [sortKey, setSortKey] = useState<HdiMetricKey>('hdi_2011');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const columns = HDI_COLUMNS.filter((column) => group === 'All' || column.group === group);
  const filtered = rows.filter((row) => row.n.toLowerCase().includes(query.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => direction === 'asc' ? a.g(sortKey) - b.g(sortKey) : b.g(sortKey) - a.g(sortKey));
  const download = () => {
    const allCols = HDI_COLUMNS;
    const header = ['District', ...allCols.map((column) => `${column.label} (${column.period})`)].map((v) => `"${v.replace(/"/g, '""')}"`).join(',');
    const lines = sorted.map((row) => [row.n, ...allCols.map((column) => Number.isFinite(row.g(column.key)) ? String(row.g(column.key)) : '')].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const blob = new Blob([`\uFEFF${[header, ...lines].join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'vidarbha-human-development-historical-indicators.csv'; anchor.click(); URL.revokeObjectURL(url);
  };
  const handleSort = (key: HdiMetricKey) => {
    if (sortKey === key) setDirection((current) => current === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setDirection('desc'); }
  };
  return <section className="panel hdi-explorer">
    <SectionHeading eyebrow="F / DATA EXPLORER" title="Explore every district value" description="Search, filter by indicator family, sort any column and export the historical observations." right={<button className="action-button primary" type="button" onClick={download}>↓ Download CSV</button>}/>
    <div className="hdi-explorer-toolbar"><input aria-label="Search districts" type="search" placeholder="Search a district…" value={query} onChange={(event) => setQuery(event.target.value)}/><select aria-label="Filter indicator group" value={group} onChange={(event) => setGroup(event.target.value)}><option>All</option><option>HDI</option><option>Education</option><option>Health</option><option>Income</option></select><span className="hdi-explorer-count">{sorted.length} of {rows.length} districts</span></div>
    <div className="compare-table-wrap"><table className="data-table hdi-data-table"><thead><tr><th>District</th>{columns.map((column) => <th key={column.key}><button className="hdi-sort-button" type="button" onClick={() => handleSort(column.key)}>{column.label}<small> · {column.period}</small>{sortKey === column.key && <span className="hdi-sort-mark">{direction === 'desc' ? ' ↓' : ' ↑'}</span>}</button></th>)}</tr></thead><tbody>{sorted.map((row) => <tr key={row.n} className={selected === row.n ? 'selected-row' : ''}><td><button className="hdi-sort-button" type="button" onClick={() => onPick(row.n)}>{row.n}</button></td>{columns.map((column) => <td key={column.key}>{hdiFmt(column.key, row.g(column.key))}</td>)}</tr>)}</tbody></table></div>
    <p className="hdi-source-note">CSV contains the five numeric source indicators for the currently filtered district rows. HDI status is not populated for the Vidarbha districts in this source extract.</p>
  </section>;
}

function HumanDevelopmentContent({ rows, sel, pick, json }: { rows: Row[]; sel: string; pick: (name: string) => void; json?: any }) {
  const [guideStep, setGuideStep] = useState(0);
  const hdiLeader = top(rows, (row) => row.g('hdi_2011'));
  const hdiLowest = low(rows, (row) => row.g('hdi_2011'));
  const literacyLeader = top(rows, (row) => row.g('total_literacy_rate_2011'));
  const literacyLowest = low(rows, (row) => row.g('total_literacy_rate_2011'));
  const enrolmentLeader = top(rows, (row) => row.g('gross_enrolment_ratio_2011_12'));
  const imrLowest = low(rows, (row) => row.g('infant_mortality_rate_2007_08'));
  const imrHighest = top(rows, (row) => row.g('infant_mortality_rate_2007_08'));
  const pcdpLeader = top(rows, (row) => row.g('pcddp_constant_price_1999_2000'));
  const meanHDI = average(rows.map((row) => row.g('hdi_2011')));
  const medianHDI = median(rows.map((row) => row.g('hdi_2011')));
  const focus = rows.find((row) => row.n === sel) ?? hdiLeader;
  const focusHDI = focus?.g('hdi_2011') ?? NaN;
  const focusGap = Number.isFinite(focusHDI) && Number.isFinite(medianHDI) ? focusHDI - medianHDI : NaN;
  const divisionStats = (division: string, key: HdiMetricKey) => average(allRows.filter((row) => DIV[row.n] === division).map((row) => row.g(key)));
  const guides = [
    { title: 'Start with the HDI benchmark', body: `The simple Vidarbha district average is ${fmt(meanHDI, 3)} and the median is ${fmt(medianHDI, 3)}. ${hdiLeader?.n ?? '—'} is highest at ${fmt(hdiLeader?.g('hdi_2011') ?? NaN, 3)}, while ${hdiLowest?.n ?? '—'} is lowest at ${fmt(hdiLowest?.g('hdi_2011') ?? NaN, 3)}. This is a 2011 historical comparison, not a current score.` },
    { title: 'Look at literacy', body: `${literacyLeader?.n ?? '—'} has the highest recorded literacy rate at ${fmt(literacyLeader?.g('total_literacy_rate_2011') ?? NaN, 1)}%, while ${literacyLowest?.n ?? '—'} is lowest at ${fmt(literacyLowest?.g('total_literacy_rate_2011') ?? NaN, 1)}%. These are 2011 values.` },
    { title: 'Check school enrolment', body: `${enrolmentLeader?.n ?? '—'} records the highest gross enrolment ratio at ${fmt(enrolmentLeader?.g('gross_enrolment_ratio_2011_12') ?? NaN, 1)}% in 2011–12. Gross enrolment is not the same as attendance or learning outcomes.` },
    { title: 'Read infant mortality separately', body: `${imrLowest?.n ?? '—'} has the lowest recorded infant mortality rate at ${fmt(imrLowest?.g('infant_mortality_rate_2007_08') ?? NaN)} and ${imrHighest?.n ?? '—'} the highest at ${fmt(imrHighest?.g('infant_mortality_rate_2007_08') ?? NaN)}. The source period is 2007–08; lower values indicate fewer infant deaths per 1,000 live births.` },
    { title: 'Consider the income proxy', body: `${pcdpLeader?.n ?? '—'} records the highest per-capita district domestic product at ₹${fmt(pcdpLeader?.g('pcddp_constant_price_1999_2000') ?? NaN)} at 1999–2000 constant prices. It is a historical output measure, not present-day household income.` },
    { title: 'Keep the limitations visible', body: 'The variables refer to different periods and cannot be treated as one simultaneous snapshot or a trend. The HDI status field is blank for all 11 Vidarbha districts in this extract. No synthetic status category or composite score is created here.' },
  ];
  const modules = [
    { n: '01', title: 'The HDI spread', value: `${fmt(hdiLeader?.g('hdi_2011') ?? NaN, 3)} → ${fmt(hdiLowest?.g('hdi_2011') ?? NaN, 3)}`, text: `${hdiLeader?.n ?? '—'} is highest and ${hdiLowest?.n ?? '—'} is lowest among the 11 districts shown. The average is ${fmt(meanHDI, 3)}.` },
    { n: '02', title: 'Literacy range', value: `${fmt(literacyLowest?.g('total_literacy_rate_2011') ?? NaN, 1)}–${fmt(literacyLeader?.g('total_literacy_rate_2011') ?? NaN, 1)}%`, text: `${literacyLeader?.n ?? '—'} leads the recorded 2011 literacy values; ${literacyLowest?.n ?? '—'} is at the lower end.` },
    { n: '03', title: 'Enrolment', value: `${fmt(enrolmentLeader?.g('gross_enrolment_ratio_2011_12') ?? NaN, 1)}%`, text: `${enrolmentLeader?.n ?? '—'} records the highest gross enrolment ratio in 2011–12. It is not a measure of learning quality.` },
    { n: '04', title: 'Infant mortality', value: `${fmt(imrLowest?.g('infant_mortality_rate_2007_08') ?? NaN)} per 1,000`, text: `${imrLowest?.n ?? '—'} has the lowest recorded 2007–08 rate and ${imrHighest?.n ?? '—'} the highest.` },
    { n: '05', title: 'Per-capita output', value: `₹${fmt(pcdpLeader?.g('pcddp_constant_price_1999_2000') ?? NaN)}`, text: `${pcdpLeader?.n ?? '—'} is highest on the 1999–2000 constant-price PCDDP measure. The year is part of the unit definition.` },
    { n: '06', title: 'Interpret with care', value: '5 historical measures', text: 'Different reference periods, one HDI-status review flag and no time series. Do not infer current district conditions from these observations.' },
  ];
  const allRows = useMemo(() => DISTRICTS.map((name) => toRow(findDistrictRecord(json?.data ?? [], name), name)), [json]);
  return <>
    <div className="hdi-period-strip"><span>HDI · 2011</span><span>Literacy · 2011</span><span>Gross enrolment · 2011–12</span><span>Infant mortality · 2007–08</span><span>PCDDP · 1999–2000 prices</span></div>
    <div className="hdi-warning"><span aria-hidden="true">ⓘ</span><div><b>Historical indicators — not a current district scorecard</b><p>These indicators come from different reference periods. The source extract contains 34 district rows with one review item; the HDI status field is blank for all 11 Vidarbha districts. Numeric values are available for all five measures across the 11 districts. Status categories are not inferred.</p></div></div>

    <div className="hdi-story-grid">{modules.map((module) => <article key={module.n} className="hdi-story-module"><span>{module.n}</span><h3>{module.title}</h3><strong>{module.value}</strong><p>{module.text}</p></article>)}</div>

    <section className="hdi-guide"><span className="eyebrow">GUIDED STORY · 6 STEPS</span><h3>{guides[guideStep].title}</h3><p>{guides[guideStep].body}</p><div className="hdi-guide-progress"><i style={{ width: `${((guideStep + 1) / guides.length) * 100}%` }}/></div><div className="hdi-guide-actions"><button type="button" disabled={guideStep === 0} onClick={() => setGuideStep((step) => Math.max(0, step - 1))}>← Previous</button><small>STEP {guideStep + 1} OF {guides.length}</small><button type="button" disabled={guideStep === guides.length - 1} onClick={() => setGuideStep((step) => Math.min(guides.length - 1, step + 1))}>Next →</button></div></section>

    <div className="visual-story-grid">
      <ChartCard eyebrow="A / HDI DISTRIBUTION" title="How did districts compare in 2011?" description="A ranked distribution of the historical Human Development Index. Select a district to link it to the map and profile.">
        <HdiLollipop rows={rows} metric="hdi_2011" label="HDI 2011" selected={sel} onPick={pick}/>
        <div className="chart-axis-note"><span>Lower HDI</span><span>Higher HDI</span></div>
      </ChartCard>
      <StoryCard eyebrow="WHAT THE HDI SPREAD SAYS" title="A visible gap across the region" note="The gap describes the historical distribution of the HDI index; it is not a current measure or a causal explanation.">
        <p>The mean HDI across the 11 districts is <strong>{fmt(meanHDI, 3)}</strong> and the median is <strong>{fmt(medianHDI, 3)}</strong>.</p>
        <p>{hdiLeader?.n ?? '—'} is at <strong>{fmt(hdiLeader?.g('hdi_2011') ?? NaN, 3)}</strong>, while {hdiLowest?.n ?? '—'} is at <strong>{fmt(hdiLowest?.g('hdi_2011') ?? NaN, 3)}</strong>.</p>
        {focus && <p>{focus.n} sits <strong>{Number.isFinite(focusGap) ? `${focusGap >= 0 ? '+' : ''}${fmt(focusGap, 3)}` : '—'}</strong> from the Vidarbha median.</p>}
      </StoryCard>
    </div>

    <div className="visual-story-grid">
      <ChartCard eyebrow="B / EDUCATION INDICATORS" title="Literacy and enrolment, side by side" description="Two related education measures, displayed together without implying they are a before-and-after series.">
        <HdiPairedBars rows={rows} selected={sel} onPick={pick}/>
      </ChartCard>
      <ChartCard eyebrow="C / INFANT MORTALITY" title="Where was the recorded rate lower?" description="Lower values indicate fewer infant deaths per 1,000 live births. The source reference period is 2007–08.">
        <HdiLollipop rows={rows} metric="infant_mortality_rate_2007_08" label="Infant mortality rate · 2007–08" selected={sel} onPick={pick} order="asc"/>
        <div className="chart-axis-note"><span>Lower rate</span><span>Higher rate</span></div>
      </ChartCard>
    </div>

    <div className="visual-story-grid">
      <ChartCard eyebrow="D / LITERACY AND HDI" title="Do districts sit in the same part of both distributions?" description="Median lines divide the 11 districts into descriptive quadrants. This is an association view, not a causal model.">
        <HdiScatter rows={rows} xKey="total_literacy_rate_2011" yKey="hdi_2011" xLabel="Literacy · 2011" yLabel="HDI · 2011" selected={sel} onPick={pick}/>
      </ChartCard>
      <ChartCard eyebrow="E / PER-CAPITA OUTPUT" title="PCDDP at constant prices" description="Per-capita district domestic product, expressed at 1999–2000 constant prices. It is not current income.">
        <HdiLollipop rows={rows} metric="pcddp_constant_price_1999_2000" label="PCDDP · 1999–2000 prices" selected={sel} onPick={pick}/>
        <div className="chart-axis-note"><span>Lower recorded value</span><span>Higher recorded value</span></div>
      </ChartCard>
    </div>

    <section className="chart-card topic-content">
      <SectionHeading eyebrow="F / DIVISION COMPARISON" title="Amravati and Nagpur: indicator by indicator" description="Unweighted average across the districts in each division. Each row keeps its own unit and historical reference period; there is no combined development score."/>
      <div className="compare-table-wrap"><table className="hdi-division-table"><thead><tr><th>Indicator and period</th><th>Amravati average</th><th>Nagpur average</th><th>Difference</th></tr></thead><tbody>{HDI_COLUMNS.map((column) => { const a = divisionStats('Amravati', column.key), n = divisionStats('Nagpur', column.key), diff = n - a; return <tr key={column.key}><td>{column.label} · {column.period}</td><td>{hdiFmt(column.key, a)}</td><td>{hdiFmt(column.key, n)}</td><td>{Number.isFinite(diff) ? `${diff >= 0 ? '+' : ''}${hdiFmt(column.key, diff)}` : '—'}</td></tr>; })}</tbody></table></div>
      <p className="hdi-source-note">Division averages are simple arithmetic means, not population-weighted. Indicator periods are not identical.</p>
    </section>

    <HdiExplorer rows={rows} selected={sel} onPick={pick}/>
  </>;
}


export default function Page() {
  const cols: [string, string][] = [
    ['hdi_2011', 'HDI (2011)'],
    ['total_literacy_rate_2011', 'Total literacy rate (2011, %)'],
    ['gross_enrolment_ratio_2011_12', 'Gross enrolment ratio (2011–12, %)'],
    ['infant_mortality_rate_2007_08', 'Infant mortality rate (2007–08, per 1,000 live births)'],
    ['pcddp_constant_price_1999_2000', 'Per-capita district domestic product (1999–2000 prices, ₹)'],
  ];
  return <DashboardLayout
    id="human-development-index"
    period="HDI 2011 · Literacy 2011 · Enrolment 2011–12 · Infant mortality 2007–08 · PCDDP at 1999–2000 prices"
    file="district_wise_human_development_index"
    color="#167C70"
    metricDefault="HDI (2011)"
    note="Historical district indicators from different reference periods. The HDI is for 2011; literacy is 2011; gross enrolment is 2011–12; infant mortality is 2007–08; and per-capita district domestic product is at 1999–2000 constant prices. These are not a single-year snapshot or a trend series."
    cols={cols}
    map={['HDI (2011)', (row) => row.g('hdi_2011')]}
    head={(rows) => {
      const leader = top(rows, (row) => row.g('hdi_2011'));
      const lowest = low(rows, (row) => row.g('hdi_2011'));
      return leader && lowest
        ? `The historical 2011 HDI comparison places ${leader.n} highest and ${lowest.n} lowest among the 11 Vidarbha districts shown. Supporting measures refer to several earlier periods.`
        : 'Explore historical district human development indicators across Vidarbha.';
    }}
  >
    {({ rows, sel, pick, json }) => <HumanDevelopmentContent rows={rows} sel={sel} pick={pick} json={json}/>}
  </DashboardLayout>;
}
