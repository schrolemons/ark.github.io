import {useEffect, useRef, useState} from "react";
import {useStore} from "@nanostores/react";
import {viewIndex, readyToTouch, isFooterVisible, informationCount} from "../../components/store/rootLayoutStore";
import {directions} from "../../components/store/lineDecoratorStore";
import {navigateRoute, useHashRoute} from "../../components/useHashRoute";
import Footer from "./components/Footer";
import config from "../../../arknights.config";
import "./More.css";

const links = [
  {slug: "repository", title: "模板仓库", subtitle: "REPOSITORY", url: "https://github.com/Yue-plus/astro-arknights"},
  {slug: "documentation", title: "相关文档", subtitle: "DOCUMENTATION", url: "https://world.sch-nie.com/archives/"},
  {slug: "author_profile", title: "作者主页", subtitle: "AUTHOR PROFILE", url: "https://github.com/schrolemons"},
];

function SiteStatus({active}: {active: boolean}) {
  const [status, setStatus] = useState('检测中');
  const builtAt = document.getElementById('root-page-views')?.dataset.builtAt;
  const date = builtAt && new Date(builtAt).toLocaleDateString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai'
  }).replaceAll('/', '.');

  useEffect(() => {
    if (!active) return;
    let request: AbortController | undefined;
    let timer: number;
    const check = async () => {
      request?.abort();
      window.clearTimeout(timer);
      if (!navigator.onLine) { setStatus('离线'); return; }
      const current = new AbortController();
      request = current;
      timer = window.setTimeout(() => { current.abort(); setStatus('超时'); }, 6000);
      try {
        const response = await fetch(location.pathname, {
          method: 'HEAD', cache: 'no-store', signal: current.signal
        });
        if (!current.signal.aborted) setStatus(response.ok ? '在线' : '异常');
      } catch {
        if (!current.signal.aborted) setStatus('无法连接');
      } finally {
        if (request === current) window.clearTimeout(timer);
      }
    };
    void check();
    window.addEventListener('online', check);
    window.addEventListener('offline', check);
    return () => {
      request?.abort();
      window.clearTimeout(timer);
      window.removeEventListener('online', check);
      window.removeEventListener('offline', check);
    };
  }, [active]);

  return <div className="more-status">
    <span className="more-legend" id="count-legend">
      <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2.5">
        <path d="M2 14V9 M7 14V2 M12 14V6" />
      </svg>自动统计
    </span>
    <span data-stat="online-status" data-online={status === '在线'} role="status">站点{status}</span>
    <span>最后更新 <time dateTime={builtAt} title="站点构建日期（北京时间）">{date}</time></span>
  </div>;
}

export default function More() {
  const index = useStore(viewIndex);
  const ready = useStore(readyToTouch);
  const expanded = useStore(isFooterVisible);
  const count = useStore(informationCount);
  const route = useHashRoute();
  const selected = route.section === "more" ? route.segments[0] : undefined;
  const active = index === config.navbar.items.length - 1 && ready;
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (active) directions.set({top: false, right: true, bottom: !expanded, left: false});
  }, [active, expanded]);

  useEffect(() => { isFooterVisible.set(false); }, [selected]);

  return <section data-more-page data-footer-visible={expanded} aria-label="更多信息"
    onKeyDown={e => {
      if (expanded && e.key === "Escape") {
        isFooterVisible.set(false);
        toggle.current?.focus({preventScroll: true});
      }
    }}>
    <div className="more-page-track">
      <div className="more-scene">
        <div className="more-title">
          <h1>SCHNIE:ARK</h1>
          <p>第九边缘：方舟</p>
          <div className="more-counts" role="group" aria-labelledby="count-legend" data-active={active}>
            <a target="_self" href="#information">情报<strong key={count} aria-label={count === null ? '暂无数据' : undefined}>{count ?? '—'}</strong></a>
            <a target="_self" href="#operator">角色<strong>{config.rootPage.OPERATOR.data.length}</strong></a>
            <a target="_self" href="#world">设定<strong>{config.rootPage.WORLD?.items.length}</strong></a>
            <span data-stat="project-records">项目<strong>{links.length}</strong></span>
            <span data-stat="navigation-sections">导航分区<strong>{config.navbar.items.length}</strong></span>
          </div>
          <SiteStatus active={active} />
        </div>
        <nav className="more-links" aria-label="相关链接">
          {links.map((item, i) => <a key={item.slug} href={item.url} target="_blank" rel="noreferrer"
            aria-label={item.title + " - " + item.subtitle} aria-current={selected === item.slug ? "true" : undefined}
            onClick={() => navigateRoute("more", [item.slug])}>
            <span className="more-number">0{i + 1}</span>
            <span>{item.title}<small>{item.subtitle}</small></span>
            <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5">
              <path d="M4 20 20 4M5 4h15v15" />
            </svg>
          </a>)}
        </nav>
        <div className="more-tools">
          <a href="#index" target="_self"><span aria-hidden="true">↑</span>返回首页</a>
          <button type="button" ref={toggle} aria-expanded={expanded} aria-controls="more-footer"
            onClick={() => isFooterVisible.set(!expanded)}>
            {expanded ? "收起" : "站点信息"}<span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
          </button>
        </div>
      </div>
      <Footer />
    </div>
  </section>;
}
