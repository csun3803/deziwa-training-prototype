import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { LogoMark } from "./LogoMark";
import { resetTrainingData } from "@/data/runtime";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { isStaffRole } from "@/lib/domain";
import { STAFF_NAV, learnerRailTab, matchStaffNav, sidenavGroups } from "@/lib/navigation";

export interface ChromeOpts {
  noSide?: boolean;
  hideHead?: boolean;
  back?: string;
  title?: string;
  crumb?: string[];
}

function searchRecord(search: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (search && typeof search === "object") {
    for (const [k, v] of Object.entries(search as Record<string, unknown>)) {
      if (v == null || v === "") continue;
      out[k] = String(v);
    }
    return out;
  }
  const raw = String(search || "");
  const q = raw.startsWith("?") ? raw.slice(1) : raw;
  if (!q) return out;
  q.split("&").forEach((p) => {
    const [k, v] = p.split("=");
    if (k) out[decodeURIComponent(k)] = decodeURIComponent(v || "");
  });
  return out;
}

function Crumb({ items }: { items: string[] }) {
  return (
    <>
      {items.map((c, i) =>
        i === items.length - 1 ? (
          <span className="crumb-current" key={c}>
            {c}
          </span>
        ) : (
          <span key={c + i}>
            <span>{c}</span>
            <span className="crumb-sep">/</span>
          </span>
        ),
      )}
    </>
  );
}

function TopMeta() {
  const user = useUser();
  const navigate = useNavigate();
  const { commit } = useTrainingData();
  if (!user) return null;
  return (
    <div className="top-meta">
      <button type="button" className="pad-link" onClick={() => resetTrainingData(true)}>
        重置演示
      </button>
      {isStaffRole(user.role) ? (
        <span className="lang">
          <b>中文</b> EN
        </span>
      ) : null}
      <span className="user-chip">
        <span className="user-avatar">{user.name.slice(0, 1)}</span>
        {user.name}
      </span>
      <button
        type="button"
        className="pad-link"
        onClick={() => {
          commit((d) => {
            d.session.userId = null;
          });
          void navigate({ to: isStaffRole(user.role) ? "/admin/login" : "/login" });
        }}
      >
        登出
      </button>
    </div>
  );
}

function LearnerRail() {
  const user = useUser();
  const { data, commit } = useTrainingData();
  const location = useLocation();
  if (!user || !data) return null;
  const tab = learnerRailTab(location.pathname, searchRecord(location.search));
  const items = [
    { id: "course", name: "课程", to: "/learn" },
    { id: "exam", name: "考试", to: "/learn?tab=exam" },
  ];
  return (
    <>
      <Link className="rail-user" to="/archive">
        <span className="rail-avatar">{user.name.slice(0, 1)}</span>
        <strong>{user.name}</strong>
      </Link>
      <nav className="rail-nav" aria-label="学员功能">
        {items.map((t) => (
          <Link key={t.id} className={`rail-link${tab === t.id ? " is-active" : ""}`} to={t.to}>
            {t.id === "course" ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M6 3.75h11.25A2.25 2.25 0 0 1 19.5 6v14.25H7.5A1.5 1.5 0 0 0 6 21.75V5.25A1.5 1.5 0 0 1 7.5 3.75H6zm0 18h12.75V21H7.5a.75.75 0 0 1 0-1.5H18.75v-1.5H7.5A2.25 2.25 0 0 0 6 20.25z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M4.5 16.7 15.2 6l2.8 2.8L7.3 19.5H4.5v-2.8zm13.4-9.2 1.4-1.4c.4-.4.4-1 0-1.4L17.3 3.3c-.4-.4-1-.4-1.4 0l-1.4 1.4 2.8 2.8z" />
              </svg>
            )}
            <span>{t.name}</span>
          </Link>
        ))}
      </nav>
      <button
        type="button"
        className="rail-fold"
        aria-label={data.session.railFold ? "展开导航" : "收起导航"}
        onClick={() =>
          commit((d) => {
            d.session.railFold = !d.session.railFold;
          })
        }
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" d="MD010 3.5 5.5 8 10 12.5" />
        </svg>
      </button>
    </>
  );
}

