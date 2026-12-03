import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { ensureTrainingData, getTrainingData } from "@/data/runtime";
import { USERS } from "@/data/seed";
import { STAFF_HOME, isStaffPath } from "@/lib/navigation";
import { isStaffRole } from "@/lib/domain";
import type { User } from "@/types/training";
import { AdminLoginPage, LearnerLoginPage } from "@/pages/login/LoginPage";
import { LearnPage } from "@/pages/learn/LearnPage";
import { CoursePage } from "@/pages/course/CoursePage";
import { SimPage } from "@/pages/sim/SimPage";
import { ExamPage } from "@/pages/exam/ExamPage";
import { BoardPage } from "@/pages/admin/BoardPage";
import { PeoplePage, PersonDetailPage } from "@/pages/admin/PeoplePages";
import { DeptsPage, GroupsPage, RolesPage } from "@/pages/admin/OrgPages";
import { AuditPage, DictDetailPage, DictPage, ParamsPage } from "@/pages/admin/SystemPages";
import {
  PlanCreatePage,
  PlanInstEditPage,
  PlanListPage,
  TemplateCreatePage,
  TemplateDetailPage,
  TemplateListPage,
} from "@/pages/admin/PlanPages";
import { PlanDetailPage } from "@/pages/admin/PlanDetailPage";
import { CompEvalPage, CompModelPage } from "@/pages/admin/CompPages";
import { BankDetailPage, BankPage } from "@/pages/teach/BankPages";
import {
  CourseArchivePage,
  CourseArchivesPage,
  ReviewCreatePage,
  ReviewPage,
  TeachCoursePage,
  TeachCoursesPage,
} from "@/pages/teach/TeachPages";
import { DispatchDetailPage } from "@/pages/teach/DispatchDetailPage";
import { DispatchListPage } from "@/pages/teach/DispatchPages";
import { PapersPage } from "@/pages/teach/PaperPages";
import { PaperDetailPage, PaperPreviewPage, PaperSettingsPage } from "@/pages/teach/PaperEditorPages";
import { QuizEditorPage, QuizPreviewPage, QuizSettingsPage } from "@/pages/teach/QuizEditorPages";
import { SopStepEditorPage } from "@/pages/teach/SopStepEditorPage";
import { ReviewExamPage } from "@/pages/teach/ReviewExamPage";

function currentUser() {
  const data = getTrainingData();
  if (!data?.session.userId) return null;
  return (USERS as Record<string, User>)[data.session.userId] || null;
}

const LOGIN_LEARNER = "/login";
const LOGIN_ADMIN = "/admin/login";

function isLoginPath(pathname: string) {
  return pathname === LOGIN_LEARNER || pathname === LOGIN_ADMIN;
}

function requireAuth(pathname: string) {
  const user = currentUser();
  if (!user) {
    if (isLoginPath(pathname)) return;
    if (isStaffPath(pathname) || pathname.startsWith("/teach")) throw redirect({ to: LOGIN_ADMIN });
    throw redirect({ to: LOGIN_LEARNER });
    return;
  }
  if (pathname === LOGIN_LEARNER) {
    if (isStaffRole(user.role)) throw redirect({ to: LOGIN_ADMIN });
    throw redirect({ to: "/learn" });
  }
  if (pathname === LOGIN_ADMIN) {
    if (!isStaffRole(user.role)) throw redirect({ to: LOGIN_LEARNER });
    throw redirect({ to: STAFF_HOME });
  }
  if (!isStaffRole(user.role) && isStaffPath(pathname)) {
    throw redirect({ to: "/learn" });
  }
  if (!isStaffRole(user.role) && pathname.startsWith("/teach")) {
    throw redirect({ to: "/learn" });
  }
}

const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: ({ location }) => {
    ensureTrainingData();
    requireAuth(location.pathname);
  },
  component: function Root() {
    const { queryClient } = rootRoute.useRouteContext();
    useEffect(() => {
      ensureTrainingData();
    }, []);
    return (
      <QueryClientProvider client={queryClient}>
        <Outlet />
      </QueryClientProvider>
    );
  },
});

const anySearch = (search: Record<string, unknown>) => {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(search)) {
    if (v === undefined || v === null || v === "") continue;
    out[k] = String(v);
  }
  return out;
};

const loginRoute = createRoute({ getParentRoute: () => rootRoute, path: "/login", component: LearnerLoginPage });
const adminLoginRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/login", component: AdminLoginPage });
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    const user = currentUser();
    throw redirect({ to: user && isStaffRole(user.role) ? STAFF_HOME : "/learn" });
  },
});
const learnRoute = createRoute({ getParentRoute: () => rootRoute, path: "/learn", validateSearch: anySearch, component: LearnPage });
const courseRoute = createRoute({ getParentRoute: () => rootRoute, path: "/course/$id", validateSearch: anySearch, component: CoursePage });
const simRoute = createRoute({ getParentRoute: () => rootRoute, path: "/sim/$id", validateSearch: anySearch, component: SimPage });
const examRoute = createRoute({ getParentRoute: () => rootRoute, path: "/exam", validateSearch: anySearch, component: ExamPage });
const archiveRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/archive",
  validateSearch: anySearch,
  beforeLoad: ({ search }) => {
    const { pane, inst, ...rest } = search as Record<string, string>;
    throw redirect({
      to: "/learn",
      search: { tab: "archive", ...(pane ? { pane } : {}), ...(inst ? { inst } : {}), ...rest },
    });
  },
});

