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

/* Multidimensional poverty: definitions, guided story and data explorer */
.mpi-glossary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 18px}
.mpi-definition{background:#fff;border:1px solid #dfe8e1;border-radius:12px;padding:14px;min-width:0}
.mpi-definition b{display:block;font:800 18px/1.05 Impact,'Arial Narrow',sans-serif;color:#18463e;margin-bottom:7px}
.mpi-definition p{font-size:10px;line-height:1.55;color:#66786f;margin:0}
.mpi-definition small{display:block;font-size:9px;color:#8a9890;margin-top:7px}
.mpi-callout{background:#f3f7f3;border:1px solid #dce8e0;border-left:4px solid #d69a4b;border-radius:10px;padding:12px 14px;margin:12px 0 18px;font-size:10px;line-height:1.6;color:#586d62}
.mpi-callout strong{color:#173f38}
.mpi-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:13px 0 20px}
.mpi-story{background:#fff;border:1px solid #e0e8e2;border-radius:12px;padding:14px;min-height:155px}
.mpi-story span{font-size:9px;letter-spacing:.12em;font-weight:800;color:#71847a;text-transform:uppercase}
.mpi-story b{display:block;font:800 27px/1 Impact,'Arial Narrow',sans-serif;color:#176c60;margin:9px 0 7px}
.mpi-story p{font-size:10px;line-height:1.55;color:#66786f;margin:0}
.mpi-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}
.mpi-guided .eyebrow{color:#a9d2c4}.mpi-guided h3{font:800 27px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0 9px}
.mpi-guided p{max-width:900px;font-size:11px;line-height:1.65;color:#d9e7df;margin:0}
.mpi-guided-track{height:4px;background:#46635b;border-radius:99px;overflow:hidden;margin:13px 0}
.mpi-guided-track i{height:100%;display:block;background:#d8b57b}
.mpi-guided-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.mpi-guided-actions button{background:#f5faf6;color:#183f39;border:1px solid #f5faf6;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}
.mpi-guided-actions button:disabled{opacity:.4;cursor:not-allowed}
.mpi-guided-actions span{font-size:9px;color:#b9d0c6}
.mpi-explorer{margin:16px 0 20px}
.mpi-explorer-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 12px}
.mpi-explorer-tools input{flex:1;min-width:210px;border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}
.mpi-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:750}
.mpi-explorer-tools small{font-size:9px;color:#87958d;margin-left:auto}
.mpi-explorer .data-table{min-width:820px}
.mpi-explorer .data-table th button{border:0;background:transparent;padding:0;color:inherit;font:inherit;cursor:pointer}
.mpi-explorer .data-table th button:hover{color:#167c70}
.mpi-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0 18px}
.mpi-division{border:1px solid #e1e9e3;background:#fff;border-radius:12px;padding:14px}
.mpi-division h3{font:800 21px/1 Impact,'Arial Narrow',sans-serif;color:#1a443c;margin:0 0 7px}
.mpi-division p{font-size:9px;color:#7d8d84;margin:0 0 10px}
.mpi-division strong{font:800 25px Impact,'Arial Narrow',sans-serif;color:#167c70}
.mpi-division small{display:block;font-size:9px;color:#7d8d84;margin-top:4px}
.mpi-section-title{font:800 23px/1 Impact,'Arial Narrow',sans-serif;color:#1a443c;margin:19px 0 10px}
@media(max-width:900px){.mpi-glossary{grid-template-columns:repeat(2,minmax(0,1fr))}.mpi-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.mpi-glossary,.mpi-story-grid,.mpi-division-grid{grid-template-columns:1fr}.mpi-explorer-tools input{min-width:100%}.mpi-explorer-tools small{margin-left:0}}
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

function DumbbellChart({ rows, before, after, beforeLabel, afterLabel, format = (v: number) => `${fmt(v, 1)}%`, selected = '', onPick, maxValue }: {
  rows: ChartRow[]; before: string; after: string; beforeLabel: string; afterLabel: string; format?: (v: number) => string; selected?: string; onPick?: (name: string) => void; maxValue?: number;
}) {
  const valid = rows.filter((r) => Number.isFinite(r.g(before)) && Number.isFinite(r.g(after))).sort((a, b) => (b.g(before) - b.g(after)) - (a.g(before) - a.g(after)));
  const max = maxValue ?? Math.max(1, ...valid.flatMap((r) => [r.g(before), r.g(after)]));
  return <><Legend items={[{ label: beforeLabel, color: '#A7B1AE' }, { label: afterLabel, color: '#167C70' }]}/><div className="dumbbell-list">{valid.map((row) => {
    const a = row.g(before), b = row.g(after), left = Math.min(a, b) / max * 100, width = Math.abs(a - b) / max * 100;
    const message = `${row.n} · ${beforeLabel}: ${format(a)} · ${afterLabel}: ${format(b)} · Change: ${format(b - a)}`;
    return <button type="button" key={row.n} className={`dumbbell-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={message} title={message} onClick={() => onPick?.(row.n)}>
      <span className="dumbbell-name">{row.n}</span><span className="dumbbell-track"><i className="dumbbell-line" style={{ left: `${left}%`, width: `${width}%` }}/><i className="dumbbell-dot before" style={{ left: `${a / max * 100}%` }}/><i className="dumbbell-dot after" style={{ left: `${b / max * 100}%` }}/></span><b>{format(a)} <span>→</span> {format(b)}</b>
    </button>;
  })}</div><div className="chart-axis-note"><span>Lower</span><span>Higher</span></div></>;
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
  if (/\bpp\b|percentage points?/i.test(label)) return `${fmt(value, 1)} pp`;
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
  profileCols?: [string, string][];
  mapNote?: string;
  children: (context: Ctx) => ReactNode;
}

function DashboardLayout({ id, file, color, note, period, cols, ratios = [], map, head, metricDefault, profileCols, mapNote, children }: Props) {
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
  const selectedMetrics = focus ? (profileCols ?? cols.slice(0, 4)).map(([key, label]) => ({ label, value: focus.g(key) })) : [];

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
        <button className="reset-button" type="button" onClick={() => { setDivision('All'); setSelected(''); setRanking('All districts'); setMetricIndex(Math.max(0, metrics.findIndex((item) => item.label === metricDefault))); }}>Reset view</button>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded by ${map[0].toLowerCase()}. ${mapNote ?? 'Select a district to update its profile and the district comparison.'}`}/>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => setSelected(name)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(name); } }}>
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
        <div className="source-content"><p><b>Reporting period:</b> {period}</p><p><b>Annexure:</b> {json.metadata?.annexure ?? 'Not stated in dataset metadata'}</p><p>{note}</p><p><b>Source file:</b> {json.metadata?.source_file ?? file + '.json'}</p><p><b>Coverage:</b> This dashboard view is limited to the 11 Vidarbha districts in the project map. Missing or null values are displayed as unavailable and are not converted to zero. District averages shown above are unweighted.</p><p><b>Source validation:</b> {json.validation ? `${json.validation.extracted_district_rows ?? 'Not stated'} extracted rows; source readiness: ${json.validation.ready_for_dashboard === false ? 'review required' : json.validation.ready_for_dashboard === true ? 'marked ready' : 'not specified'}.` : 'This source file does not include validation metadata.'}</p></div>
      </details>
      <footer className="page-footer"><a href="#/">← Back to district overview</a><span>VIA × BHARATNOMY · DISTRICT INTELLIGENCE</span></footer>
    </main>
  );
}


function PovertyDeepDive({ rows, allRows, sel, pick }: { rows: Row[]; allRows: Row[]; sel: string; pick: (name: string) => void }) {
  const [guideStep, setGuideStep] = useState(0);
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState('nfhs5_headcount_ratio_percent');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const hasBoth = (row: Row, keyA: string, keyB: string) => Number.isFinite(row.g(keyA)) && Number.isFinite(row.g(keyB));
  const headMatched = rows.filter((row) => hasBoth(row, 'nfhs4_headcount_ratio_percent', 'nfhs5_headcount_ratio_percent'));
  const mpiMatched = rows.filter((row) => hasBoth(row, 'nfhs4_mpi', 'nfhs5_mpi'));
  const intensityMatched = rows.filter((row) => hasBoth(row, 'nfhs4_poverty_intensity_percent', 'nfhs5_poverty_intensity_percent'));
  const h4 = average(headMatched.map((row) => row.g('nfhs4_headcount_ratio_percent')));
  const h5 = average(headMatched.map((row) => row.g('nfhs5_headcount_ratio_percent')));
  const hDrop = h4 - h5;
  const hRelativeDrop = h4 > 0 ? hDrop / h4 * 100 : NaN;
  const mpi4 = average(mpiMatched.map((row) => row.g('nfhs4_mpi')));
  const mpi5 = average(mpiMatched.map((row) => row.g('nfhs5_mpi')));
  const intensity4 = average(intensityMatched.map((row) => row.g('nfhs4_poverty_intensity_percent')));
  const intensity5 = average(intensityMatched.map((row) => row.g('nfhs5_poverty_intensity_percent')));
  const biggestHeadDrop = top(headMatched, (row) => row.g('nfhs4_headcount_ratio_percent') - row.g('nfhs5_headcount_ratio_percent'));
  const smallestHeadDrop = low(headMatched, (row) => row.g('nfhs4_headcount_ratio_percent') - row.g('nfhs5_headcount_ratio_percent'));
  const highestH5 = top(rows, (row) => row.g('nfhs5_headcount_ratio_percent'));
  const lowestH5 = low(rows, (row) => row.g('nfhs5_headcount_ratio_percent'));
  const highestMPI = top(rows, (row) => row.g('nfhs5_mpi'));
  const allHeadFell = headMatched.filter((row) => row.g('nfhs4_headcount_ratio_percent') > row.g('nfhs5_headcount_ratio_percent')).length;
  const allMPIFell = mpiMatched.filter((row) => row.g('nfhs4_mpi') > row.g('nfhs5_mpi')).length;
  const intensityExceptions = intensityMatched.filter((row) => row.g('nfhs5_poverty_intensity_percent') >= row.g('nfhs4_poverty_intensity_percent'));

  const storySteps = [
    { title: 'Start with the survey periods', body: 'NFHS means National Family Health Survey. NFHS-4 was conducted in 2015–16 and NFHS-5 in 2019–21. These are two survey rounds, not annual observations. The comparison shows a change between those two periods only.' },
    { title: 'Headcount ratio asks: how many people?', body: 'The headcount ratio is the percentage of people classified as multidimensionally poor. For example, a value of 10% means an estimated 10 out of every 100 people fall into the multidimensional-poverty group in that district.' },
    { title: 'Poverty intensity asks: how deprived are the poor?', body: 'Intensity is the average share of weighted deprivations experienced by people already identified as multidimensionally poor. It is not the percentage of the entire district population.' },
    { title: 'MPI combines both measures', body: 'The Multidimensional Poverty Index is calculated as headcount ratio (H) multiplied by poverty intensity (A). It captures both the share of people who are poor and the average intensity of their deprivations.' },
    { title: 'Read the Vidarbha average carefully', body: `Across ${headMatched.length} districts with both observations, the simple district average headcount ratio changed from ${fmt(h4, 1)}% to ${fmt(h5, 1)}%: a reduction of ${fmt(hDrop, 1)} percentage points, or ${fmt(hRelativeDrop, 1)}% relative to the earlier average. This is an unweighted average of district estimates, not a population-weighted Vidarbha estimate.` },
  ];

  const explorerColumns: [string, string][] = [
    ['nfhs4_headcount_ratio_percent', 'NFHS-4 headcount (%)'],
    ['nfhs5_headcount_ratio_percent', 'NFHS-5 headcount (%)'],
    ['nfhs4_poverty_intensity_percent', 'NFHS-4 intensity (%)'],
    ['nfhs5_poverty_intensity_percent', 'NFHS-5 intensity (%)'],
    ['nfhs4_mpi', 'NFHS-4 MPI'],
    ['nfhs5_mpi', 'NFHS-5 MPI'],
  ];
  const filteredRows = rows.filter((row) => row.n.toLowerCase().includes(query.trim().toLowerCase()));
  const explorerRows = [...filteredRows].sort((a, b) => {
    if (sortKey === 'district') return sortDirection === 'asc' ? a.n.localeCompare(b.n) : b.n.localeCompare(a.n);
    const av = a.g(sortKey), bv = b.g(sortKey);
    if (!Number.isFinite(av) && !Number.isFinite(bv)) return 0;
    if (!Number.isFinite(av)) return 1;
    if (!Number.isFinite(bv)) return -1;
    return sortDirection === 'asc' ? av - bv : bv - av;
  });
  const setSort = (key: string) => {
    if (sortKey === key) setSortDirection((current) => current === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDirection('desc'); }
  };
  const downloadCsv = () => {
    const headers = ['District', ...explorerColumns.map(([, label]) => label)];
    const body = explorerRows.map((row) => [row.n, ...explorerColumns.map(([key]) => Number.isFinite(row.g(key)) ? String(row.g(key)) : '')]);
    const csv = [headers, ...body].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'vidarbha-multidimensional-poverty-district-data.csv';
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  };

  const intensityExceptionSummary = intensityExceptions.map((row) => {
    const before = row.g('nfhs4_poverty_intensity_percent');
    const after = row.g('nfhs5_poverty_intensity_percent');
    return `${row.n} (${fmt(before, 1)}% to ${fmt(after, 1)}%, ${after > before ? 'higher' : 'unchanged'})`;
  }).join('; ');

  const divisionStats = ['Amravati', 'Nagpur'].map((division) => {
    const names = Object.entries(DIV).filter(([, value]) => value === division).map(([name]) => name);
    const divisionRows = allRows.filter((row) => names.includes(row.n));
    return { division, count: divisionRows.length, h4: average(divisionRows.map((row) => row.g('nfhs4_headcount_ratio_percent'))), h5: average(divisionRows.map((row) => row.g('nfhs5_headcount_ratio_percent'))), mpi4: average(divisionRows.map((row) => row.g('nfhs4_mpi'))), mpi5: average(divisionRows.map((row) => row.g('nfhs5_mpi'))) };
  });

  return <>
    <div className="mpi-glossary" aria-label="Poverty indicator definitions">
      <article className="mpi-definition"><b>NFHS</b><p><strong>National Family Health Survey.</strong> NFHS-4 refers to 2015–16; NFHS-5 refers to 2019–21.</p><small>Two survey rounds, not an annual time series.</small></article>
      <article className="mpi-definition"><b>Headcount ratio (H)</b><p>Share of the population identified as multidimensionally poor.</p><small>Answers: how many people are poor?</small></article>
      <article className="mpi-definition"><b>Poverty intensity (A)</b><p>Average proportion of weighted deprivations experienced by people who are MPI-poor.</p><small>It is calculated among the poor, not the entire population.</small></article>
      <article className="mpi-definition"><b>MPI</b><p><strong>Multidimensional Poverty Index.</strong> Combines headcount and intensity: MPI = H × A.</p><small>A lower value means a lower adjusted deprivation burden.</small></article>
    </div>
    <div className="mpi-callout"><strong>Percentage vs percentage points:</strong> when the district average moves from {fmt(h4, 1)}% to {fmt(h5, 1)}%, the difference is {fmt(hDrop, 1)} percentage points (pp). That is a {fmt(hRelativeDrop, 1)}% relative reduction from the earlier average. These are two different ways of expressing change.</div>

    <div className="kpi-strip">
      <Kpi label="District average · NFHS-4 headcount" value={`${fmt(h4, 1)}%`} detail={`${headMatched.length} districts with both survey values`} tone="ink"/>
      <Kpi label="District average · NFHS-5 headcount" value={`${fmt(h5, 1)}%`} detail="Same district set"/>
      <Kpi label="Headcount reduction" value={`${fmt(hDrop, 1)} pp`} detail={`${fmt(hRelativeDrop, 1)}% relative reduction`} tone="amber"/>
      <Kpi label="MPI average · NFHS-4 → NFHS-5" value={`${fmt(mpi4, 3)} → ${fmt(mpi5, 3)}`} detail={`${allMPIFell} of ${mpiMatched.length} districts recorded a lower MPI`}/>
    </div>

    <div className="visual-story-grid">
      <ChartCard eyebrow="A / BEFORE & AFTER" title="Did multidimensional poverty fall?" description="Headcount ratio (%) by district. Grey is NFHS-4; teal is NFHS-5. Select a district to sync the profile above.">
        <DumbbellChart rows={rows} before="nfhs4_headcount_ratio_percent" after="nfhs5_headcount_ratio_percent" beforeLabel="NFHS-4 (2015–16)" afterLabel="NFHS-5 (2019–21)" format={(value) => `${fmt(value, 1)}%`} selected={sel} onPick={pick}/>
        <div className="chart-axis-note"><span>Lower headcount = smaller population share in multidimensional poverty</span><span>{allHeadFell}/{headMatched.length} districts lower</span></div>
      </ChartCard>
      <StoryCard title="What changed across Vidarbha?" note="A lower headcount ratio means a smaller estimated share of people were classified as multidimensionally poor in NFHS-5. It does not mean poverty disappeared.">
        <p>The unweighted average of the <strong>{headMatched.length} Vidarbha districts</strong> moved from <strong>{fmt(h4, 1)}%</strong> in NFHS-4 to <strong>{fmt(h5, 1)}%</strong> in NFHS-5.</p>
        <p>That is a fall of <strong>{fmt(hDrop, 1)} percentage points</strong>. The largest district-level decrease was in <strong>{biggestHeadDrop?.n ?? '—'}</strong> ({biggestHeadDrop ? fmt(biggestHeadDrop.g('nfhs4_headcount_ratio_percent') - biggestHeadDrop.g('nfhs5_headcount_ratio_percent'), 1) : '—'} pp); the smallest was in <strong>{smallestHeadDrop?.n ?? '—'}</strong>.</p>
        <p>This is a comparison between two survey rounds, not proof that the same individuals were followed over time.</p>
      </StoryCard>
    </div>

    <div className="visual-story-grid" style={{ marginTop: 14 }}>
      <ChartCard eyebrow="B / LATEST SURVEY" title="Where is the headcount ratio still higher?" description="NFHS-5 ranking. A higher percentage indicates a larger estimated population share experiencing multidimensional poverty.">
        <BarList rows={rows} value={(row) => row.g('nfhs5_headcount_ratio_percent')} label="NFHS-5 headcount ratio" format={(value) => `${fmt(value, 1)}%`} selected={sel} onPick={pick}/>
      </ChartCard>
      <ChartCard eyebrow="C / CHANGE IN PERCENTAGE POINTS" title="Which districts saw the largest fall?" description="Calculated as NFHS-4 headcount ratio minus NFHS-5 headcount ratio. Higher positive values indicate a larger reduction.">
        <BarList rows={rows} value={(row) => row.g('nfhs4_headcount_ratio_percent') - row.g('nfhs5_headcount_ratio_percent')} label="Headcount reduction" format={(value) => `${fmt(value, 1)} pp`} selected={sel} onPick={pick} color="#D69A4B"/>
      </ChartCard>
    </div>

    <h3 className="mpi-section-title">The other two parts of the MPI</h3>
    <div className="visual-story-grid">
      <ChartCard eyebrow="D / INTENSITY" title="How intense are deprivations among the poor?" description="Average deprivation intensity among people classified as MPI-poor. This is not a population headcount.">
        <DumbbellChart rows={rows} before="nfhs4_poverty_intensity_percent" after="nfhs5_poverty_intensity_percent" beforeLabel="NFHS-4" afterLabel="NFHS-5" format={(value) => `${fmt(value, 1)}%`} selected={sel} onPick={pick}/>
        <div className="chart-axis-note"><span>District mean: {fmt(intensity4, 1)}% → {fmt(intensity5, 1)}%</span><span>{intensityExceptions.length} districts flat or higher</span></div>
      </ChartCard>
      <ChartCard eyebrow="E / COMBINED INDEX" title="MPI score: NFHS-4 vs NFHS-5" description="MPI is a unitless index score, not a percentage. It combines headcount and intensity (H × A).">
        <PairedBars rows={rows} first="nfhs4_mpi" second="nfhs5_mpi" firstLabel="NFHS-4 MPI" secondLabel="NFHS-5 MPI" selected={sel} onPick={pick} format={(value) => fmt(value, 3)}/>
        <div className="chart-axis-note"><span>Unweighted district mean: {fmt(mpi4, 3)}</span><span>→ {fmt(mpi5, 3)}</span></div>
      </ChartCard>
    </div>

    <h3 className="mpi-section-title">Six findings to take away</h3>
    <div className="mpi-story-grid">
      <article className="mpi-story"><span>01 / Highest NFHS-5 headcount</span><b>{highestH5?.n ?? '—'} · {highestH5 ? fmt(highestH5.g('nfhs5_headcount_ratio_percent'), 1) : '—'}%</b><p>Highest recorded share of people classified as multidimensionally poor in the selected district set.</p></article>
      <article className="mpi-story"><span>02 / Lowest NFHS-5 headcount</span><b>{lowestH5?.n ?? '—'} · {lowestH5 ? fmt(lowestH5.g('nfhs5_headcount_ratio_percent'), 1) : '—'}%</b><p>Lowest recorded headcount ratio in NFHS-5 among the selected Vidarbha districts.</p></article>
      <article className="mpi-story"><span>03 / Largest headcount fall</span><b>{biggestHeadDrop?.n ?? '—'} · {biggestHeadDrop ? fmt(biggestHeadDrop.g('nfhs4_headcount_ratio_percent') - biggestHeadDrop.g('nfhs5_headcount_ratio_percent'), 1) : '—'} pp</b><p>Difference between NFHS-4 and NFHS-5 headcount ratios, expressed in percentage points.</p></article>
      <article className="mpi-story"><span>04 / Highest NFHS-5 MPI</span><b>{highestMPI?.n ?? '—'} · {highestMPI ? fmt(highestMPI.g('nfhs5_mpi'), 3) : '—'}</b><p>Highest combined multidimensional-poverty score in the latest survey round shown.</p></article>
      <article className="mpi-story"><span>05 / MPI reduction</span><b>{allMPIFell} of {mpiMatched.length} districts</b><p>Every district in the selected comparison with both MPI values records a lower NFHS-5 MPI score.</p></article>
      <article className="mpi-story"><span>06 / Intensity caveat</span><b>{intensityExceptions.length} district(s)</b><p>{intensityExceptions.length ? `${intensityExceptionSummary} for intensity. These are exceptions to the overall decline in the selected district set.` : 'Intensity declined in all districts in the selected view.'}</p></article>
    </div>

    <div className="panel" style={{ marginBottom: 16 }}>
      <SectionHeading eyebrow="F / DIVISION LENS" title="How do the two divisions compare?" description="Simple averages of district percentages and MPI scores across all 11 Vidarbha districts. This comparison remains fixed when the district filter changes; it is not population-weighted."/>
      <div className="mpi-division-grid">{divisionStats.map((item) => <article className="mpi-division" key={item.division}><h3>{item.division} Division</h3><p>{item.count} Vidarbha districts in this division</p><strong>{fmt(item.h4, 1)}% → {fmt(item.h5, 1)}%</strong><small>Average headcount ratio · NFHS-4 to NFHS-5</small><div className="ration-division-stat"><span>Average NFHS-4 MPI</span><b>{fmt(item.mpi4, 3)}</b></div><div className="ration-division-stat"><span>Average NFHS-5 MPI</span><b>{fmt(item.mpi5, 3)}</b></div></article>)}</div>
    </div>

    <section className="mpi-guided" aria-label="Guided story">
      <span className="eyebrow">GUIDED STORY · STEP {guideStep + 1} OF {storySteps.length}</span>
      <h3>{storySteps[guideStep].title}</h3>
      <p>{storySteps[guideStep].body}</p>
      <div className="mpi-guided-track"><i style={{ width: `${(guideStep + 1) / storySteps.length * 100}%` }}/></div>
      <div className="mpi-guided-actions"><button type="button" disabled={guideStep === 0} onClick={() => setGuideStep((step) => Math.max(0, step - 1))}>← Previous</button><span>Use the steps to read the indicators in the right order.</span><button type="button" onClick={() => setGuideStep((step) => step === storySteps.length - 1 ? 0 : step + 1)}>{guideStep === storySteps.length - 1 ? 'Restart story ↺' : 'Next step →'}</button></div>
    </section>

    <section className="panel mpi-explorer">
      <SectionHeading eyebrow="DATA EXPLORER" title="Find and inspect district values" description="Search districts, sort any column, and export the current filtered district set as CSV."/>
      <div className="mpi-explorer-tools"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a Vidarbha district…" aria-label="Search districts"/><button type="button" onClick={downloadCsv}>Download CSV ↓</button><small>{explorerRows.length} of {rows.length} districts</small></div>
      <div className="compare-table-wrap"><table className="data-table"><thead><tr><th><button type="button" onClick={() => setSort('district')}>District ↕</button></th>{explorerColumns.map(([key, label]) => <th key={key}><button type="button" onClick={() => setSort(key)}>{label} ↕</button></th>)}</tr></thead><tbody>{explorerRows.map((row) => <tr key={row.n} onClick={() => pick(row.n)} style={{ cursor: 'pointer', background: sel === row.n ? '#edf5f0' : undefined }}><td>{row.n}</td>{explorerColumns.map(([key, label]) => <td key={key}>{cleanFormat(row.g(key), key.includes('mpi') ? 'MPI' : label)}</td>)}</tr>)}</tbody></table></div>
      <p className="ration-note">Blank values are unavailable, not zero. Sorting changes the table only; selecting a row also updates the district profile.</p>
    </section>
  </>;
}

export default function Page() {
  const cols: [string, string][] = [
    ['nfhs4_headcount_ratio_percent', 'NFHS-4 headcount ratio (%)'],
    ['nfhs4_poverty_intensity_percent', 'NFHS-4 poverty intensity (%)'],
    ['nfhs4_mpi', 'NFHS-4 MPI score'],
    ['nfhs5_headcount_ratio_percent', 'NFHS-5 headcount ratio (%)'],
    ['nfhs5_poverty_intensity_percent', 'NFHS-5 poverty intensity (%)'],
    ['nfhs5_mpi', 'NFHS-5 MPI score'],
  ];
  const profileCols: [string, string][] = [
    ['nfhs5_headcount_ratio_percent', 'NFHS-5 headcount ratio'],
    ['nfhs5_poverty_intensity_percent', 'NFHS-5 poverty intensity'],
    ['nfhs5_mpi', 'NFHS-5 MPI score'],
  ];
  const ratios: [string, (row: Row) => number][] = [
    ['Headcount ratio reduction (percentage points)', (row) => row.g('nfhs4_headcount_ratio_percent') - row.g('nfhs5_headcount_ratio_percent')],
    ['MPI score reduction (NFHS-4 minus NFHS-5)', (row) => row.g('nfhs4_mpi') - row.g('nfhs5_mpi')],
  ];
  return <DashboardLayout
    id="multidimensional-poverty"
    period="NFHS-4 (2015–16) compared with NFHS-5 (2019–21)"
    file="district_wise_multi_dimensional_pverty_index"
    color="#167C70"
    metricDefault="NFHS-5 headcount ratio (%)"
    note="Headcount ratio is the percentage of people who are multidimensionally poor. Poverty intensity is the average share of weighted deprivations among people already classified as multidimensionally poor. MPI combines both: H × A. Percentage-point changes are absolute differences between two percentages. These are district estimates; unweighted averages across districts are not population-weighted Vidarbha estimates. The two NFHS rounds are survey snapshots, not an annual time series. The VIA variable list identifies multidimensional poverty as an indicator from the latest Economic Survey of Maharashtra; the supplied dataset metadata identifies Annexure 10.17."
    ratios={ratios}
    cols={cols}
    profileCols={profileCols}
    map={['NFHS-5 headcount ratio (%)', (row: Row) => row.g('nfhs5_headcount_ratio_percent')]}
    mapNote="Darker shading means a higher estimated share of people is multidimensionally poor. Lower is a smaller population share; blank indicates no value."
    head={(rows) => {
      const leader = top(rows, (row) => row.g('nfhs5_headcount_ratio_percent'));
      const lowRow = low(rows, (row) => row.g('nfhs5_headcount_ratio_percent'));
      return leader && lowRow
        ? `In NFHS-5, ${leader.n} has the highest headcount ratio (${fmt(leader.g('nfhs5_headcount_ratio_percent'), 1)}%), while ${lowRow.n} has the lowest (${fmt(lowRow.g('nfhs5_headcount_ratio_percent'), 1)}%). Headcount ratio is the estimated share of people who are multidimensionally poor.`
        : 'Compare multidimensional poverty estimates from two National Family Health Survey rounds across Vidarbha districts.';
    }}
  >
    {({ rows, allRows, sel, pick }) => <PovertyDeepDive rows={rows} allRows={allRows} sel={sel} pick={pick}/>}
  </DashboardLayout>;
}