export function AppChrome({ children, opts }: { children?: ReactNode; opts?: ChromeOpts }) {
  const user = useUser();
  const { data } = useTrainingData();
  const location = useLocation();
  const pathname = location.pathname;
  const hideHead = opts?.hideHead;
  const back = opts?.back;
  const title = opts?.title;
  const noSideOpt = opts?.noSide;
  const crumb = opts?.crumb;

  if (!user || !data) return <>{children ?? <Outlet />}</>;

  if (user.role === "learner") {
    const noSide = noSideOpt || pathname.startsWith("/course") || pathname.startsWith("/sim") || pathname === "/exam";
    return (
      <div className="app is-learner">
        <header className="topbar dark-nav">
          <div className="brand">
            <LogoMark />
            <strong>孪生三维仿真培训（学员）</strong>
          </div>
          <TopMeta />
        </header>
        <div className={`body${noSide ? " no-side" : ""}${!noSide && data.session.railFold ? " is-rail-fold" : ""}`}>
          <aside className="sidenav learner-rail" aria-label="学员导航">
            <LearnerRail />
          </aside>
          <div className="workspace">
            {back ? (
              <div className="focus-head">
                <Link className="btn-back" to={back} aria-label="返回">
                  返回
                </Link>
                {title ? <strong className="focus-title">{title}</strong> : null}
              </div>
            ) : null}
            {hideHead || back ? null : <div className="main-head">{crumb ? <Crumb items={crumb} /> : null}</div>}
            <main className="main" id="main">
              {children ?? <Outlet />}
            </main>
          </div>
        </div>
      </div>
    );
  }

  const matched = matchStaffNav(pathname);
  const activeTab = matched?.tab || STAFF_NAV[0];
  const noSide = noSideOpt || (activeTab?.pages.length || 0) < 2;
  const path = pathname;
  const hasGroup = activeTab.pages.some((p) => p.group);

  return (
    <div className="app">
      <header className="topbar dark-nav">
        <div className="brand">
          <LogoMark />
          <strong>孪生三维仿真培训</strong>
        </div>
        <nav className="tabs" aria-label="一级功能">
          {STAFF_NAV.map((t) => {
            const on = t.id === activeTab?.id;
            return (
              <Link key={t.id} className={`tab dark-nav-item${on ? " is-active" : ""}`} to={t.pages[0].to}>
                {t.name}
              </Link>
            );
          })}
        </nav>
        <TopMeta />
      </header>
      <div className={`body${noSide ? " no-side" : ""}`}>
        <nav className="sidenav" aria-label="当前功能下的页面">
          {hasGroup
            ? sidenavGroups(activeTab).map((g) => (
                <div className="sidenav-section" key={g.label || "_"}>
                  {g.label ? <h3 className="sidenav-group">{g.label}</h3> : null}
                  <div className="sidenav-links">
                    {g.pages.map((p) => (
                      <Link key={p.id} to={p.to} className={path === p.to || path.startsWith(p.to + "/") ? "is-active" : ""}>
                        {p.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            : (
              <div className="sidenav-links">
                {activeTab.pages.map((p) => (
                  <Link key={p.id} to={p.to} className={path === p.to || path.startsWith(p.to + "/") ? "is-active" : ""}>
                    {p.name}
                  </Link>
                ))}
              </div>
            )}
        </nav>
        <div className="workspace">
          {back ? (
            <div className="focus-head">
              <Link className="btn-back" to={back} aria-label="返回">
                返回
              </Link>
              {title ? <strong className="focus-title">{title}</strong> : null}
            </div>
          ) : null}
          {hideHead || back ? null : (
            <div className="main-head">
              {crumb ? <Crumb items={crumb} /> : matched ? <Crumb items={[matched.tab.name, matched.page.name]} /> : null}
            </div>
          )}
          <main className="main" id="main">
            {children ?? <Outlet />}
          </main>
        </div>
      </div>
    </div>
  );
}
