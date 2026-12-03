import { useNavigate } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useMemo, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { POST_OPTS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, uid, uniqVals } from "@/lib/clone";
import { pushAudit } from "@/lib/domain";
import {
  canUnpublishPaper,
  clonePaperRecord,
  paperPlanRefCount,
  sessionsUsingPaper,
  unpublishPaper,
} from "@/lib/paper-editor";
import {
  applyPaperSimCourse,
  applyPaperTheoryCourse,
  paperCourseLabel,
  paperRequiresSimCourse,
  paperShowsSimCourse,
  paperShowsTheoryCourse,
  simTeachCourses,
  theoryTeachCourses,
} from "@/lib/paper-course";
import { isSopOnlyKind, PAPER_KINDS, paperKindDefaults } from "@/lib/paper-kind";
import { paperTheoryQuestions } from "@/lib/paper-editor";
import { postLabelFromPick, postPickFromLabel } from "@/lib/question-bank";
import type { Paper, TrainingData } from "@/types/training";

type PaperModal =
  | { kind: "create" }
  | { kind: "delete"; id: string }
  | { kind: "unpublish"; id: string };

function courseById(data: TrainingData, id: string) {
  return data.teachCourses.find((c) => c.id === id);
}

function CreatePaperModal({
  data,
  onClose,
}: {
  data: TrainingData;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { commit } = useTrainingData();
  const postOptions = data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS];
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<(typeof PAPER_KINDS)[number]>("理论");
  const [theoryCourseId, setTheoryCourseId] = useState("");
  const [simCourseId, setSimCourseId] = useState("");
  const [error, setError] = useState("");
  const [postPick, setPostPick] = useState<Record<string, boolean>>(() => postPickFromLabel("", postOptions));
  const theoryCourses = theoryTeachCourses(data);
  const simCourses = simTeachCourses(data);

  function applyCoursePosts(id: string) {
    const course = courseById(data, id);
    if (!course) return;
    setPostPick(postPickFromLabel(course.posts, postOptions));
  }

  function onKindChange(next: (typeof PAPER_KINDS)[number]) {
    setKind(next);
    setError("");
    if (!paperShowsTheoryCourse(next)) setTheoryCourseId("");
    if (!paperShowsSimCourse(next)) setSimCourseId("");
  }

  return (
    <Modal
      title="新建试卷"
      error={error}
      onClose={onClose}
      onConfirm={() => {
        if (!title.trim()) {
          setError("请填写试卷名称");
          return false;
        }
        if (paperRequiresSimCourse(kind) && !simCourseId) {
          setError("含实训须选择实训课程");
          return false;
        }
        const theory = theoryCourseId ? courseById(data, theoryCourseId) : null;
        const sim = simCourseId ? courseById(data, simCourseId) : null;
        const posts = postLabelFromPick(postPick);
        const defs = paperKindDefaults(kind);
        const newId = uid("paper");
        commit((d) => {
          const row: Paper = {
            id: newId,
            title: title.trim(),
            kind,
            course: "",
            courseId: "",
            theoryCourseId: "",
            theoryCourse: "",
            simCourseId: "",
            simCourse: "",
            bankId: "",
            posts,
            audiencePosts: Object.keys(postPick).filter((k) => postPick[k]),
            status: "草稿",
            pass: defs.pass,
            minutes: defs.minutes,
            attempts: 1,
            shuffleQ: false,
            shuffleOpt: false,
            halfOnMiss: defs.halfOnMiss,
            switchLimit: 0,
            publishStart: "",
            publishEnd: "",
            qids: [],
            questions: [],
            sections: [],
          };
          if (paperShowsTheoryCourse(kind)) applyPaperTheoryCourse(row, theory);
          if (paperShowsSimCourse(kind)) applyPaperSimCourse(row, sim);
          d.papers.push(row);
          pushAudit(d, "试卷管理", "新建试卷", title.trim());
        });
        void navigate({ to: "/teach/papers/$id", params: { id: newId } });
        return true;
      }}
    >
      <label className="field-lab">
        名称
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="试卷名称" />
      </label>
      <label className="field-lab">
        类型
        <select className="field" value={kind} onChange={(e) => onKindChange(e.target.value as (typeof PAPER_KINDS)[number])}>
          {PAPER_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      {paperShowsTheoryCourse(kind) ? (
        <label className="field-lab">
          理论课程
          <select
            className="field"
            value={theoryCourseId}
            onChange={(e) => {
              setTheoryCourseId(e.target.value);
              if (e.target.value) applyCoursePosts(e.target.value);
            }}
          >
            <option value="">不关联</option>
            {theoryCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {paperShowsSimCourse(kind) ? (
        <label className="field-lab">
          实训课程
          <select
            className="field"
            value={simCourseId}
            onChange={(e) => {
              setSimCourseId(e.target.value);
              if (e.target.value) applyCoursePosts(e.target.value);
            }}
          >
            <option value="">请选择实训课程</option>
            {simCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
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

export function PapersPage() {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-kind": "全部", "f-status": "全部", "f-course": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [modal, setModal] = useState<PaperModal | null>(null);
  const list = useMemo(
    () =>
      data
        ? data.papers.filter(
            (p) =>
              (hitAll(applied["f-kind"]) || p.kind === applied["f-kind"]) &&
              (hitAll(applied["f-status"]) || p.status === applied["f-status"]) &&
              (hitAll(applied["f-course"]) ||
                paperCourseLabel(p) === applied["f-course"] ||
                p.course === applied["f-course"] ||
                p.theoryCourse === applied["f-course"] ||
                p.simCourse === applied["f-course"]) &&
              hitKw(applied["f-q"], [p.title, p.course, p.theoryCourse, p.simCourse, p.posts]),
          )
        : [],
    [data, applied],
  );
  const pager = useListPager(list, JSON.stringify(applied));
  if (!data) return null;
  const deleting = modal?.kind === "delete" ? data.papers.find((p) => p.id === modal.id) : undefined;
  const deleteRefs = deleting ? sessionsUsingPaper(data, deleting.id) : [];
  const unpublishing = modal?.kind === "unpublish" ? data.papers.find((p) => p.id === modal.id) : undefined;

  function doClone(p: Paper) {
    const copy = clonePaperRecord(data!, p);
    commit((d) => {
      d.papers.push(copy);
      pushAudit(d, "试卷管理", "复制试卷", copy.title);
    });
    void navigate({ to: "/teach/papers/$id", params: { id: copy.id } });
  }

  return (
    <AppChrome opts={{ crumb: ["试卷管理", "试卷"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-kind": "全部", "f-status": "全部", "f-course": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <button type="button" className="btn btn-primary" onClick={() => setModal({ kind: "create" })}>
            新建试卷
          </button>
        }
      >
        <FilterSelect label="类型" value={draft["f-kind"]} options={[...PAPER_KINDS]} onChange={(v) => setDraft({ ...draft, "f-kind": v })} />
        <FilterSelect label="状态" value={draft["f-status"]} options={uniqVals(data.papers, "status")} onChange={(v) => setDraft({ ...draft, "f-status": v })} />
        <FilterSelect
          label="关联课程"
          value={draft["f-course"]}
          options={[...new Set(data.papers.flatMap((p) => [p.theoryCourse, p.simCourse, p.course].filter(Boolean) as string[]))]}
          onChange={(v) => setDraft({ ...draft, "f-course": v })}
        />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="试卷名称 / 课程" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>试卷</th>
              <th>类型</th>
              <th>理论课程</th>
              <th>实训课程</th>
              <th>题量</th>
              <th>及格</th>
              <th>时长</th>
              <th>状态</th>
              <th>引用</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length
              ? pager.slice.map((p) => {
                  const refs = sessionsUsingPaper(data, p.id).length;
                  const canUnpublish = canUnpublishPaper(data, p);
                  return (
                    <tr key={p.id}>
                      <td>{p.title}</td>
                      <td>{p.kind}</td>
                      <td>{p.theoryCourse || "—"}</td>
                      <td>
                        {p.simCourseId ? (
                          <Link className="btn-link" to={`/teach/courses/${p.simCourseId}`}>
                            {p.simCourse || p.simCourseId}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="num">
                        {isSopOnlyKind(p.kind)
                          ? "—"
                          : paperTheoryQuestions(p).length || (p.questions && p.questions.length) || (p.qids && p.qids.length) || 0}
                      </td>
                      <td className="num">{p.pass}</td>
                      <td className="num">{p.minutes}</td>
                      <td>
                        <StatusTag label={p.status} />
                      </td>
                      <td className="num">{refs}</td>
                      <td className="col-act">
                        <Link className="btn-link" to={"/teach/papers/" + p.id}>
                          详情
                        </Link>
                        <button type="button" className="btn-link" onClick={() => doClone(p)}>
                          复制
                        </button>
                        {canUnpublish ? (
                          <button type="button" className="btn-link" onClick={() => setModal({ kind: "unpublish", id: p.id })}>
                            撤回
                          </button>
                        ) : null}
                        <button type="button" className="btn-link" onClick={() => setModal({ kind: "delete", id: p.id })}>
                          删除
                        </button>
                      </td>
                    </tr>
                  );
                })
              : emptyRow(10)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {modal?.kind === "create" ? <CreatePaperModal data={data} onClose={() => setModal(null)} /> : null}
      {modal?.kind === "delete" && deleting ? (
        deleteRefs.length ? (
          <Modal title="删除试卷" cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
            <p className="muted">已被 {deleteRefs.length} 场考试引用，不可删除。</p>
          </Modal>
        ) : (
          <Modal
            title="删除试卷"
            okLabel="删除"
            onClose={() => setModal(null)}
            onConfirm={() => {
              commit((d) => {
                const i = d.papers.findIndex((x) => x.id === deleting.id);
                if (i >= 0) d.papers.splice(i, 1);
                pushAudit(d, "试卷管理", "删除试卷", deleting.title);
              });
            }}
          >
            <p>删除后不可恢复。</p>
          </Modal>
        )
      ) : null}
      {modal?.kind === "unpublish" && unpublishing ? (
        !canUnpublishPaper(data, unpublishing) ? (
          <Modal title="撤回草稿" cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
            <p className="muted">
              已被引用，不可撤回（方案 {paperPlanRefCount(data, unpublishing.id)} 处
              {sessionsUsingPaper(data, unpublishing.id).length
                ? `；场次 ${sessionsUsingPaper(data, unpublishing.id).length} 场`
                : ""}
              ）。
            </p>
          </Modal>
        ) : (
          <Modal
            title="撤回草稿"
            okLabel="撤回"
            onClose={() => setModal(null)}
            onConfirm={() => {
              commit((d) => {
                const row = d.papers.find((x) => x.id === unpublishing.id);
                if (row && canUnpublishPaper(d, row)) unpublishPaper(row);
                pushAudit(d, "试卷管理", "撤回试卷", unpublishing.title);
              });
            }}
          >
            <p>撤回为草稿后可继续改题；重新发布后可被培训班次选用。</p>
          </Modal>
        )
      ) : null}
    </AppChrome>
  );
}
