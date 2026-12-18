import { Link as RouterLink, Navigate, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS, TEACH_COURSE_CREATE_TYPES, TEACH_COURSE_NAV, TEACH_COURSE_STATUSES, TEACH_COURSE_TYPES } from "@/data/seed";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { hitAll, hitKw, todayYmd, uid, uniq } from "@/lib/clone";
import {
  applyCourseHistory,
  beginCourseReviseCurrent,
  beginCourseUpgrade,
  nextSimPhaseId,
  canDeleteCourse,
  canEditCourseContent,
  courseContentLocked,
  courseLockHint,
  coursePublishIssues,
  courseRefCount,
  finishCourseRevise,
  packPhaseIdTaken,
  packStepIdTaken,
  parseCourseVerInput,
  publishCourseVersion,
  newCourseRow,
  nextSimStepId,
  personTasksForCourse,
  rollupPersonCourseTasks,
  planTitleForCourse,
  renumberLessons,
  suggestNextCourseVer,
  syncChaptersFromPack,
  movePackLessons,
  movePackSections,
  quizStatusLabel,
  syncPhaseQuizBinding,
  takenCourseVerKeys,
  CONVENTIONAL_CAMERA_ID,
  CONVENTIONAL_MODEL_ID,
  nextPackCameraId,
  nextPackModelId,
  sortTeachCoursesCrusherFirst,
} from "@/lib/course-editor";
import { courseFileKindFromName, formatCourseFileSize } from "@/lib/course-files";
import { courseHoursFieldValue, formatCourseHoursStored } from "@/lib/learner-learn-record";
import { fileKindMark } from "@/lib/format";
import { postLabelFromPick, postPickFromLabel } from "@/lib/question-bank";
import type {
  CourseLesson,
  CourseCameraEntry,
  CourseModelEntry,
  CoursePack,
  TeachCourse,
  TeachCourseVersion,
  TeachQuiz,
} from "@/types/training";
import { openRetrain, pushAudit, retrainLabel, teachPack, teachQuizzes } from "@/lib/domain";
import {
  CourseScoringPanel,
  courseScoringDraftFromPack,
  saveCourseScoringDraft,
} from "@/pages/teach/CourseScoringPanel";

type ListModal = { kind: "create" } | { kind: "delete"; id: string };

type TeachCourseModal =
  | { kind: "info" }
  | { kind: "section" }
  | { kind: "section-edit"; si: number }
  | { kind: "section-delete"; si: number }
  | { kind: "lesson" }
  | { kind: "lesson-edit"; si: number; li: number }
  | { kind: "lesson-delete"; si: number; li: number }
  | { kind: "quiz-add" }
  | { kind: "quiz-delete"; qid: string }
  | { kind: "file-delete"; fi: number }
  | { kind: "publish-block" }
  | { kind: "publish" }
  | { kind: "history-view"; snap: TeachCourseVersion }
  | { kind: "history-rollback"; snap: TeachCourseVersion }
  | { kind: "model-add" }
  | { kind: "model-edit"; mi: number }
  | { kind: "model-delete"; mi: number }
  | { kind: "camera-add" }
  | { kind: "camera-edit"; ci: number }
  | { kind: "camera-delete"; ci: number };

