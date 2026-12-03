export interface NavPage {
  id: string;
  name: string;
  to: string;
  group?: string;
}

export interface NavTab {
  id: string;
  name: string;
  pages: NavPage[];
}

/** 管理端登录与 `/` 默认落地页 */
export const STAFF_HOME = "/teach/courses";

export const STAFF_NAV: NavTab[] = [
  { id: "teach", name: "课程管理", pages: [{ id: "ver", name: "课程", to: "/teach/courses" }] },
  {
    id: "bank",
    name: "试卷管理",
    pages: [
      { id: "q", name: "题库", to: "/teach/bank" },
      { id: "p", name: "试卷", to: "/teach/papers" },
      { id: "dispatch", name: "任务派发", to: "/teach/dispatch" },
    ],
  },
  {
    id: "plan",
    name: "培训计划",
    pages: [
      { id: "inst", name: "培训班次", to: "/admin/plan" },
      { id: "tpl", name: "方案模板", to: "/admin/templates" },
    ],
  },
  {
    id: "comp",
    name: "岗位能力",
    pages: [
      { id: "eval", name: "人员评价", to: "/admin/comp/people" },
      { id: "model", name: "能力模型", to: "/admin/comp/model" },
    ],
  },
  {
    id: "stat",
    name: "统计分析",
    pages: [{ id: "s", name: "统计分析", to: "/admin" }],
  },
  {
    id: "sys",
    name: "系统管理",
    pages: [
      { id: "people", name: "人员档案", to: "/admin/people", group: "人员" },
      { id: "dept", name: "部门", to: "/admin/org/depts", group: "组织" },
      { id: "group", name: "班组", to: "/admin/org/groups", group: "组织" },
      { id: "role", name: "角色权限", to: "/admin/org/roles", group: "权限" },
      { id: "audit", name: "操作审计", to: "/admin/system/audit", group: "系统" },
      { id: "dict", name: "数据字典", to: "/admin/system/dict", group: "系统" },
      { id: "params", name: "运行参数", to: "/admin/system/params", group: "系统" },
    ],
  },
];

export function tabById(id: string) {
  return STAFF_NAV.find((t) => t.id === id);
}

export function matchStaffNav(pathname: string) {
  let best: { tab: NavTab; page: NavPage } | null = null;
  let bestLen = -1;
  for (const tab of STAFF_NAV) {
    for (const page of tab.pages) {
      const base = page.to;
      if (pathname === base || pathname.startsWith(base + "/")) {
        if (base.length > bestLen) {
          best = { tab, page };
          bestLen = base.length;
        }
      }
    }
  }
  if (!best && (pathname === "/admin" || pathname.startsWith("/admin/courses"))) {
    const tab = tabById("stat")!;
    return { tab, page: tab.pages[0] };
  }
  if (!best && pathname.startsWith("/teach/review")) {
    const tab = tabById("plan")!;
    return { tab, page: tab.pages[0] };
  }
  return best;
}

export function sidenavGroups(tab: NavTab) {
  const labels: string[] = [];
  const buckets = new Map<string, NavPage[]>();
  tab.pages.forEach((page) => {
    const label = page.group || "";
    if (!buckets.has(label)) {
      buckets.set(label, []);
      labels.push(label);
    }
    buckets.get(label)!.push(page);
  });
  return labels.map((label) => ({ label, pages: buckets.get(label)! }));
}

export function learnerRailTab(pathname: string, search: Record<string, string>) {
  if (pathname === "/archive" || (pathname === "/learn" && search.tab === "archive")) return "archive";
  if (pathname === "/exam" || (pathname === "/learn" && search.tab === "exam") || (pathname.startsWith("/sim") && search.mode === "exam")) {
    return "exam";
  }
  if (pathname === "/learn" && search.tab === "todo") return "todo";
  if (pathname === "/learn" || pathname.startsWith("/course") || pathname.startsWith("/sim")) return "course";
  return "";
}

export function isStaffPath(pathname: string) {
  return pathname.startsWith("/admin") || pathname.startsWith("/teach");
}
