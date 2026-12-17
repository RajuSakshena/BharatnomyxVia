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

/* Road-length intelligence additions */
.road-intro-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(300px,.95fr);gap:14px;margin:0 0 16px}
.road-summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 16px}
.road-summary-card{background:#fff;border:1px solid var(--line);border-radius:13px;padding:14px 15px;min-width:0;display:grid;gap:5px}
.road-summary-card span{font-size:9px;line-height:1.4;color:#708078;font-weight:750;letter-spacing:.08em;text-transform:uppercase}
.road-summary-card strong{font:800 27px/1.05 Impact,'Arial Narrow',sans-serif;color:#145f55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.road-summary-card small{font-size:9px;line-height:1.45;color:#89968f}
.road-composition{display:grid;gap:12px}
.road-composition-track{display:flex;height:26px;overflow:hidden;border-radius:8px;background:#edf1ee}
.road-composition-track span{height:100%;min-width:0;transition:width .35s}
.road-composition-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.road-composition-item{border:1px solid #e6ece7;border-radius:10px;padding:10px 11px;display:grid;gap:4px;min-width:0}
.road-composition-item>span{font-size:9px;color:#718078;display:flex;align-items:center;gap:6px}
.road-composition-item>span i{width:8px;height:8px;border-radius:2px;flex:none}
.road-composition-item strong{font:800 19px Impact,'Arial Narrow',sans-serif;color:#264b40}
.road-composition-item small{font-size:9px;color:#87958d}
.road-share-list{display:grid;gap:5px}
.road-share-row{display:grid;grid-template-columns:23px 80px minmax(50px,1fr) 76px 48px;gap:8px;align-items:center;padding:6px 5px;border:1px solid transparent;background:transparent;border-radius:7px;text-align:left;color:var(--ink);width:100%}
.road-share-row:hover,.road-share-row.is-selected{background:#f0f6f2;border-color:#d5e7de}
.road-share-track{height:10px;background:#edf1ee;border-radius:99px;overflow:hidden}
.road-share-track i{height:100%;display:block;background:#167c70;border-radius:99px}
.road-share-value,.road-share-pct{font:500 9px 'Geist Mono',monospace;text-align:right;white-space:nowrap;color:#4e6258}
.road-share-pct{color:#147568;font-weight:700}
.road-leader-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.road-leader-card{border:1px solid #e4ebe5;background:#fbfcfb;border-radius:11px;padding:12px;min-width:0}
.road-leader-card span{font-size:9px;color:#718078;display:block;line-height:1.4}
.road-leader-card strong{display:block;font:800 23px Impact,'Arial Narrow',sans-serif;color:#145f55;margin:5px 0 2px}
.road-leader-card small{font-size:9px;color:#87958d}
.road-division-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.road-division-card{background:#fbfcfb;border:1px solid #e2eae4;border-radius:12px;padding:14px;min-width:0}
.road-division-card h3{font:800 23px/1 Impact,'Arial Narrow',sans-serif;color:#20483e;margin:0 0 5px}
.road-division-card>p{font-size:9px;color:#7c8c83;margin:0 0 10px}
.road-division-total{font:800 27px Impact,'Arial Narrow',sans-serif;color:#167c70}
.road-division-track{height:9px;border-radius:99px;background:#eaf0eb;overflow:hidden;margin:5px 0 9px}
.road-division-track i{display:block;height:100%;background:#167c70;border-radius:99px}
.road-division-stats{display:grid;gap:6px}
.road-division-stats div{display:flex;justify-content:space-between;gap:8px;border-top:1px solid #e8eee9;padding-top:6px;font-size:9px;color:#6f8077}
.road-division-stats b{font:700 10px 'Geist Mono',monospace;color:#29483d;text-align:right}
.road-story-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 18px}
.road-story-card{background:#fff;border:1px solid #e1e9e3;border-radius:12px;padding:15px;min-width:0}
.road-story-card>span{font:800 25px/1 Impact,'Arial Narrow',sans-serif;color:#9bb5a7}
.road-story-card h3{font:800 20px/1.05 Impact,'Arial Narrow',sans-serif;color:#1d443a;margin:8px 0}
.road-story-card p{font-size:10px;line-height:1.55;color:#687a70;margin:0}
.road-story-card b{font-weight:800;color:#145f55}
.road-guided{background:#183f39;color:#fff;border-radius:15px;padding:19px;margin:14px 0 20px}
.road-guided .eyebrow{color:#a9d2c4}
.road-guided h3{font:800 29px/1 Impact,'Arial Narrow',sans-serif;margin:8px 0}
.road-guided p{max-width:850px;font-size:11px;line-height:1.6;color:#d9e7df;margin:0}
.road-guided-stat{font:800 34px Impact,'Arial Narrow',sans-serif;color:#dfbd82;margin:12px 0 4px}
.road-guided-actions{display:flex;justify-content:space-between;align-items:center;gap:9px;flex-wrap:wrap;margin-top:14px}
.road-guided-actions button{background:#f5faf6;color:#183f39;border:1px solid #f5faf6;border-radius:8px;padding:8px 11px;font-size:9px;font-weight:750}
.road-guided-actions span{font-size:9px;color:#b9d0c6}
.road-glossary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:12px 0 18px}
.road-glossary-card{border:1px solid #e2eae4;border-radius:10px;padding:12px;background:#f9fbf9;min-width:0}
.road-glossary-card strong{font:800 17px Impact,'Arial Narrow',sans-serif;color:#155f55;display:block;margin-bottom:5px}
.road-glossary-card p{font-size:9px;line-height:1.5;color:#6b7b72;margin:0}
.road-explorer{margin:16px 0 20px}
.road-explorer-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:9px 0 12px}
.road-explorer-tools input,.road-explorer-tools select{border:1px solid #dce5df;background:#fbfcfa;border-radius:8px;padding:9px 10px;color:#29483e;font-size:10px}
.road-explorer-tools input{flex:1;min-width:220px}
.road-explorer-tools button{border:1px solid #cfdcd4;background:#f6faf7;color:#214b43;border-radius:8px;padding:9px 11px;font-size:10px;font-weight:750}
.road-explorer-count{font-size:9px;color:#87958d;margin-left:auto}
.road-explorer .data-table{min-width:920px}.table-district-button{border:0;background:transparent;color:#155f55;font:650 10px Geist,Inter,sans-serif;padding:0;text-align:left}.table-district-button:hover{text-decoration:underline}
.road-note{font-size:9px;line-height:1.6;color:#819087;margin-top:10px}
.road-map-control{display:flex;justify-content:flex-end;align-items:center;gap:7px;margin:-3px 0 9px;font-size:9px;color:#6b7e74}
.road-map-control select{max-width:245px;border:1px solid #dce5df;background:#fbfcfa;border-radius:7px;padding:7px 9px;color:#29473e;font-size:10px}
@media(max-width:900px){.road-intro-grid{grid-template-columns:1fr}.road-summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.road-glossary{grid-template-columns:repeat(2,minmax(0,1fr))}.road-story-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.road-summary-card strong{font-size:23px}.road-division-grid,.road-story-grid{grid-template-columns:1fr}.road-leader-grid{grid-template-columns:1fr 1fr}.road-glossary{grid-template-columns:1fr 1fr}.road-share-row{grid-template-columns:18px 63px minmax(30px,1fr) 59px 40px;gap:5px;padding:5px 2px}.road-share-value,.road-share-pct{font-size:8px}.road-explorer-tools input{min-width:100%}.road-map-control{justify-content:flex-start;flex-wrap:wrap}}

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
  const [ranking, setRanking] = useState('All districts');
  const [mapMetricLabel, setMapMetricLabel] = useState(map[0]);
  const [compare, setCompare] = useState<string[]>([]);

  const records = (json?.important_indicators ?? json?.data ?? []) as any[];
  const metrics: MetricConfig[] = useMemo(() => [
    ...ratios.map(([label, f]) => ({ label, f })),
    ...cols.map(([key, label]) => ({ label, key, f: (row: Row) => row.g(key) })),
  ], [cols, ratios]);
  const allRows = useMemo(() => DISTRICTS
    .map((name) => toRow(findDistrictRecord(records, name), name)), [records]);
  const rows = useMemo(() => allRows
    .filter((row) => division === 'All' || DIV[row.n] === division), [allRows, division]);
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
  const pickDistrict = (name: string) => { if (division !== 'All' && DIV[name] !== division) setDivision('All'); setSelected(name); };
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

  const mapMetric = metrics.find((item) => item.label === mapMetricLabel)?.f ?? map[1];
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
        <label><span>Map colour</span><select value={mapMetricLabel} onChange={(event) => setMapMetricLabel(event.target.value)}>{metrics.map((item) => <option key={item.label}>{item.label}</option>)}</select></label>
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
          <SectionHeading eyebrow="03 / GEOGRAPHIC PATTERN" title="Where are the differences?" description={`The map is shaded by ${mapMetricLabel.toLowerCase()}. Use the independent map selector above; selecting a district updates its profile and comparison.`}/>
          {districtMap && <svg className="district-map" viewBox="0 0 500 340" role="group" aria-label="Interactive map of Vidarbha districts">
            {districtMap.features.map((feature: any) => {
              const name = feature.properties?.name ?? feature.properties?.district ?? '';
              const isSelected = selected === name;
              const path = districtMap.path(feature) ?? '';
              return <g key={name} className={`map-district ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`Select ${name}`} onClick={() => pickDistrict(name)} onKeyDown={(event: { key: string; preventDefault: () => void }) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pickDistrict(name); } }}>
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
        {children({ rows, allRows, sel: selected, pick: pickDistrict, json })}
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


const WIDTHS = [
  { key: 'road_length_7_0m_km', label: '7.0 m', color: '#167C70' },
  { key: 'road_length_5_5m_km', label: '5.5 m', color: '#77A89A' },
  { key: 'road_length_3_75m_km', label: '3.75 m', color: '#D69A4B' },
  { key: 'other_road_length_km', label: 'Other', color: '#8C9A92' },
];

function RoadShareList({ rows, total, selected, onPick }: { rows: Row[]; total: number; selected: string; onPick: (name: string) => void }) {
  const sorted = [...rows].filter((row) => Number.isFinite(row.g('total_road_length_km'))).sort((a, b) => b.g('total_road_length_km') - a.g('total_road_length_km'));
  return <div className="road-share-list">{sorted.map((row, index) => {
    const value = row.g('total_road_length_km');
    const share = total ? value / total * 100 : NaN;
    const tip = `${row.n}: ${fmt(value)} km · ${fmt(share, 2)}% of the Vidarbha total. This is the district's own share, not a cumulative share.`;
    return <button type="button" key={row.n} className={`road-share-row tip-trigger ${selected === row.n ? 'is-selected' : ''}`} data-tip={tip} title={tip} aria-pressed={selected === row.n} onClick={() => onPick(row.n)}>
      <span className="bar-rank">{String(index + 1).padStart(2, '0')}</span><span className="bar-label">{row.n}</span><span className="road-share-track"><i style={{ width: `${Math.max(0, Math.min(100, share))}%` }}/></span><b className="road-share-value">{fmt(value)} km</b><b className="road-share-pct">{fmt(share, 1)}%</b>
    </button>;
  })}</div>;
}

function RoadLengthInsights({ rows, allRows, sel, pick, json }: Ctx) {
  const [storyStep, setStoryStep] = useState(0);
  const [search, setSearch] = useState('');
  const [tableDivision, setTableDivision] = useState('All');
  const [sortKey, setSortKey] = useState('total_road_length_km');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  const total = sum(allRows.map((row) => row.g('total_road_length_km')));
  const categoryTotals = WIDTHS.map((item) => ({ ...item, value: sum(allRows.map((row) => row.g(item.key))), share: total ? sum(allRows.map((row) => row.g(item.key))) / total * 100 : NaN }));
  const leader = top(allRows, (row) => row.g('total_road_length_km'));
  const smallest = low(allRows, (row) => row.g('total_road_length_km'));
  const mean = average(allRows.map((row) => row.g('total_road_length_km')));
  const med = median(allRows.map((row) => row.g('total_road_length_km')));
  const divisions = (['Amravati', 'Nagpur'] as const).map((name) => {
    const divisionRows = allRows.filter((row) => DIV[row.n] === name);
    const divisionTotal = sum(divisionRows.map((row) => row.g('total_road_length_km')));
    return {
      name,
      count: divisionRows.length,
      total: divisionTotal,
      share: total ? divisionTotal / total * 100 : NaN,
      average: divisionRows.length ? divisionTotal / divisionRows.length : NaN,
      widths: WIDTHS.map((item) => ({ ...item, value: sum(divisionRows.map((row) => row.g(item.key))) })),
    };
  });
  const leaders = WIDTHS.map((item) => ({ label: `${item.label} breadth category`, row: top(allRows, (row) => row.g(item.key)), value: top(allRows, (row) => row.g(item.key))?.g(item.key) ?? NaN }));
  const totalLeaderShare = total && leader ? leader.g('total_road_length_km') / total * 100 : NaN;

  const storyItems = [
    { title: 'Start with the reported total', stat: `${fmt(total)} km`, body: `The 11 Vidarbha district rows add up to ${fmt(total)} kilometres of reported road length for 2024–25. This is a sum of district totals, not a measurement of road quality or travel access.` },
    { title: 'The “Other” category is the largest', stat: `${fmt(categoryTotals[3].share, 1)}%`, body: `The source records ${fmt(categoryTotals[3].value)} km under “Other Road Length”. The dataset does not provide a more detailed definition of this category, so the dashboard keeps the source label.` },
    { title: 'Nagpur division has the larger total', stat: `${fmt(divisions[1].share, 1)}%`, body: `Nagpur division records ${fmt(divisions[1].total)} km across ${divisions[1].count} districts. Amravati division records ${fmt(divisions[0].total)} km across ${divisions[0].count} districts.` },
    { title: 'Nagpur district ranks first', stat: `${fmt(leader?.g('total_road_length_km') ?? NaN)} km`, body: `${leader?.n ?? 'The leading district'} has the largest reported total. ${smallest?.n ?? 'The lowest district'} has the smallest total at ${fmt(smallest?.g('total_road_length_km') ?? NaN)} km. The larger number alone does not prove better road connectivity.` },
    { title: 'Width categories have different leaders', stat: '4 categories', body: `Yavatmal leads the 7.0 m category, Nagpur leads 5.5 m and Other, while Buldhana leads the 3.75 m category. These are source breadth groups; they should not be translated into lane counts or road-condition grades.` },
    { title: 'Four districts have a 1 km mismatch', stat: '±1 km', body: 'For Bhandara and Chandrapur, the four width components add to 1 km less than the reported total. For Gondia and Wardha, they add to 1 km more. The page preserves both sets of source values without silently adjusting them.' },
  ];

  const filteredRows = allRows.filter((row) => {
    const matchesSearch = row.n.toLowerCase().includes(search.trim().toLowerCase());
    const matchesDivision = tableDivision === 'All' || DIV[row.n] === tableDivision;
    return matchesSearch && matchesDivision;
  }).sort((a, b) => {
    const diff = a.g(sortKey) - b.g(sortKey);
    return sortDirection === 'desc' ? -diff : diff;
  });

  const downloadCsv = () => {
    const headers = ['District', 'Division', '7.0 m breadth (km)', '5.5 m breadth (km)', '3.75 m breadth (km)', 'Other road length (km)', 'Total road length (km)', 'Share of Vidarbha total (%)'];
    const values = filteredRows.map((row) => [row.n, DIV[row.n], ...WIDTHS.map((item) => row.g(item.key)), row.g('total_road_length_km'), total ? (row.g('total_road_length_km') / total * 100).toFixed(2) : '']);
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [headers, ...values].map((line) => line.map(escape).join(',')).join('\r\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'vidarbha-road-length-2024-25.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return <>
    <section className="road-summary-grid" aria-label="Vidarbha road network summary">
      <div className="road-summary-card"><span>Reported total road length</span><strong>{fmt(total)} km</strong><small>Sum of 11 Vidarbha district totals · 2024–25</small></div>
      <div className="road-summary-card"><span>Largest district network</span><strong>{leader?.n ?? '—'}</strong><small>{fmt(leader?.g('total_road_length_km') ?? NaN)} km · {fmt(totalLeaderShare, 1)}% of Vidarbha total</small></div>
      <div className="road-summary-card"><span>Largest breadth category</span><strong>{fmt(categoryTotals[3].share, 1)}%</strong><small>“Other” · {fmt(categoryTotals[3].value)} km</small></div>
      <div className="road-summary-card"><span>Average per district</span><strong>{fmt(mean)} km</strong><small>Median {fmt(med)} km · simple district average</small></div>
      <p className="road-note">The region-wide summary and contribution shares always cover all 11 Vidarbha districts, even when the division filter above narrows the ranking and map.</p>
    </section>

    <div className="road-intro-grid">
      <ChartCard eyebrow="A / REGION-WIDE COMPOSITION" title="How is the reported network distributed by breadth?" description="The four breadth categories are added across all 11 Vidarbha districts. Percentages use the sum of reported district totals as the denominator.">
        <div className="road-composition">
          <div className="road-composition-track" role="img" aria-label={categoryTotals.map((item) => `${item.label}: ${fmt(item.share, 1)} percent`).join(', ')}>{categoryTotals.map((item) => <span key={item.key} title={`${item.label}: ${fmt(item.value)} km (${fmt(item.share, 1)}%)`} style={{ width: `${Math.max(0, item.share)}%`, background: item.color }}/>)}</div>
          <div className="road-composition-list">{categoryTotals.map((item) => <div className="road-composition-item" key={item.key}><span><i style={{ background: item.color }}/>{item.label} breadth</span><strong>{fmt(item.value)} km</strong><small>{fmt(item.share, 1)}% of reported total</small></div>)}</div>
        </div>
        <p className="road-note">“Other” is retained as named in the source; no more detailed breadth definition is supplied in this dataset.</p>
      </ChartCard>
      <ChartCard eyebrow="B / INDIVIDUAL DISTRICT CONTRIBUTION" title="How much does each district contribute?" description="Each percentage is that district’s own reported total divided by the Vidarbha total. These percentages are not cumulative.">
        <RoadShareList rows={allRows} total={total} selected={sel} onPick={pick}/>
        <div className="chart-axis-note"><span>Bar length = share on a 0–100% scale</span><span>All district shares sum to 100%</span></div>
      </ChartCard>
    </div>

    <SplitStory story={<StoryCard eyebrow="READ THE WIDTH MIX" title="Each bar shows the composition, not a route map" note="The four segments are the recorded breadth components, scaled within each district. They do not show where roads run or whether they are in good condition.">
      <p>The current view contains <strong>{rows.length} districts</strong>. Choose a district row to sync the map and profile above.</p>
      <p>In four districts, component sums differ from the reported total by exactly 1 km. This chart compares the component fields; the official total field stays separate.</p>
    </StoryCard>}>
      <ChartCard eyebrow="C / DISTRICT WIDTH MIX" title="How does each district's width mix differ?" description="Each row is scaled to its component sum. Select a row to focus that district.">
        <Legend items={WIDTHS.map((item) => ({ label: item.label === 'Other' ? 'Other road length' : `${item.label} breadth`, color: item.color }))}/>
        <StackedBars rows={rows} segments={WIDTHS} selected={sel} onPick={pick} format={(value) => `${fmt(value)} km`} showTotal={false}/>
      </ChartCard>
    </SplitStory>

    <div className="visual-story-grid">
      <ChartCard eyebrow="D / CATEGORY LEADERS" title="Which district leads each breadth group?" description="The district with the highest absolute kilometres in each source-defined category.">
        <div className="road-leader-grid">{leaders.map((item) => <button type="button" key={item.label} className="road-leader-card" onClick={() => item.row && pick(item.row.n)} aria-label={`Select ${item.row?.n ?? 'district'} for ${item.label}`}><span>{item.label}</span><strong>{item.row?.n ?? '—'}</strong><small>{fmt(item.value)} km recorded</small></button>)}</div>
      </ChartCard>
      <StoryCard eyebrow="READ THIS BEFORE COMPARING" title="More kilometres do not automatically mean better roads" note="This is a network-length dataset. To evaluate road quality or access, it needs complementary data such as condition, population, area, travel time and traffic, with compatible definitions and dates.">
        <p>The source reports the <strong>length of roads</strong> grouped by breadth. It does not report road surface condition, potholes, maintenance status, traffic volume or how many people can reach a road.</p>
        <p>A district can have a longer network because it is geographically larger or has more settlements. This page does not adjust road length for land area or population.</p>
      </StoryCard>
    </div>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">D / DIVISION LENS</span><h2>How do the two divisions compare?</h2></div><p>Division totals are sums of recorded district totals. The per-district average is a simple arithmetic average, not a population- or area-adjusted measure.</p></div>
      <div className="road-division-grid">{divisions.map((item) => <div className="road-division-card" key={item.name}>
        <h3>{item.name} Division</h3><p>{item.count} Vidarbha districts in this comparison</p>
        <div className="road-division-total">{fmt(item.total)} km</div>
        <div className="road-division-track"><i style={{ width: `${item.share}%` }}/></div>
        <div className="road-division-stats"><div><span>Share of Vidarbha total</span><b>{fmt(item.share, 1)}%</b></div><div><span>Average per district</span><b>{fmt(item.average)} km</b></div>{item.widths.map((width) => <div key={width.key}><span>{width.label === 'Other' ? 'Other road length' : `${width.label} breadth`}</span><b>{fmt(width.value)} km</b></div>)}</div>
      </div>)}</div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">E / SIX THINGS TO NOTICE</span><h2>What does the data tell us?</h2></div><p>These are descriptive findings from one reporting period. They do not establish a trend or a causal explanation.</p></div>
      <div className="road-story-grid">{storyItems.map((item, index) => <article className="road-story-card" key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p><b>{item.stat}</b><br/>{item.body}</p></article>)}</div>
    </section>

    <section className="road-guided" aria-live="polite">
      <span className="eyebrow">F / GUIDED STORY MODE</span>
      <h3>{storyItems[storyStep].title}</h3>
      <div className="road-guided-stat">{storyItems[storyStep].stat}</div>
      <p>{storyItems[storyStep].body}</p>
      <div className="road-guided-actions"><button type="button" onClick={() => setStoryStep((step) => Math.max(0, step - 1))} disabled={storyStep === 0}>← Previous</button><span>Step {storyStep + 1} of {storyItems.length}</span><button type="button" onClick={() => setStoryStep((step) => Math.min(storyItems.length - 1, step + 1))} disabled={storyStep === storyItems.length - 1}>Next insight →</button></div>
    </section>

    <section className="topic-content">
      <div className="content-intro"><div><span className="eyebrow">G / THE DEFINITIONS</span><h2>What do the labels mean?</h2></div><p>The values are kilometres of road length grouped under a stated breadth in metres.</p></div>
      <div className="road-glossary">
        <div className="road-glossary-card"><strong>7.0 m breadth</strong><p>Length of roads classified in the source under a 7.0-metre breadth category.</p></div>
        <div className="road-glossary-card"><strong>5.5 m breadth</strong><p>Length of roads classified in the source under a 5.5-metre breadth category.</p></div>
        <div className="road-glossary-card"><strong>3.75 m breadth</strong><p>Length of roads classified in the source under a 3.75-metre breadth category.</p></div>
        <div className="road-glossary-card"><strong>Other road length</strong><p>The source’s separate “Other” category. This file does not explain the detailed widths included in it.</p></div>
      </div>
      <div className="panel"><p className="profile-help"><b>Units:</b> km = kilometre, a unit of length. m = metre, a unit of breadth. These categories are not lane counts, road-surface types or road-condition ratings. One reporting year is available here (2024–25), so a time trend cannot be calculated from this dataset alone.</p></div>
    </section>

    <section className="panel road-explorer">
      <div className="compare-heading"><div><span className="eyebrow">H / DATA EXPLORER</span><h2>Search and inspect every district</h2><p>All 11 Vidarbha districts, with source values and each district’s own share of the Vidarbha total.</p></div></div>
      <div className="road-explorer-tools"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search district name…" aria-label="Search district name"/><select value={tableDivision} onChange={(event) => setTableDivision(event.target.value)} aria-label="Filter explorer by division"><option>All</option><option>Amravati</option><option>Nagpur</option></select><select value={sortKey} onChange={(event) => setSortKey(event.target.value)} aria-label="Sort district table"><option value="total_road_length_km">Sort: total road length</option>{WIDTHS.map((item) => <option key={item.key} value={item.key}>Sort: {item.label} category</option>)}</select><button type="button" onClick={() => setSortDirection((direction) => direction === 'desc' ? 'asc' : 'desc')}>Order: {sortDirection === 'desc' ? 'High → low' : 'Low → high'}</button><button type="button" onClick={downloadCsv}>Export CSV ↓</button><span className="road-explorer-count">{filteredRows.length} districts</span></div>
      <div className="compare-table-wrap"><table className="data-table"><thead><tr><th>District</th><th>Division</th><th>7.0 m (km)</th><th>5.5 m (km)</th><th>3.75 m (km)</th><th>Other (km)</th><th>Total (km)</th><th>Vidarbha share</th></tr></thead><tbody>{filteredRows.map((row) => <tr key={row.n}><td><button type="button" className="table-district-button" onClick={() => pick(row.n)}>{row.n}</button></td><td>{DIV[row.n]}</td>{WIDTHS.map((item) => <td key={item.key}>{fmt(row.g(item.key))}</td>)}<td><b>{fmt(row.g('total_road_length_km'))}</b></td><td>{fmt(row.g('total_road_length_km') / total * 100, 1)}%</td></tr>)}</tbody></table></div>
      <p className="road-note">CSV export follows the current search and division filter. Share is calculated as the district’s reported total divided by 95,308 km; it is an individual share, not cumulative share.</p>
    </section>

    <details className="source-details">
      <summary>Source, coverage and methodology</summary>
      <div className="source-content"><p><b>Source title:</b> {json.metadata?.title ?? 'Classification of District-wise Road Length According to Breadth'}</p><p><b>Annexure:</b> {json.metadata?.annexure ?? '9.3'} · <b>Reporting period:</b> {json.metadata?.reporting_period ?? '2024–25'} · <b>Unit:</b> Kilometres (km)</p><p><b>Source file:</b> {json.metadata?.source_file ?? 'District wise road length.pdf'}</p><p><b>Coverage:</b> The source contains {json.validation?.extracted_district_rows ?? '35'} Maharashtra district records; this map-based dashboard focuses on the 11 Vidarbha districts.</p><p><b>Calculation:</b> Division totals and the Vidarbha total are sums of the published district total field. District share = district total ÷ Vidarbha total × 100. Category shares = sum of each breadth component ÷ sum of district total fields × 100.</p><p><b>Source discrepancy:</b> The four component fields differ from the published total by 1 km in Bhandara (components 1 km lower), Chandrapur (1 km lower), Gondia (1 km higher) and Wardha (1 km higher). The dashboard does not alter source values. Category composition uses component fields; totals and district shares use the published total field.</p><p><b>Interpretation:</b> The dataset does not contain road geometry, surface condition, travel time, traffic, maintenance responsibility, population coverage or area-adjusted road density. A longer recorded network is not automatically a better road network.</p><p><b>Source validation:</b> {json.validation ? `${json.validation.extracted_district_rows ?? 'Not stated'} extracted rows; duplicate district keys: ${json.validation.duplicate_district_keys?.length ?? 'not stated'}; review-required rows: ${json.validation.review_required_rows ?? 'not stated'}; readiness: ${json.validation.ready_for_dashboard === true ? 'marked ready' : json.validation.ready_for_dashboard === false ? 'review required' : 'not specified'}.` : 'No validation metadata supplied.'}</p></div>
    </details>
  </>;
}

export default function Page() {
  const cols: [string, string][] = [...WIDTHS.map(({ key, label }) => [key, `${label} breadth (km)`] as [string, string]), ['total_road_length_km', 'Total road length (km)']];
  return <DashboardLayout id="road-length" period="2024–25 · kilometres (km) · Annexure 9.3" file="district_wise_road_length" color="#167C70" metricDefault="Total road length (km)"
    note="The source reports district road length by breadth category. The values describe kilometres of recorded road network, not road condition or access. The published total field is used for district and division totals; the four breadth components are retained separately for composition. Bhandara and Chandrapur components sum to 1 km below their published total; Gondia and Wardha sum to 1 km above it."
    ratios={[
      ["7.0 m breadth share (%)", (r) => r.g('road_length_7_0m_km') / r.g('total_road_length_km') * 100],
      ["5.5 m breadth share (%)", (r) => r.g('road_length_5_5m_km') / r.g('total_road_length_km') * 100],
      ["3.75 m breadth share (%)", (r) => r.g('road_length_3_75m_km') / r.g('total_road_length_km') * 100],
      ["Other breadth share (%)", (r) => r.g('other_road_length_km') / r.g('total_road_length_km') * 100],
    ]}
    cols={cols} map={['Total road length (km)', (r) => r.g('total_road_length_km')]}
    head={(currentRows) => { const currentTotal = sum(currentRows.map((r) => r.g('total_road_length_km'))); const leader = top(currentRows, (r) => r.g('total_road_length_km')); return leader ? `${fmt(currentTotal)} km of reported road length across this view. ${leader.n} has the largest district total at ${fmt(leader.g('total_road_length_km'))} km.` : 'Explore district road length and breadth composition.'; }}>
    {({ rows, allRows, sel, pick, json }) => <RoadLengthInsights rows={rows} allRows={allRows} sel={sel} pick={pick} json={json}/>}
  </DashboardLayout>;
}