export function TeachCoursesPage() {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-type": "全部", "f-status": "全部", "f-post": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [modal, setModal] = useState<ListModal | null>(null);
  const list = useMemo(() => {
    if (!data) return [];
    return sortTeachCoursesCrusherFirst(
      data.teachCourses.filter(
        (c) =>
          (hitAll(applied["f-type"]) || c.type === applied["f-type"]) &&
          (hitAll(applied["f-status"]) || c.status === applied["f-status"]) &&
          (hitAll(applied["f-post"]) || c.posts.indexOf(applied["f-post"]) >= 0) &&
          hitKw(applied["f-q"], [c.title, c.posts]),
      ),
    );
  }, [data, applied]);
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  const postOptions = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const posts = uniq(data.teachCourses.flatMap((c) => c.posts.split(/[ /]+/).filter(Boolean)));
  const deleting = modal?.kind === "delete" ? data.teachCourses.find((c) => c.id === modal.id) : undefined;

  return (
    <AppChrome opts={{ crumb: ["课程管理"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-type": "全部", "f-status": "全部", "f-post": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => setModal({ kind: "create" })}>
            新建
          </button>
        }
      >
        <FilterSelect
          label="类型"
          value={draft["f-type"]}
          options={[...TEACH_COURSE_TYPES]}
          onChange={(v) => setDraft({ ...draft, "f-type": v })}
        />
        <FilterSelect
          label="状态"
          value={draft["f-status"]}
          options={TEACH_COURSE_STATUSES as string[]}
          onChange={(v) => setDraft({ ...draft, "f-status": v })}
        />
        <FilterSelect label="岗位" value={draft["f-post"]} options={posts} onChange={(v) => setDraft({ ...draft, "f-post": v })} />
        <FilterSearch
          label="名称"
          value={draft["f-q"]}
          placeholder="课程名称 / 岗位"
          onChange={(v) => setDraft({ ...draft, "f-q": v })}
          onEnter={() => setApplied({ ...draft })}
        />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>课程</th>
              <th>类型</th>
              <th>版本</th>
              <th>岗位</th>
              <th>学时</th>
              <th>状态</th>
              <th>引用</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((c) => {
                  const refs = courseRefCount(data, c.id);
                  return (
                    <tr key={c.id}>
                      <td>{c.title}</td>
                      <td>{c.type}</td>
                      <td className="num">{c.ver || "—"}</td>
                      <td>{c.posts}</td>
                      <td className="num">{c.hours}</td>
                      <td>
                        <StatusTag label={c.status} />
                      </td>
                      <td className="num">{refs || "—"}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={"/teach/courses/" + c.id}>
                          详情
                        </Link>
                        <button type="button" className="btn-link" onClick={() => setModal({ kind: "delete", id: c.id })}>
                          删除
                        </button>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(8, "还没有课程。")}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {modal?.kind === "create" ? (
        <CreateCourseModal
          postOptions={postOptions}
          onClose={() => setModal(null)}
          onCreated={(newId) => {
            setModal(null);
            void navigate({ to: "/teach/courses/$id", params: { id: newId }, search: { tab: "info" } });
          }}
        />
      ) : null}
      {modal?.kind === "delete" && deleting ? (
        !canDeleteCourse(data, deleting) ? (
          <Modal title="删除课程" cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
            <p className="muted">已被方案模板引用，不可删除。</p>
          </Modal>
        ) : (
          <Modal
            title="删除课程"
            okLabel="删除"
            onClose={() => setModal(null)}
            onConfirm={() => {
              commit((d) => {
                const i = d.teachCourses.findIndex((x) => x.id === deleting.id);
                if (i >= 0) d.teachCourses.splice(i, 1);
                pushAudit(d, "课程管理", "删除课程", deleting.title);
              });
            }}
          >
            <p>删除后不可恢复。</p>
          </Modal>
        )
      ) : null}
    </AppChrome>
  );
}

function CreateCourseModal({
  postOptions,
  onClose,
  onCreated,
}: {
  postOptions: string[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const { commit } = useTrainingData();
  const [title, setTitle] = useState("");
  const [type, setType] = useState((TEACH_COURSE_CREATE_TYPES as string[])[0]);
  const [hours, setHours] = useState("1.0");
  const [postPick, setPostPick] = useState<Record<string, boolean>>(() => postPickFromLabel("机修", postOptions));
  return (
    <Modal
      title="新建课程"
      onClose={onClose}
      onConfirm={() => {
        if (!title.trim()) return false;
        const posts = postLabelFromPick(postPick);
        if (!posts) return false;
        const hoursStored = formatCourseHoursStored(hours);
        let newId = "";
        commit((d) => {
          const row = newCourseRow(d, { title, type, posts, hours: hoursStored });
          newId = row.id;
          d.teachCourses.unshift(row);
          pushAudit(d, "课程管理", "新建课程", row.title);
        });
        onCreated(newId);
        return true;
      }}
    >
      <label className="field-lab">
        名称
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="课程名称" />
      </label>
      <label className="field-lab">
        类型
        <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
          {(TEACH_COURSE_CREATE_TYPES as string[]).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="field-lab">
        学时（h）
        <input className="field num" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="1.0" inputMode="decimal" />
      </label>
      <p className="pane-label">岗位</p>
      <div className="people-checks">
        {postOptions.map((post) => (
          <label key={post}>
            <input
              type="checkbox"
              checked={Boolean(postPick[post])}
              onChange={() => setPostPick((prev) => ({ ...prev, [post]: !prev[post] }))}
            />{" "}
            {post}
          </label>
        ))}
      </div>
    </Modal>
  );
}

type CourseInfoSection = "base" | "cameras" | "models" | "scoring" | "history";

const INFO_SECTIONS: CourseInfoSection[] = ["base", "cameras", "models", "scoring", "history"];

function courseInfoSection(search: { section?: string }, simCourse: boolean): CourseInfoSection {
  const s = search.section === "assets" ? "cameras" : search.section;
  if (s === "history") return "history";
  if (s === "cameras" && simCourse) return "cameras";
  if (s === "models" && simCourse) return "models";
  if (s === "scoring" && simCourse) return "scoring";
  return "base";
}

function courseSearchPreserve(tab: string | undefined, section?: string) {
  const next: { tab?: string; section?: string } = {};
  if (tab) next.tab = tab;
  if (tab === "info" && section) {
    const norm = section === "assets" ? "cameras" : section;
    if (INFO_SECTIONS.includes(norm as CourseInfoSection)) next.section = norm;
  }
  return next;
}

export function TeachCoursePage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const search = useSearch({ strict: false }) as { tab?: string; qid?: string; edit?: string; section?: string };
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const user = useUser();
  const [modal, setModal] = useState<TeachCourseModal | null>(null);
  const [scoringEditing, setScoringEditing] = useState(false);
  const [scoringDraft, setScoringDraft] = useState<ReturnType<typeof courseScoringDraftFromPack> | null>(null);
  const [quizKw, setQuizKw] = useState("");
  const [fileKw, setFileKw] = useState("");
  const [recordDraft, setRecordDraft] = useState({ kw: "", post: "全部", plan: "全部" });
  const [recordApplied, setRecordApplied] = useState({ kw: "", post: "全部", plan: "全部" });
  const [publishIssues, setPublishIssues] = useState<string[]>([]);
  const [publishVer, setPublishVer] = useState("");
  const [publishError, setPublishError] = useState("");
  const courseFilePickRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!data) return;
    const tab = search.tab ?? "info";
    const onInfo = tab === "info" || !TEACH_COURSE_NAV.some((n) => n.id === tab);
    if (!onInfo) return;
    const courseRow = data.teachCourses.find((x) => x.id === id);
    if (!courseRow) return;
    if (courseRow.type === "三维实训" && search.section === "assets") {
      void navigate({
        to: "/teach/courses/$id",
        params: { id },
        search: { tab: "info", section: "cameras" },
        replace: true,
      });
      return;
    }
    if (courseRow.type === "三维实训") return;
    const sec = search.section === "assets" ? "cameras" : search.section;
    if (sec === "cameras" || sec === "models") {
      void navigate({
        to: "/teach/courses/$id",
        params: { id },
        search: { tab: "info", section: "base" },
        replace: true,
      });
    }
  }, [data, id, navigate, search.section, search.tab]);

  useEffect(() => {
    if (!data || search.edit !== "upgrade") return;
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row || row.status !== "已发布") return;
      beginCourseUpgrade(row);
      pushAudit(d, "课程管理", "升版课程", row.title);
    });
    void navigate({
      to: "/teach/courses/$id",
      params: { id },
      search: courseSearchPreserve(search.tab, search.section),
      replace: true,
    });
  }, [commit, data, id, navigate, search.edit, search.tab, search.section]);
  useEffect(() => {
    if (!data || search.edit !== "current") return;
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row) return;
      if (beginCourseReviseCurrent(d, row)) pushAudit(d, "课程管理", "修订课程", row.title);
    });
    void navigate({
      to: "/teach/courses/$id",
      params: { id },
      search: courseSearchPreserve(search.tab, search.section),
      replace: true,
    });
  }, [commit, data, id, navigate, search.edit, search.tab, search.section]);
  if (!data) return null;
  const store = data;
  const found = store.teachCourses.find((x) => x.id === id);
  if (!found) return <AppChrome opts={{ crumb: ["课程管理"] }}>未找到课程。</AppChrome>;
  const course = found;
  const pack = teachPack(store, course);
  const navIds = TEACH_COURSE_NAV as Array<{ id: string; name: string }>;
  const view = navIds.some((n) => n.id === search.tab) ? search.tab! : "info";
  if (search.tab === "record") {
    void navigate({
      to: "/teach/courses/$id",
      params: { id },
      search: courseSearchPreserve("chapters", "base"),
      replace: true,
    });
    return null;
  }
  if (view === "quiz" && search.qid) {
    return <Navigate to="/teach/courses/$id/quizzes/$qid" params={{ id, qid: search.qid }} />;
  }
  const quizzes = teachQuizzes(store, course);
  const lessonsN = pack.sections.reduce((n, s) => n + s.lessons.length, 0);
  const postOptions = store.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const simCourse = course.type === "三维实训";
  const isDraft = course.status === "草稿";
  const isRevising = course.status === "修订中";
  const editable = canEditCourseContent(course);
  const published = course.status === "已发布";
  const contentLocked = courseContentLocked(store, course);
  const lockHint = courseLockHint(store, course);
  const history = course.history || [];
  const packModels = pack.models || [];
  const packCameras = pack.cameras || [];
  const infoSection = view === "info" ? courseInfoSection(search, simCourse) : "base";

  useEffect(() => {
    if (infoSection !== "scoring") {
      setScoringEditing(false);
      setScoringDraft(null);
    }
  }, [infoSection]);

  const nav = navIds.map((n) => (
    <Link
      key={n.id}
      className={`course-nav-item${n.id === view ? " is-active" : ""}`}
      to={
        n.id === "info"
          ? `/teach/courses/${id}?tab=info&section=${view === "info" ? infoSection : "base"}`
          : `/teach/courses/${id}?tab=${n.id}`
      }
    >
      <span>{n.name}</span>
    </Link>
  ));

  const patchCourse = (fn: (row: TeachCourse, pack: CoursePack) => void) => {
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row?.pack) return;
      fn(row, row.pack);
      syncChaptersFromPack(row);
      renumberLessons(row.pack, row.id, row.type);
    });
  };

  function addCourseFilesFromPicker(fileList: FileList | null) {
    if (!fileList?.length) return;
    const stamp = todayYmd().slice(5) + " " + new Date().toTimeString().slice(0, 5);
    const by = user?.name || "管理员";
    patchCourse((_row, p) => {
      Array.from(fileList).forEach((file) => {
        p.files.push({
          name: file.name,
          size: formatCourseFileSize(file.size),
          by,
          date: stamp,
          kind: courseFileKindFromName(file.name),
          url: URL.createObjectURL(file),
        });
      });
    });
    if (courseFilePickRef.current) courseFilePickRef.current.value = "";
  }

  function openPublish() {
    const issues = coursePublishIssues(course);
    if (issues.length) {
      setPublishIssues(issues);
      setModal({ kind: "publish-block" });
      return;
    }
    setPublishVer(suggestNextCourseVer(course.ver));
    setPublishError("");
    setModal({ kind: "publish" });
  }

  function doUpgrade() {
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row) return;
      beginCourseUpgrade(row);
      pushAudit(d, "课程管理", "升版课程", row.title);
    });
  }

  function startRevise() {
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row || !beginCourseReviseCurrent(d, row)) return;
      pushAudit(d, "课程管理", "修订课程", row.title);
    });
  }

  function endRevise() {
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === id);
      if (!row) return;
      finishCourseRevise(row);
      pushAudit(d, "课程管理", "完成修订", row.title);
    });
  }

  let pane: ReactNode = null;
  if (view === "info") {
    pane = (
      <>
        <div className="course-pane-head">
          <span>
            {infoSection === "cameras"
              ? "机位清单"
              : infoSection === "models"
                ? "模型清单"
                : infoSection === "scoring"
                  ? "评分规则"
                  : infoSection === "history"
                    ? "历史版本"
                    : "基本信息"}
          </span>
          {editable && infoSection === "base" ? (
            <div className="pane-actions">
              <button type="button" className="btn btn-sm" onClick={() => setModal({ kind: "info" })}>
                编辑
              </button>
            </div>
          ) : null}
          {editable && infoSection === "cameras" ? (
            <div className="pane-actions">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setModal({ kind: "camera-add" })}>
                新增
              </button>
            </div>
          ) : null}
          {editable && infoSection === "models" ? (
            <div className="pane-actions">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setModal({ kind: "model-add" })}>
                新增
              </button>
            </div>
          ) : null}
          {editable && infoSection === "scoring" && simCourse ? (
            <div className="pane-actions">
              {scoringEditing ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setScoringEditing(false);
                      setScoringDraft(null);
                    }}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      if (!scoringDraft) return;
                      patchCourse((_row, p) => {
                        p.scoring = saveCourseScoringDraft(scoringDraft);
                      });
                      setScoringEditing(false);
                      setScoringDraft(null);
                    }}
                  >
                    保存
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setScoringDraft(courseScoringDraftFromPack(pack));
                    setScoringEditing(true);
                  }}
                >
                  编辑
                </button>
              )}
            </div>
          ) : null}
        </div>
        <nav className="course-info-subnav" aria-label="课程信息分类">
          <Link
            className={infoSection === "base" ? "is-active" : ""}
            to={`/teach/courses/${id}?tab=info&section=base`}
          >
            基本信息
          </Link>
          {simCourse ? (
            <>
              <Link
                className={infoSection === "cameras" ? "is-active" : ""}
                to={`/teach/courses/${id}?tab=info&section=cameras`}
              >
                机位清单
                <span className="num">{packCameras.length}</span>
              </Link>
              <Link
                className={infoSection === "models" ? "is-active" : ""}
                to={`/teach/courses/${id}?tab=info&section=models`}
              >
                模型清单
                <span className="num">{packModels.length}</span>
              </Link>
              <Link
                className={infoSection === "scoring" ? "is-active" : ""}
                to={`/teach/courses/${id}?tab=info&section=scoring`}
              >
                评分规则
              </Link>
            </>
          ) : null}
          <Link
            className={infoSection === "history" ? "is-active" : ""}
            to={`/teach/courses/${id}?tab=info&section=history`}
          >
            历史版本
            {history.length ? <span className="num">{history.length}</span> : null}
          </Link>
        </nav>
        {infoSection === "base" ? (
          <dl className="meta-list meta-list--plan">
            <dt>名称</dt>
            <dd>{course.title}</dd>
            <dt>类型</dt>
            <dd>{course.type}</dd>
            <dt>版本</dt>
            <dd className="num">{course.ver || "—"}</dd>
            <dt>岗位</dt>
            <dd>{course.posts}</dd>
            <dt>学时</dt>
            <dd className="num">{course.hours}</dd>
            <dt>状态</dt>
            <dd>
              <StatusTag label={course.status} />
            </dd>
          </dl>
        ) : null}
        {infoSection === "cameras" && simCourse ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>机位编号</th>
                  <th>名称</th>
                  <th>备注</th>
                  <th className="col-act">操作</th>
                </tr>
              </thead>
              <tbody>
                {packCameras.length
                  ? packCameras.map((c, ci) => (
                      <tr key={c.cameraId + ci}>
                        <td className="mono num">{c.cameraId}</td>
                        <td>{c.label}</td>
                        <td className="muted">{c.note?.trim() || "—"}</td>
                        <td className="col-act">
                          {editable ? (
                            <>
                              <button type="button" className="btn-link" onClick={() => setModal({ kind: "camera-edit", ci })}>
                                编辑
                              </button>
                              <button type="button" className="btn-link" onClick={() => setModal({ kind: "camera-delete", ci })}>
                                删除
                              </button>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))
                  : emptyRow(4, "还没有机位。")}
              </tbody>
            </table>
          </div>
        ) : null}
        {infoSection === "models" && simCourse ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>模型编号</th>
                  <th>名称</th>
                  <th>备注</th>
                  <th className="col-act">操作</th>
                </tr>
              </thead>
              <tbody>
                {packModels.length
                  ? packModels.map((m, mi) => (
                      <tr key={m.modelId + mi}>
                        <td className="mono num">{m.modelId}</td>
                        <td>{m.label}</td>
                        <td className="muted">{m.note?.trim() || "—"}</td>
                        <td className="col-act">
                          {editable ? (
                            <>
                              <button type="button" className="btn-link" onClick={() => setModal({ kind: "model-edit", mi })}>
                                编辑
                              </button>
                              <button type="button" className="btn-link" onClick={() => setModal({ kind: "model-delete", mi })}>
                                删除
                              </button>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))
                  : emptyRow(4, "还没有模型。")}
              </tbody>
            </table>
          </div>
        ) : null}
        {infoSection === "scoring" && simCourse ? (
          <CourseScoringPanel
            pack={pack}
            editing={scoringEditing}
            draft={scoringDraft}
            onDraftChange={setScoringDraft}
          />
        ) : null}
        {infoSection === "history" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>版本</th>
                  <th>保存时间</th>
                  <th>名称</th>
                  <th className="col-act">操作</th>
                </tr>
              </thead>
              <tbody>
                {history.length
                  ? history.map((snap) => (
                      <tr key={snap.ver + snap.savedAt}>
                        <td className="num">{snap.ver}</td>
                        <td className="num">{snap.savedAt}</td>
                        <td>{snap.title}</td>
                        <td className="col-act">
                          <button type="button" className="btn-link" onClick={() => setModal({ kind: "history-view", snap })}>
                            查看
                          </button>
                          <button type="button" className="btn-link" onClick={() => setModal({ kind: "history-rollback", snap })}>
                            回退
                          </button>
                        </td>
                      </tr>
                    ))
                  : emptyRow(4, "暂无历史版本。")}
              </tbody>
            </table>
          </div>
        ) : null}
      </>
    );
  } else if (view === "chapters") {
    const sections = pack.sections.map((s, si) => ({ s, si }));
    pane = (
      <>
        <div className="course-pane-head">
          <span>
            任务点 <b className="num">{lessonsN}</b>
          </span>
          {editable ? (
            <>
              <button type="button" className="btn btn-sm" onClick={() => setModal({ kind: "section" })}>
                新增阶段
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={!pack.sections.length}
                onClick={() => (pack.sections.length ? setModal({ kind: "lesson" }) : null)}
              >
                新增步骤
              </button>
            </>
          ) : null}
        </div>
        <p className="pane-label">目录</p>
        {sections.length
          ? sections.map(({ s, si }) => (
              <details className="cat-group" open key={`${s.title}-${si}`}>
                <summary className="cat-head">
                  <span className="cat-no num" title="排序编号">
                    {si + 1}
                  </span>
                  <span className="cat-head-title">
                    <b>{s.title}</b>
                    {simCourse && s.phaseId ? (
                      <span className="num step-id" title="阶段编号">
                        {s.phaseId}
                      </span>
                    ) : null}
                    {simCourse && s.quizId ? (
                      <em className="muted cat-head-meta">
                        {quizzes.find((q) => q.id === s.quizId)?.title || s.quizId}
                      </em>
                    ) : null}
                  </span>
                  {editable ? (
                    <span
                      className="pane-actions cat-row-actions cat-head-actions"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="btn-link"
                        onClick={(e) => {
                          e.preventDefault();
                          setModal({ kind: "section-edit", si });
                        }}
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        className="btn-link"
                        disabled={si === 0}
                        onClick={(e) => {
                          e.preventDefault();
                          patchCourse((_row, p) => movePackSections(p, si, -1));
                        }}
                      >
                        上移
                      </button>
                      <button
                        type="button"
                        className="btn-link"
                        disabled={si >= pack.sections.length - 1}
                        onClick={(e) => {
                          e.preventDefault();
                          patchCourse((_row, p) => movePackSections(p, si, 1));
                        }}
                      >
                        下移
                      </button>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={(e) => {
                          e.preventDefault();
                          setModal({ kind: "section-delete", si });
                        }}
                      >
                        删除
                      </button>
                    </span>
                  ) : null}
                </summary>
                <div className="cat-body">
                  {s.lessons.map((les, li) => (
                    <div className="cat-lesson-row" key={(les.stepId || les.no) + li}>
                      <div className="cat-lesson">
                        <span className="num" title="排序编号">
                          {les.no}
                        </span>
                        <span className="sim-op-copy">
                          <strong>
                            {simCourse && les.stepId ? (
                              <span className="num step-id" title="步骤编号">
                                {les.stepId}
                              </span>
                            ) : null}
                            {les.title}
                          </strong>
                          {simCourse ? (
                            <em>
                              <span className="num">{(les.operations || []).length}</span> 条
                            </em>
                          ) : null}
                        </span>
                      </div>
                      {editable ? (
                        <span className="pane-actions cat-row-actions">
                          {simCourse ? (
                            <RouterLink
                              className="btn-link"
                              to="/teach/courses/$id/steps/$stepId"
                              params={{ id, stepId: les.stepId || les.no }}
                            >
                              编辑
                            </RouterLink>
                          ) : (
                            <button type="button" className="btn-link" onClick={() => setModal({ kind: "lesson-edit", si, li })}>
                              编辑
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-link"
                            disabled={li === 0}
                            onClick={() => patchCourse((_row, p) => movePackLessons(p.sections[si], li, -1))}
                          >
                            上移
                          </button>
                          <button
                            type="button"
                            className="btn-link"
                            disabled={li >= s.lessons.length - 1}
                            onClick={() => patchCourse((_row, p) => movePackLessons(p.sections[si], li, 1))}
                          >
                            下移
                          </button>
                          <button type="button" className="btn-link" onClick={() => setModal({ kind: "lesson-delete", si, li })}>
                            删除
                          </button>
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </details>
            ))
          : <p className="muted">还没有阶段。</p>}
      </>
    );
  } else if (view === "quiz") {
    const list = quizzes.filter((q) => !quizKw || q.title.indexOf(quizKw) >= 0);
    pane = (
      <>
        <div className="course-pane-head">
          <span>全部测试</span>
          {editable ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setModal({ kind: "quiz-add" })}>
              新增测试
            </button>
          ) : null}
          <span className="muted-count">当前共 {quizzes.length} 套</span>
          <input
            className="field search"
            placeholder="测试名称"
            aria-label="搜索测试"
            value={quizKw}
            onChange={(e) => setQuizKw(e.target.value)}
          />
        </div>
        <div className="exam-rows">
          {list.length
            ? list.map((q) => (
                <div className="exam-row-wrap" key={q.id}>
                  <Link className="exam-row" to={`/teach/courses/${id}/quizzes/${encodeURIComponent(q.id)}`}>
                    <span className="tag tag-info">{q.kind === "sim" ? "三维" : "测试"}</span>
                    <span className="exam-row-copy">
                      <strong>{q.title}</strong>
                      <em className="num">
                        {q.kind === "sim"
                          ? "三维练习 · 不限时"
                          : (() => {
                              const sec = pack.sections.find((s) => s.quizId === q.id);
                              return `${q.questions.length} 题 · 及格 ${q.pass}${sec ? ` · ${sec.title}` : ""}`;
                            })()}
                      </em>
                    </span>
                    <StatusTag label={quizStatusLabel(q)} />
                  </Link>
                  {editable && q.status !== "已发布" && !q.revising ? (
                    <button type="button" className="btn-link" onClick={() => setModal({ kind: "quiz-delete", qid: q.id })}>
                      删除
                    </button>
                  ) : null}
                </div>
              ))
            : <p className="muted">还没有测试。</p>}
        </div>
      </>
    );
  } else if (view === "files") {
    const files = pack.files.filter((f) => !fileKw || f.name.indexOf(fileKw) >= 0 || f.by.indexOf(fileKw) >= 0);
    pane = (
      <>
        <div className="course-pane-head">
          <span>全部文件</span>
          {editable ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => courseFilePickRef.current?.click()}>
              新增资料
            </button>
          ) : null}
          <span className="muted-count">当前共 {pack.files.length} 个</span>
          <input
            className="field search"
            placeholder="文件名 / 创建者"
            aria-label="搜索资料"
            value={fileKw}
            onChange={(e) => setFileKw(e.target.value)}
          />
        </div>
        <div className="table-wrap file-table">
          <table>
            <thead>
              <tr>
                <th>文件名</th>
                <th>大小</th>
                <th>创建者</th>
                <th>创建日期</th>
                <th className="col-act">操作</th>
              </tr>
            </thead>
            <tbody>
              {files.length
                ? files.map((f, fi) => {
                    const realFi = pack.files.indexOf(f);
                    return (
                      <tr key={f.name + f.date + fi}>
                        <td>
                          <span className={`file-kind is-${f.kind}`}>{fileKindMark(f.kind)}</span>
                          <span>{f.name}</span>
                        </td>
                        <td className="num">{f.size}</td>
                        <td>{f.by}</td>
                        <td className="num">{f.date}</td>
                        <td className="col-act">
                          {editable ? (
                            <button type="button" className="btn-link" onClick={() => setModal({ kind: "file-delete", fi: realFi })}>
                              删除
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })
                : emptyRow(5, "还没有资料。")}
            </tbody>
          </table>
        </div>
      </>
    );
  } else if (view === "record") {
    const rows = personTasksForCourse(store, course.id);
    const names = uniq(rows.map((r) => r.person));
    const planOpts = uniq(rows.map((r) => planTitleForCourse(store, r.planId)).filter(Boolean));
    const postOpts = uniq(names.map((name) => store.people.find((p) => p.name === name)?.post || "").filter(Boolean));
    const learnerStats = names.map((name) => {
      const tasks = rows.filter((r) => r.person === name);
      const roll = rollupPersonCourseTasks(tasks);
      const person = store.people.find((p) => p.name === name);
      const plans = uniq(tasks.map((t) => planTitleForCourse(store, t.planId)).filter(Boolean));
      const rt = openRetrain(store, name, course.id);
      return { name, person, plans, rt, ...roll };
    });
    const avgProgress = names.length
      ? Math.round(learnerStats.reduce((n, x) => n + x.progress, 0) / names.length)
      : 0;
    const doneN = learnerStats.filter((x) => x.progress >= 100).length;
    const retrainN = learnerStats.filter((x) => x.rt).length;
    const overdueN = learnerStats.filter((x) => x.status === "逾期").length;
    const filtered = learnerStats.filter((x) => {
      const kw = recordApplied.kw.trim();
      if (kw && !hitKw(kw, [x.name, x.person?.post || ""])) return false;
      if (recordApplied.post !== "全部" && (x.person?.post || "—") !== recordApplied.post) return false;
      if (recordApplied.plan !== "全部" && !x.plans.includes(recordApplied.plan)) return false;
      return true;
    });
    pane = (
      <>
        <div className="course-pane-head">
          <span>学情</span>
        </div>
        <div className="kpi-row kpi-row-4" style={{ marginBottom: 12 }}>
          <div className="kpi">
            <span>安排学员</span>
            <strong className="num">{names.length}</strong>
          </div>
          <div className="kpi">
            <span>平均进度</span>
            <strong className="num">{avgProgress}%</strong>
          </div>
          <div className="kpi">
            <span>已完成</span>
            <strong className="num">{doneN}</strong>
          </div>
          <div className="kpi">
            <span>补学中 · 逾期</span>
            <strong className="num">
              {retrainN}
              <small> · {overdueN}</small>
            </strong>
          </div>
        </div>
        <FilterBar
          onQuery={() => setRecordApplied({ ...recordDraft })}
          onReset={() => {
            setRecordDraft({ kw: "", post: "全部", plan: "全部" });
            setRecordApplied({ kw: "", post: "全部", plan: "全部" });
          }}
        >
          <FilterSearch
            label="人员"
            value={recordDraft.kw}
            placeholder="姓名"
            onChange={(v) => setRecordDraft({ ...recordDraft, kw: v })}
            onEnter={() => setRecordApplied({ ...recordDraft })}
          />
          <FilterSelect
            label="岗位"
            value={recordDraft.post}
            options={postOpts}
            onChange={(v) => setRecordDraft({ ...recordDraft, post: v })}
          />
          <FilterSelect
            label="培训计划"
            value={recordDraft.plan}
            options={planOpts}
            onChange={(v) => setRecordDraft({ ...recordDraft, plan: v })}
          />
        </FilterBar>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>人员</th>
                <th>岗位</th>
                <th>培训计划</th>
                <th>状态</th>
                <th>进度</th>
                <th>最近学习</th>
                <th>截止</th>
                <th>补学</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length
                ? filtered.map(({ name, person, progress, plans, rt, status, lastLearn, due }) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{person?.post || "—"}</td>
                      <td>{plans.length ? plans.join(" / ") : "—"}</td>
                      <td>{status !== "—" ? <StatusTag label={status} /> : "—"}</td>
                      <td className="num">{progress}%</td>
                      <td className="num muted">{lastLearn || "—"}</td>
                      <td className="num">{due || "—"}</td>
                      <td>
                        {rt ? (
                          <>
                            <StatusTag label={retrainLabel(rt)} />
                            {rt.round > 1 ? <span className="muted num"> 第{rt.round}轮</span> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                : emptyRow(8, names.length ? "无匹配学员。" : "暂无安排学员。")}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  const lessonEdit = modal?.kind === "lesson-edit" ? pack.sections[modal.si]?.lessons[modal.li] : null;

  return (
    <AppChrome opts={{ crumb: ["课程管理", course.title], hideHead: true, noSide: true }}>
      <input
        ref={courseFilePickRef}
        type="file"
        hidden
        multiple
        onChange={(e) => addCourseFilesFromPicker(e.target.files)}
      />
      <div className="paper-ed is-bank-off">
        <div className="paper-ed-bar">
          <div className="paper-ed-bar-title">
            <h2>{course.title}</h2>
            <StatusTag label={course.status} />
          </div>
          <div className="paper-ed-bar-act">
            {isDraft ? (
              <button type="button" className="btn btn-sm btn-primary" onClick={openPublish}>
                发布
              </button>
            ) : null}
            {isRevising ? (
              <button type="button" className="btn btn-sm btn-primary" onClick={endRevise}>
                完成修订
              </button>
            ) : null}
            {published ? (
              <>
                <button type="button" className="btn btn-sm" onClick={doUpgrade}>
                  升版
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={contentLocked || editable}
                  title={contentLocked ? lockHint : undefined}
                  onClick={startRevise}
                >
                  编辑
                </button>
              </>
            ) : null}
            <Link className="btn btn-sm" to="/teach/courses">
              返回
            </Link>
          </div>
        </div>
        {contentLocked && published && !editable ? (
          <p className="paper-ed-alert is-lock">{lockHint}</p>
        ) : null}
        {isRevising ? (
          <p className="paper-ed-alert">
            正在修订当前版 <span className="num">{course.ver || "—"}</span>，变更即时保存；完成后点「完成修订」。
          </p>
        ) : null}
        {isDraft && course.ver ? (
          <p className="paper-ed-alert">正在编制新版本，确认内容后发布。</p>
        ) : null}
        <div className="course-room" style={{ flex: 1, minHeight: 0 }}>
          <aside className="course-side">
            <nav className="course-side-nav" aria-label="课程栏目">
              {nav}
            </nav>
          </aside>
          <div className="course-pane">{pane}</div>
        </div>
      </div>

      {modal?.kind === "publish-block" ? (
        <Modal title="无法发布" cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
          <p className="muted">{publishIssues.join("；")}</p>
        </Modal>
      ) : null}

      {modal?.kind === "publish" ? (
        <Modal
          title="发布升版"
          error={publishError}
          onClose={() => setModal(null)}
          onConfirm={() => {
            const ver = parseCourseVerInput(publishVer);
            if (!ver) {
              setPublishError("请输入大于 0 的版本号");
              return false;
            }
            if (takenCourseVerKeys(course).has(ver)) {
              setPublishError("该版本号已存在");
              return false;
            }
            commit((d) => {
              const row = d.teachCourses.find((x) => x.id === id);
              if (!row) return;
              publishCourseVersion(row, ver);
              pushAudit(d, "课程管理", "发布课程", `${row.title} ${ver}`);
            });
            return true;
          }}
        >
          <label className="field-lab">
            新版本
            <input
              className="field num"
              type="number"
              min={0.1}
              step="any"
              value={publishVer}
              onChange={(e) => {
                setPublishVer(e.target.value);
                if (publishError) setPublishError("");
              }}
            />
          </label>
        </Modal>
      ) : null}

      {modal?.kind === "history-view" ? (
        <Modal title={`版本 ${modal.snap.ver}`} cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
          <dl className="meta-list meta-list--plan">
            <dt>版本</dt>
            <dd className="num">{modal.snap.ver}</dd>
            <dt>保存时间</dt>
            <dd className="num">{modal.snap.savedAt}</dd>
            <dt>名称</dt>
            <dd>{modal.snap.title}</dd>
            <dt>类型</dt>
            <dd>{modal.snap.type}</dd>
            <dt>岗位</dt>
            <dd>{modal.snap.posts}</dd>
            <dt>学时</dt>
            <dd className="num">{modal.snap.hours}</dd>
            <dt>阶段</dt>
            <dd>{modal.snap.chapters.join("、") || "—"}</dd>
            <dt>测试</dt>
            <dd className="num">{modal.snap.quizzes.length}</dd>
            <dt>资料</dt>
            <dd className="num">{modal.snap.pack.files.length}</dd>
          </dl>
        </Modal>
      ) : null}

      {modal?.kind === "history-rollback" ? (
        <Modal
          title="回退历史版本"
          okLabel="回退"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const snap = modal.snap;
            commit((d) => {
              const row = d.teachCourses.find((x) => x.id === id);
              if (!row) return;
              applyCourseHistory(row, snap);
              pushAudit(d, "课程管理", "回退课程版本", `${row.title} ${snap.ver}`);
            });
            return true;
          }}
        >
          <p>
            将恢复为版本 <span className="num">{modal.snap.ver}</span> 的内容并发布，当前未发布的修改会丢弃。
          </p>
        </Modal>
      ) : null}

      {modal?.kind === "info" ? (
        <CourseInfoModal
          course={course}
          postOptions={postOptions}
          onClose={() => setModal(null)}
          onSave={(form) => {
            commit((d) => {
              const row = d.teachCourses.find((x) => x.id === id);
              if (!row) return;
              row.title = form.title;
              row.posts = form.posts;
              row.hours = form.hours;
              if (row.status === "草稿") row.type = form.type;
              pushAudit(d, "课程管理", "保存课程", row.title);
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "section" ? (
        <SectionModal
          sim={simCourse}
          quizzes={quizzes}
          sortOrder={pack.sections.length + 1}
          suggestedPhaseId={simCourse ? nextSimPhaseId(pack) : ""}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            if (!form.title.trim()) return false;
            if (simCourse && form.phaseId.trim() && packPhaseIdTaken(pack, form.phaseId.trim())) return false;
            patchCourse((row, p) => {
              const phaseId = simCourse ? form.phaseId || nextSimPhaseId(p) : undefined;
              p.sections.push({
                title: form.title.trim(),
                lessons: [],
                phaseId,
                quizId: simCourse ? form.quizId || undefined : undefined,
              });
              row.chapters = [...(row.chapters || []), form.title.trim()];
              if (simCourse) syncPhaseQuizBinding(row, phaseId, form.quizId || undefined);
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "section-edit" && pack.sections[modal.si] ? (
        <SectionModal
          sim={simCourse}
          quizzes={quizzes}
          initial={pack.sections[modal.si].title}
          initialPhaseId={pack.sections[modal.si].phaseId}
          initialQuizId={pack.sections[modal.si].quizId}
          sortOrder={modal.si + 1}
          title="编辑阶段"
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            if (!form.title.trim()) return false;
            const si = modal.si;
            if (simCourse && form.phaseId.trim() && packPhaseIdTaken(pack, form.phaseId.trim(), si)) return false;
            patchCourse((row, p) => {
              const sec = p.sections[si];
              if (!sec) return;
              const prevQuizId = sec.quizId;
              sec.title = form.title.trim();
              if (simCourse) {
                const phaseId = form.phaseId.trim() || undefined;
                sec.phaseId = phaseId;
                sec.quizId = form.quizId || undefined;
                syncPhaseQuizBinding(row, phaseId, form.quizId || undefined, prevQuizId);
              }
              row.chapters = p.sections.map((s) => s.title);
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "section-delete" && pack.sections[modal.si] ? (
        <Modal
          title="删除阶段"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const si = modal.si;
            patchCourse((row, p) => {
              p.sections.splice(si, 1);
              row.chapters = p.sections.map((s) => s.title);
            });
            return true;
          }}
        >
          <p>将同时删除阶段内全部步骤。</p>
        </Modal>
      ) : null}

      {modal?.kind === "lesson" ? (
        <StepAddModal
          sections={pack.sections}
          suggestedStepId={nextSimStepId(pack)}
          pack={pack}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            let goStep = "";
            patchCourse((row, p) => {
              const sec = p.sections[form.si];
              if (!sec) return;
              const lesson: CourseLesson = {
                no: `${form.si + 1}.${sec.lessons.length + 1}`,
                title: form.title.trim(),
                href: "#",
                stepId: form.stepId.trim(),
                risk: form.risk.trim() || undefined,
              };
              if (row.type === "三维实训") {
                lesson.operations = [];
                goStep = lesson.stepId || "";
              }
              sec.lessons.push(lesson);
            });
            if (goStep) {
              void navigate({
                to: "/teach/courses/$id/steps/$stepId",
                params: { id, stepId: goStep },
              });
            }
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "lesson-edit" && lessonEdit && !simCourse ? (
        <StepEditModal
          sortNo={lessonEdit.no}
          initialStepId={lessonEdit.stepId || lessonEdit.no}
          initialTitle={lessonEdit.title}
          initialRisk={lessonEdit.risk || ""}
          pack={pack}
          skipSi={modal.si}
          skipLi={modal.li}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            const { si, li } = modal;
            patchCourse((_row, p) => {
              const les = p.sections[si]?.lessons[li];
              if (!les) return;
              les.title = form.title.trim();
              les.stepId = form.stepId.trim();
              les.risk = form.risk.trim() || undefined;
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "lesson-delete" ? (
        <Modal
          title="删除步骤"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const { si, li } = modal;
            patchCourse((_row, p) => {
              p.sections[si]?.lessons.splice(li, 1);
            });
            return true;
          }}
        >
          <p>确认删除该步骤？</p>
        </Modal>
      ) : null}

      {modal?.kind === "quiz-add" ? (
        <QuizAddModal
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            if (!form.title.trim()) return false;
            const newId = `${course.id}-q-${uid("q")}`;
            patchCourse((row, _pack) => {
              const list = teachQuizzes(data, row);
              const item: TeachQuiz = {
                id: newId,
                title: form.title.trim(),
                status: "草稿",
                pass: form.pass,
                minutes: form.minutes,
                kind: "paper",
                questions: [],
              };
              list.push(item);
              row.quizzes = list;
            });
            setModal(null);
            void navigate({ to: "/teach/courses/$id/quizzes/$qid", params: { id, qid: newId } });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "quiz-delete" ? (
        <Modal
          title="删除测试"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const qid = modal.qid;
            const title = quizzes.find((x) => x.id === qid)?.title || "";
            patchCourse((row, pack) => {
              row.quizzes = teachQuizzes(data, row).filter((x) => x.id !== qid);
              pack.sections.forEach((s) => {
                if (s.quizId === qid) s.quizId = undefined;
              });
            });
            if (title) commit((d) => pushAudit(d, "课程管理", "删除随堂测", title));
            return true;
          }}
        >
          <p>删除后不可恢复。</p>
        </Modal>
      ) : null}

      {modal?.kind === "file-delete" ? (
        <Modal
          title="删除资料"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const fi = modal.fi;
            patchCourse((_row, p) => {
              if (fi >= 0) p.files.splice(fi, 1);
            });
            return true;
          }}
        >
          <p>确认删除该资料？</p>
        </Modal>
      ) : null}

      {modal?.kind === "model-add" ? (
        <CourseModelModal
          title="新增模型"
          suggestId={nextPackModelId(pack, "MD")}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            const id = form.modelId.trim();
            if (packModels.some((m) => m.modelId === id)) return false;
            patchCourse((_row, p) => {
              const next: CourseModelEntry[] = [...(p.models || []), { modelId: id, label: form.label, note: form.note }];
              next.sort((a, b) => a.modelId.localeCompare(b.modelId));
              p.models = next;
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "model-edit" && packModels[modal.mi] ? (
        <CourseModelModal
          title="编辑模型"
          lockId
          initial={packModels[modal.mi]}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            const mi = modal.mi;
            patchCourse((_row, p) => {
              const list = (p.models || []).slice();
              if (!list[mi]) return;
              list[mi] = { modelId: list[mi].modelId, label: form.label, note: form.note };
              p.models = list;
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "camera-add" ? (
        <CourseCameraModal
          title="新增机位"
          suggestId={nextPackCameraId(pack)}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            const id = form.cameraId.trim();
            if (packCameras.some((c) => c.cameraId === id)) return false;
            patchCourse((_row, p) => {
              const next: CourseCameraEntry[] = [
                ...(p.cameras || []),
                { cameraId: id, label: form.label, note: form.note },
              ];
              next.sort((a, b) => a.cameraId.localeCompare(b.cameraId));
              p.cameras = next;
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "camera-edit" && packCameras[modal.ci] ? (
        <CourseCameraModal
          title="编辑机位"
          lockId
          initial={packCameras[modal.ci]}
          onClose={() => setModal(null)}
          onConfirm={(form) => {
            const ci = modal.ci;
            patchCourse((_row, p) => {
              const list = (p.cameras || []).slice();
              if (!list[ci]) return;
              list[ci] = {
                ...list[ci],
                label: form.label,
                note: form.note,
              };
              p.cameras = list;
            });
            return true;
          }}
        />
      ) : null}

      {modal?.kind === "camera-delete" && packCameras[modal.ci] ? (
        <Modal
          title="删除机位"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const ci = modal.ci;
            patchCourse((_row, p) => {
              p.cameras = (p.cameras || []).filter((_, i) => i !== ci);
            });
            return true;
          }}
        >
          <p>
            确认删除 <span className="mono num">{packCameras[modal.ci].cameraId}</span>？
          </p>
        </Modal>
      ) : null}

      {modal?.kind === "model-delete" && packModels[modal.mi] ? (
        <Modal
          title="删除模型"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            const mi = modal.mi;
            patchCourse((_row, p) => {
              p.models = (p.models || []).filter((_, i) => i !== mi);
            });
            return true;
          }}
        >
          <p>
            确认删除 <span className="mono num">{packModels[modal.mi].modelId}</span>？
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}

function CourseModelModal({
  title,
  initial,
  lockId,
  suggestId,
  onClose,
  onConfirm,
}: {
  title: string;
  initial?: CourseModelEntry;
  lockId?: boolean;
  suggestId?: string;
  onClose: () => void;
  onConfirm: (form: { modelId: string; label: string; note?: string }) => boolean | void;
}) {
  const [modelId, setModelId] = useState(initial?.modelId || suggestId || "");
  const [label, setLabel] = useState(initial?.label || "");
  const [note, setNote] = useState(initial?.note || "");
  const [error, setError] = useState("");
  return (
    <Modal
      title={title}
      error={error}
      onClose={onClose}
      onConfirm={() => {
        const id = modelId.trim();
        if (!id) {
          setError("请填写模型编号");
          return false;
        }
        if (!CONVENTIONAL_MODEL_ID.test(id)) {
          setError("编号格式：v2 十位全码（如 MDPXZ01003、GFPXZ02038）");
          return false;
        }
        if (!label.trim()) {
          setError("请填写名称");
          return false;
        }
        const ok = onConfirm({ modelId: id, label: label.trim(), note: note.trim() || undefined });
        if (ok === false) {
          setError("模型编号已存在");
          return false;
        }
        return true;
      }}
    >
      <label className="field-lab">
        模型编号
        <input
          className="field mono"
          disabled={lockId}
          value={modelId}
          onChange={(e) => {
            setModelId(e.target.value);
            if (error) setError("");
          }}
          placeholder="MDPXZ01003"
        />
      </label>
      <label className="field-lab">
        名称
        <input
          className="field"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value);
            if (error) setError("");
          }}
          placeholder="高压柜分闸"
        />
      </label>
      <label className="field-lab">
        备注
        <input
          className="field"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Actor / 组件 Tag（选填）"
        />
      </label>
    </Modal>
  );
}

function CourseCameraModal({
  title,
  initial,
  lockId,
  suggestId,
  onClose,
  onConfirm,
}: {
  title: string;
  initial?: CourseCameraEntry;
  lockId?: boolean;
  suggestId?: string;
  onClose: () => void;
  onConfirm: (form: { cameraId: string; label: string; note?: string }) => boolean | void;
}) {
  const [cameraId, setCameraId] = useState(initial?.cameraId || suggestId || "");
  const [label, setLabel] = useState(initial?.label || "");
  const [note, setNote] = useState(initial?.note || "");
  const [error, setError] = useState("");
  return (
    <Modal
      title={title}
      error={error}
      onClose={onClose}
      onConfirm={() => {
        const id = cameraId.trim();
        if (!id) {
          setError("请填写机位编号");
          return false;
        }
        if (!CONVENTIONAL_CAMERA_ID.test(id)) {
          setError("编号格式：v2 十位全码（如 JWPXZ01001）");
          return false;
        }
        if (!label.trim()) {
          setError("请填写名称");
          return false;
        }
        const ok = onConfirm({ cameraId: id, label: label.trim(), note: note.trim() || undefined });
        if (ok === false) {
          setError("机位编号已存在");
          return false;
        }
        return true;
      }}
    >
      <label className="field-lab">
        机位编号
        <input
          className="field mono"
          disabled={lockId}
          value={cameraId}
          onChange={(e) => {
            setCameraId(e.target.value);
            if (error) setError("");
          }}
          placeholder="JWPXZ01001"
        />
      </label>
      <label className="field-lab">
        名称
        <input
          className="field"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value);
            if (error) setError("");
          }}
          placeholder="工装区"
        />
      </label>
      <label className="field-lab">
        备注
        <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="可选" />
      </label>
    </Modal>
  );
}

function CourseInfoModal({
  course,
  postOptions,
  onClose,
  onSave,
}: {
  course: TeachCourse;
  postOptions: string[];
  onClose: () => void;
  onSave: (form: { title: string; type: string; posts: string; hours: string }) => boolean | void;
}) {
  const [title, setTitle] = useState(course.title);
  const [type, setType] = useState(course.type);
  const [hours, setHours] = useState(() => courseHoursFieldValue(course.hours));
  const [postPick, setPostPick] = useState(() => postPickFromLabel(course.posts, postOptions));
  return (
    <Modal
      title="编辑课程信息"
      onClose={onClose}
      onConfirm={() => onSave({ title, type, posts: postLabelFromPick(postPick), hours: formatCourseHoursStored(hours) }) ?? true}
    >
      <label className="field-lab">
        课程名称
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="field-lab">
        类型
        <select className="field" value={type} disabled={course.status === "已发布" || course.status === "修订中"} onChange={(e) => setType(e.target.value)}>
          {(TEACH_COURSE_TYPES as string[]).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="field-lab">
        学时（h）
        <input className="field num" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="2.0" inputMode="decimal" />
      </label>
      <p className="pane-label">岗位</p>
      <div className="people-checks">
        {postOptions.map((post) => (
          <label key={post}>
            <input
              type="checkbox"
              checked={Boolean(postPick[post])}
              onChange={() => setPostPick((prev) => ({ ...prev, [post]: !prev[post] }))}
            />{" "}
            {post}
          </label>
        ))}
      </div>
    </Modal>
  );
}

function SectionModal({
  title = "新增阶段",
  initial,
  initialPhaseId,
  initialQuizId,
  suggestedPhaseId,
  sortOrder,
  sim,
  quizzes,
  onClose,
  onConfirm,
}: {
  title?: string;
  initial?: string;
  initialPhaseId?: string;
  initialQuizId?: string;
  suggestedPhaseId?: string;
  sortOrder?: number;
  sim?: boolean;
  quizzes?: TeachQuiz[];
  onClose: () => void;
  onConfirm: (form: { title: string; phaseId: string; quizId: string }) => boolean | void;
}) {
  const [sectionTitle, setSectionTitle] = useState(initial || "");
  const [phaseId, setPhaseId] = useState(initialPhaseId || suggestedPhaseId || "");
  const [quizId, setQuizId] = useState(initialQuizId || "");
  const [error, setError] = useState("");
  const phaseQuizzes = (quizzes || []).filter((q) => q.kind !== "sim");
  return (
    <Modal
      title={title}
      error={error}
      onClose={onClose}
      onConfirm={() => {
        const ok = onConfirm({ title: sectionTitle, phaseId, quizId });
        if (ok === false) {
          if (sim) setError("阶段编号已存在");
          return false;
        }
        setError("");
        return true;
      }}
    >
      {sortOrder ? (
        <label className="field-lab">
          排序
          <input className="field num" readOnly disabled value={sortOrder} />
        </label>
      ) : null}
      <label className="field-lab">
        阶段名称
        <input className="field" value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)} placeholder="如隔离验能" />
      </label>
      {sim ? (
        <>
          <label className="field-lab">
            阶段编号
            <input
              className="field num"
              value={phaseId}
              onChange={(e) => {
                setPhaseId(e.target.value);
                if (error) setError("");
              }}
              placeholder="P01"
            />
          </label>
          <label className="field-lab">
            阶段随堂测
            <select className="field" value={quizId} onChange={(e) => setQuizId(e.target.value)}>
              <option value="">不绑定</option>
              {phaseQuizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title}
                  {q.revising ? " · 修订中" : q.status === "已发布" ? " · 已发布" : " · 草稿"}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : null}
    </Modal>
  );
}

function StepAddModal({
  sections,
  suggestedStepId,
  pack,
  onClose,
  onConfirm,
}: {
  sections: CoursePack["sections"];
  suggestedStepId: string;
  pack: CoursePack;
  onClose: () => void;
  onConfirm: (form: { si: number; title: string; stepId: string; risk: string }) => boolean | void;
}) {
  const [si, setSi] = useState(0);
  const [title, setTitle] = useState("");
  const [stepId, setStepId] = useState(suggestedStepId);
  const [risk, setRisk] = useState("");
  const [error, setError] = useState("");
  const sortNo = `${si + 1}.${(sections[si]?.lessons.length || 0) + 1}`;
  return (
    <Modal
      title="新增步骤"
      error={error}
      onClose={onClose}
      onConfirm={() => {
        if (!title.trim()) {
          setError("请填写步骤名称");
          return false;
        }
        if (!stepId.trim()) {
          setError("请填写步骤编号");
          return false;
        }
        if (packStepIdTaken(pack, stepId)) {
          setError("步骤编号已存在");
          return false;
        }
        setError("");
        return onConfirm({ si, title, stepId, risk }) ?? true;
      }}
    >
      <label className="field-lab">
        所属阶段
        <select className="field" value={si} onChange={(e) => setSi(Number(e.target.value))}>
          {sections.map((s, i) => (
            <option key={s.title + i} value={i}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <label className="field-lab">
        排序
        <input className="field num" readOnly disabled value={sortNo} />
      </label>
      <label className="field-lab">
        步骤名称
        <input
          className="field"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          placeholder="步骤名称"
        />
      </label>
      <label className="field-lab">
        步骤编号
        <input
          className="field num"
          value={stepId}
          onChange={(e) => {
            setStepId(e.target.value);
            if (error) setError("");
          }}
          placeholder="S01"
        />
      </label>
      <label className="field-lab">
        风险提示
        <textarea className="field sop-risk" rows={3} value={risk} onChange={(e) => setRisk(e.target.value)} />
      </label>
    </Modal>
  );
}

function StepEditModal({
  sortNo,
  initialStepId,
  initialTitle,
  initialRisk,
  pack,
  skipSi,
  skipLi,
  onClose,
  onConfirm,
}: {
  sortNo?: string;
  initialStepId?: string;
  initialTitle?: string;
  initialRisk?: string;
  pack: CoursePack;
  skipSi: number;
  skipLi: number;
  onClose: () => void;
  onConfirm: (form: { title: string; stepId: string; risk: string }) => boolean | void;
}) {
  const [title, setTitle] = useState(initialTitle || "");
  const [stepId, setStepId] = useState(initialStepId || "");
  const [risk, setRisk] = useState(initialRisk || "");
  const [error, setError] = useState("");
  return (
    <Modal
      title="编辑步骤"
      error={error}
      onClose={onClose}
      onConfirm={() => {
        if (!title.trim()) {
          setError("请填写步骤名称");
          return false;
        }
        if (!stepId.trim()) {
          setError("请填写步骤编号");
          return false;
        }
        if (packStepIdTaken(pack, stepId, skipSi, skipLi)) {
          setError("步骤编号已存在");
          return false;
        }
        setError("");
        return onConfirm({ title, stepId, risk }) ?? true;
      }}
    >
      <label className="field-lab">
        排序
        <input className="field num" readOnly disabled value={sortNo || ""} />
      </label>
      <label className="field-lab">
        步骤名称
        <input
          className="field"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          placeholder="步骤名称"
        />
      </label>
      <label className="field-lab">
        步骤编号
        <input
          className="field num"
          value={stepId}
          onChange={(e) => {
            setStepId(e.target.value);
            if (error) setError("");
          }}
          placeholder="S01"
        />
      </label>
      <label className="field-lab">
        风险提示
        <textarea className="field sop-risk" rows={3} value={risk} onChange={(e) => setRisk(e.target.value)} />
      </label>
    </Modal>
  );
}

function QuizAddModal({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: (form: { title: string; pass: number; minutes: number }) => boolean | void;
}) {
  const [title, setTitle] = useState("");
  const [pass, setPass] = useState("60");
  return (
    <Modal
      title="新增测试"
      onClose={onClose}
      onConfirm={() => onConfirm({ title, pass: Number(pass) || 60, minutes: 0 }) ?? true}
    >
      <label className="field-lab">
        测试名称
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="如衬板结构随堂测" />
      </label>
      <label className="field-lab">
        及格线
        <input className="field" value={pass} onChange={(e) => setPass(e.target.value)} />
      </label>
    </Modal>
  );
}

export function ReviewPage() {
  return <Navigate to="/admin/plan" />;
}

export function ReviewCreatePage() {
  return <Navigate to="/admin/plan/new" />;
}

export function CourseArchivesPage() {
  const { data } = useTrainingData();
  if (!data) return null;
  return (
    <AppChrome opts={{ crumb: ["统计分析", "课程档案"] }}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>课程</th>
              <th>类型</th>
              <th>岗位</th>
              <th>状态</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {sortTeachCoursesCrusherFirst(data.teachCourses).map((c) => (
              <tr key={c.id}>
                <td>{c.title}</td>
                <td>{c.type}</td>
                <td>{c.posts}</td>
                <td>
                  <StatusTag label={c.status} />
                </td>
                <td className="col-act">
                  <Link className="btn-link" to={`/teach/courses/${c.id}?tab=chapters`}>
                    详情
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppChrome>
  );
}

export function CourseArchivePage() {
  const { id } = useParams({ strict: false }) as { id: string };
  return <Navigate to={"/teach/courses/$id" as const} params={{ id }} search={{ tab: "chapters" }} />;
}