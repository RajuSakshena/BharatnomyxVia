import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/geist/400.css';
import '@fontsource/geist/500.css';
import '@fontsource/geist/600.css';
import '@fontsource/geist/700.css';
import '@fontsource/geist-mono/400.css';

const APP_CSS = `
:root{font-family:Geist,Inter,system-ui,sans-serif;color:#172c2b;background:#f5f7f4;font-synthesis:none;text-rendering:optimizeLegibility;font-weight:400}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;min-width:320px;background:#f5f7f4}button,select{font:inherit}button{cursor:pointer}a{color:inherit}:focus-visible{outline:3px solid #d49b50;outline-offset:3px}
.top{height:62px;display:flex;align-items:center;justify-content:space-between;padding:0 max(24px,calc((100vw - 1380px)/2));background:rgba(255,255,255,.92);border-bottom:1px solid #dfe6e1;position:sticky;top:0;z-index:50;backdrop-filter:blur(14px)}
.top a{text-decoration:none;color:#172c2b;font-weight:800;letter-spacing:.045em;font-size:13px;display:flex;align-items:center;gap:10px}.brand-mark{width:28px;height:28px;background:#172c2b;color:#fff;border-radius:8px;display:grid;place-items:center;font:800 16px Impact,'Arial Narrow',sans-serif;letter-spacing:0}.top span{font-size:10px;color:#667672;font-weight:600;letter-spacing:.1em;text-transform:uppercase}.top .top-right{font-size:11px;color:#667672;font-weight:500;letter-spacing:0}
.loading-shell{max-width:760px;margin:80px auto;text-align:center;color:#667672;padding:24px}.loading-mark{margin:auto auto 12px;width:45px;height:45px;border-radius:13px;background:#172c2b;color:#fff;display:grid;place-items:center;font:800 23px Impact,'Arial Narrow',sans-serif}.loading-track{height:4px;background:#e4ebe6;max-width:280px;border-radius:99px;margin:18px auto;overflow:hidden}.loading-track i{display:block;width:38%;height:100%;background:#167c70;animation:load 1.25s ease-in-out infinite}@keyframes load{0%{transform:translateX(-110%)}100%{transform:translateX(300%)}}
`;

const files = import.meta.glob<{ default: ComponentType }>('./pages/*.tsx');
const pages = Object.fromEntries(Object.entries(files).map(([path, loader]) => [path.slice(8, -4), lazy(loader)]));

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onHashChange = () => { setHash(location.hash); window.scrollTo({ top: 0, behavior: 'auto' }); };
    addEventListener('hashchange', onHashChange);
    return () => removeEventListener('hashchange', onHashChange);
  }, []);
  const Page = pages[hash.slice(2)] ?? pages.home;
  return <>
    <style>{APP_CSS}</style>
    <div className="top">
      <a href="#/" aria-label="Bharatnomy VIA district intelligence home"><span className="brand-mark">V</span> BHARATNOMY <span>for VIA</span></a>
      <div className="top-right">Vidarbha · District intelligence</div>
    </div>
    <Suspense fallback={<div className="loading-shell"><div className="loading-mark">VIA</div><p>Opening the district story…</p><div className="loading-track"><i/></div></div>}>
      <Page key={hash}/>
    </Suspense>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