const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin", component: BoardPage });
const planListRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/plan", validateSearch: anySearch, component: PlanListPage });
const planNewRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/plan/new", component: PlanCreatePage });
const planEditRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/plan/$id/edit", component: PlanInstEditPage });
const planDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/plan/$id", validateSearch: anySearch, component: PlanDetailPage });
const tplListRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/templates", component: TemplateListPage });
const tplNewRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/templates/create", component: TemplateCreatePage });
const tplDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/templates/$id",
  beforeLoad: ({ params }) => {
    if (params.id === "new" || params.id === "create") {
      throw redirect({ to: "/admin/templates/create" });
    }
  },
  component: TemplateDetailPage,
});
const compModelRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/comp/model", validateSearch: anySearch, component: CompModelPage });
const compPeopleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/comp/people",
  validateSearch: anySearch,
  component: CompEvalPage,
});
const compPersonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/comp/people/$name",
  beforeLoad: ({ params, search }) => {
    const next = { ...(search as Record<string, string>) };
    if (!next.pane) next.pane = "comp";
    throw redirect({ to: "/admin/people/who/$name", params: { name: params.name }, search: next });
  },
});
const retrainRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/comp/retrain",
  beforeLoad: () => {
    throw redirect({ to: "/admin/comp/people" });
  },
});
const peopleRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/people", validateSearch: anySearch, component: PeoplePage });
const personRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/people/who/$name",
  validateSearch: anySearch,
  component: PersonDetailPage,
});
const deptsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/org/depts", component: DeptsPage });
const groupsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/org/groups", component: GroupsPage });
const rolesRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/org/roles", component: RolesPage });
const auditRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/system/audit", component: AuditPage });
const dictRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/system/dict", component: DictPage });
const dictDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/system/dict/$id", component: DictDetailPage });
const paramsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/system/params", component: ParamsPage });
const courseArchivesRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/courses", component: CourseArchivesPage });
const courseArchiveRoute = createRoute({ getParentRoute: () => rootRoute, path: "/admin/courses/$id", validateSearch: anySearch, component: CourseArchivePage });

const teachCoursesRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/courses", component: TeachCoursesPage });
const teachCourseRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/courses/$id", validateSearch: anySearch, component: TeachCoursePage });
const teachCourseQuizRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/courses/$id/quizzes/$qid",
  component: QuizEditorPage,
});
const teachCourseQuizSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/courses/$id/quizzes/$qid/settings",
  component: QuizSettingsPage,
});
const teachCourseQuizPreviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/courses/$id/quizzes/$qid/preview",
  component: QuizPreviewPage,
});
const teachCourseStepRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/courses/$id/steps/$stepId",
  component: SopStepEditorPage,
});
const bankRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/bank", component: BankPage });
const bankDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/bank/$id", component: BankDetailPage });
const dispatchRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/dispatch", component: DispatchListPage });
const dispatchDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/dispatch/$id",
  component: DispatchDetailPage,
});
const papersRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/papers", component: PapersPage });
const paperDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/papers/$id", component: PaperDetailPage });
const paperSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/papers/$id/settings",
  component: PaperSettingsPage,
});
const paperPreviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teach/papers/$id/preview",
  component: PaperPreviewPage,
});
const reviewRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/review", component: ReviewPage });
const reviewNewRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/review/new", component: ReviewCreatePage });
const reviewExamRoute = createRoute({ getParentRoute: () => rootRoute, path: "/teach/review/$id", component: ReviewExamPage });

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  adminLoginRoute,
  learnRoute,
  courseRoute,
  simRoute,
  examRoute,
  archiveRoute,
  adminRoute,
  planListRoute,
  planNewRoute,
  planEditRoute,
  planDetailRoute,
  tplListRoute,
  tplNewRoute,
  tplDetailRoute,
  compModelRoute,
  compPeopleRoute,
  compPersonRoute,
  retrainRoute,
  peopleRoute,
  personRoute,
  deptsRoute,
  groupsRoute,
  rolesRoute,
  auditRoute,
  dictRoute,
  dictDetailRoute,
  paramsRoute,
  courseArchivesRoute,
  courseArchiveRoute,
  teachCoursesRoute,
  teachCourseRoute,
  teachCourseQuizRoute,
  teachCourseQuizSettingsRoute,
  teachCourseQuizPreviewRoute,
  teachCourseStepRoute,
  bankRoute,
  bankDetailRoute,
  dispatchRoute,
  dispatchDetailRoute,
  papersRoute,
  paperDetailRoute,
  paperSettingsRoute,
  paperPreviewRoute,
  reviewRoute,
  reviewNewRoute,
  reviewExamRoute,
]);

const basepath = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

export function getRouter() {
  const queryClient = new QueryClient();
  return createRouter({
    routeTree,
    context: { queryClient },
    basepath,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
