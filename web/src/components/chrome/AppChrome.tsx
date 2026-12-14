import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { LogoMark } from "./LogoMark";
import { resetTrainingData } from "@/data/runtime";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { isStaffRole } from "@/lib/domain";
import { STAFF_NAV, learnerRailTab, matchStaffNav, sidenavGroups } from "@/lib/navigation";
import { learnerPlanOpenTodos } from "@/lib/learner-plan-access";

export interface ChromeOpts {
  noSide?: boolean;
  hideHead?: boolean;
  back?: string;
  /** 若提供，顶栏「返回」为按钮并调用此回调（用于考试中途离开交卷等） */
  onBack?: () => void;
  title?: string;
  crumb?: string[];
  badge?: ReactNode;
  actions?: ReactNode;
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

function FocusHead({
  back,
  onBack,
  title,
  badge,
  actions,
}: {
  back?: string;
  onBack?: () => void;
  title?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="focus-head">
      {onBack ? (
        <button type="button" className="btn-back" onClick={onBack} aria-label="返回">
          返回
        </button>
      ) : back ? (
        <Link className="btn-back" to={back} aria-label="返回">
          返回
        </Link>
      ) : null}
      <div className="focus-head-main">
        {title ? <strong className="focus-title">{title}</strong> : null}
        {badge}
      </div>
      {actions ? <div className="focus-head-act">{actions}</div> : null}
    </div>
  );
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

function LearnerRailIcon({ id }: { id: string }) {
  if (id === "todo") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M8.25 3.75A2.25 2.25 0 0 0 6 6v12a2.25 2.25 0 0 0 2.25 2.25h9A2.25 2.25 0 0 0 19.5 18V8.56a2.25 2.25 0 0 0-.66-1.59l-3.81-3.81A2.25 2.25 0 0 0 13.44 2.25H8.25zm0 1.5h4.69v3.75a.75.75 0 0 0 .75.75h3.75V18a.75.75 0 0 1-.75.75h-9a.75.75 0 0 1-.75-.75V6c0-.414.336-.75.75-.75zm1.72 8.53 1.94 1.94 3.84-3.84a.75.75 0 1 1 1.06 1.06l-4.37 4.37a.75.75 0 0 1-1.06 0l-2.47-2.47a.75.75 0 1 1 1.06-1.06z"
        />
      </svg>
    );
  }
  if (id === "course") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M6 3.75h11.25A2.25 2.25 0 0 1 19.5 6v14.25H7.5A1.5 1.5 0 0 0 6 21.75V5.25A1.5 1.5 0 0 1 7.5 3.75H6zm0 18h12.75V21H7.5a.75.75 0 0 1 0-1.5H18.75v-1.5H7.5A2.25 2.25 0 0 0 6 20.25z" />
      </svg>
    );
  }
  if (id === "archive") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M5.25 3.75A2.25 2.25 0 0 0 3 6v13.5A2.25 2.25 0 0 0 5.25 21.75h13.5A2.25 2.25 0 0 0 21 19.5V8.25h-4.125A2.25 2.25 0 0 1 14.625 6V1.875H5.25zM15.75 1.875V6h4.125M7.5 10.5h9v1.5h-9v-1.5zm0 3.75h9v1.5h-9v-1.5zm0 3.75h6v1.5h-6v-1.5z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4.5 16.7 15.2 6l2.8 2.8L7.3 19.5H4.5v-2.8zm13.4-9.2 1.4-1.4c.4-.4.4-1 0-1.4L17.3 3.3c-.4-.4-1-.4-1.4 0l-1.4 1.4 2.8 2.8z" />
    </svg>
  );
}

function LearnerRail() {
  const user = useUser();
  const { data, commit } = useTrainingData();
  const location = useLocation();
  if (!user || !data) return null;
  const tab = learnerRailTab(location.pathname, searchRecord(location.search));
  const items = [
    { id: "todo", name: "待办", to: "/learn?tab=todo" },
    { id: "course", name: "课程", to: "/learn" },
    { id: "exam", name: "考试", to: "/learn?tab=exam" },
    { id: "archive", name: "档案", to: "/learn?tab=archive" },
  ];
  const todoN = learnerPlanOpenTodos(data, user.name).length;
  const workNo = data.people.find((p) => p.name === user.name)?.account || user.id;
  return (
    <>
      <div className="rail-user" aria-label={`${user.name}，工号 ${workNo}`}>
        <span className="rail-avatar">{user.name.slice(0, 1)}</span>
        <strong>{user.name}</strong>
        <em className="num">{workNo}</em>
      </div>
      <nav className="rail-nav" aria-label="学员功能">
        {items.map((t) => (
          <Link key={t.id} className={`rail-link${tab === t.id ? " is-active" : ""}`} to={t.to}>
            <LearnerRailIcon id={t.id} />
            <span>{t.name}</span>
            {t.id === "todo" && todoN ? (
              <span className="rail-badge num" aria-label={`${todoN} 条待办`}>
                {todoN}
              </span>
            ) : null}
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
  const onBack = opts?.onBack;
  const title = opts?.title;
  const badge = opts?.badge;
  const actions = opts?.actions;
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
            <strong>孪生三维仿真培训</strong>
          </div>
          <TopMeta />
        </header>
        <div className={`body${noSide ? " no-side" : ""}${!noSide && data.session.railFold ? " is-rail-fold" : ""}`}>
          <aside className="sidenav learner-rail" aria-label="学员导航">
            <LearnerRail />
          </aside>
          <div className="workspace">
            {back || onBack ? <FocusHead back={back} onBack={onBack} title={title} badge={badge} actions={actions} /> : null}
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
          {back ? <FocusHead back={back} title={title} badge={badge} actions={actions} /> : null}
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
