import { Navigate, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { emptyRow } from "@/components/common/FilterBar";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import {
  blankSimOp,
  canEditCourseContent,
  courseContentLocked,
  courseLockHint,
  findPackLessonLoc,
  packStepIdTaken,
  renameLessonStepId,
  sanitizeSimOp,
  packCamerasForOptions,
  simOpSortNo,
  simTargetCatalogFromPack,
  validateSopLesson,
} from "@/lib/course-editor";
import { teachPack } from "@/lib/domain";
import type { CourseLesson, CourseSimOp, TeachCourse } from "@/types/training";
import { SimOpFields, type SimOpFieldsHandle } from "@/pages/teach/SimOpFields";

function patchLessonAt(
  commit: (fn: (d: { teachCourses: TeachCourse[] }) => void) => void,
  courseId: string,
  stepId: string,
  fn: (les: CourseLesson) => void,
) {
  commit((d) => {
    const row = d.teachCourses.find((x) => x.id === courseId);
    if (!row?.pack) return;
    const loc = findPackLessonLoc(row.pack, stepId);
    if (!loc) return;
    fn(loc.lesson);
  });
}

function moveOps(list: CourseSimOp[], from: number, dir: -1 | 1) {
  const to = from + dir;
  if (to < 0 || to >= list.length) return list;
  const copy = list.slice();
  const [row] = copy.splice(from, 1);
  copy.splice(to, 0, row);
  return copy.map((o, n) => ({ ...o, order: n + 1 }));
}

export function SopStepEditorPage() {
  const { id: courseId, stepId } = useParams({ from: "/teach/courses/$id/steps/$stepId" });
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [editing, setEditing] = useState<number | null>(null);
  const [stepCode, setStepCode] = useState("");
  const [stepCodeErr, setStepCodeErr] = useState("");
  const [stepSaveErr, setStepSaveErr] = useState("");
  const [opModalErr, setOpModalErr] = useState("");
  const opFieldsRef = useRef<SimOpFieldsHandle>(null);

  const course = data?.teachCourses.find((x) => x.id === courseId);
  const pack = course ? teachPack(data!, course) : undefined;
  const loc = findPackLessonLoc(pack, stepId);
  const lesson = loc?.lesson;
  const ops = lesson?.operations || [];
  const targetCatalog = useMemo(() => simTargetCatalogFromPack(pack), [pack]);
  const cameraOptions = useMemo(() => packCamerasForOptions(pack), [pack]);
  const locked = !course || !canEditCourseContent(course);
  const lockMsg =
    data && course && courseContentLocked(data, course)
      ? courseLockHint(data, course)
      : "当前版本不可改内容。请从课程页选择「编辑」修订当前版，或「升版」后再改。";

  useEffect(() => {
    if (editing == null) return;
    if (!ops.length) {
      setEditing(null);
      return;
    }
    if (editing >= ops.length) setEditing(ops.length - 1);
  }, [ops.length, editing]);

  useEffect(() => {
    setStepCode(lesson?.stepId || "");
    setStepCodeErr("");
  }, [stepId, lesson?.stepId]);

  useEffect(() => {
    setOpModalErr("");
  }, [editing]);

  if (!data) return null;
  if (!course || course.type !== "三维实训") {
    return <Navigate to="/teach/courses/$id" params={{ id: courseId }} search={{ tab: "chapters" }} />;
  }
  if (!lesson) {
    return (
      <AppChrome opts={{ crumb: ["课程管理", course.title] }}>
        <p>未找到步骤。</p>
        <Link className="btn btn-sm" to={`/teach/courses/${courseId}?tab=chapters`}>
          返回章节
        </Link>
      </AppChrome>
    );
  }

  const sortNo = lesson.no || (loc ? `${loc.si + 1}.${loc.li + 1}` : "1.1");
  const cur = editing != null ? ops[editing] : undefined;
  function commitStepCode(): boolean {
    if (locked || !loc || !pack) return true;
    const next = stepCode.trim();
    if (!next) {
      setStepCodeErr("请填写步骤编号");
      setStepCode(lesson.stepId || "");
      return false;
    }
    if (next === lesson.stepId) {
      setStepCodeErr("");
      return true;
    }
    if (packStepIdTaken(pack, next, loc.si, loc.li)) {
      setStepCodeErr("步骤编号已存在");
      setStepCode(lesson.stepId || "");
      return false;
    }
    commit((d) => {
      const row = d.teachCourses.find((x) => x.id === courseId);
      if (!row?.pack) return;
      if (!renameLessonStepId(row.pack, loc.si, loc.li, next)) return;
    });
    setStepCodeErr("");
    if (next !== stepId) {
      void navigate({ to: "/teach/courses/$id/steps/$stepId", params: { id: courseId, stepId: next }, replace: true });
    }
    return true;
  }

  function goChapters() {
    void navigate({ to: "/teach/courses/$id", params: { id: courseId }, search: { tab: "chapters" } });
  }

  function handleSave() {
    if (!locked) {
      if (!commitStepCode()) return;
      const chainErr = validateSopLesson({ title: lesson.title, operations: ops });
      if (chainErr) {
        setStepSaveErr(chainErr);
        return;
      }
    }
    setStepSaveErr("");
    goChapters();
  }

  function closeOpModal() {
    setOpModalErr("");
    setEditing(null);
  }

  function saveOpModal(): boolean {
    const err = opFieldsRef.current?.tryCommit() ?? "无法保存操作";
    if (err) {
      setOpModalErr(err);
      return false;
    }
    setOpModalErr("");
    return true;
  }

  function goSiblingOp(dir: -1 | 1) {
    if (editing == null) return;
    if (!locked) {
      if (!saveOpModal()) return;
      setOpModalErr("");
    }
    setEditing((n) => {
      const i = n ?? 0;
      const next = i + dir;
      if (next < 0 || next >= ops.length) return i;
      return next;
    });
  }

  function handleCancel() {
    goChapters();
  }

  function patchLes(fn: (les: CourseLesson) => void) {
    if (locked) return;
    patchLessonAt(commit, courseId, stepId, fn);
  }

  function addOp() {
    const next = {
      ...blankSimOp(ops.length + 1),
      id: `OP${ops.length + 1}-${Date.now().toString(36)}`,
    };
    patchLes((les) => {
      les.operations = (les.operations || []).concat(next);
    });
    setEditing(ops.length);
  }

  function shiftOp(i: number, dir: -1 | 1) {
    patchLes((les) => {
      les.operations = moveOps(les.operations || [], i, dir);
    });
    if (editing === i) setEditing(i + dir);
  }

  function removeOp(i: number) {
    patchLes((les) => {
      les.operations = (les.operations || []).filter((_, j) => j !== i);
    });
    if (editing == null) return;
    if (!ops.length || ops.length === 1) {
      setEditing(null);
      return;
    }
    if (editing === i) setEditing(Math.min(i, ops.length - 2));
    else if (editing > i) setEditing(editing - 1);
  }

  return (
    <AppChrome opts={{ crumb: ["课程管理", course.title, lesson.title], hideHead: true, noSide: true }}>
      <div className="paper-ed is-sop-step">
        <div className="paper-ed-bar">
          <div className="paper-ed-bar-title">
            <span className="num" title="排序编号">
              {sortNo}
            </span>
            <h2>
              <span className="num step-id" title="步骤编号">
                {lesson.stepId}
              </span>{" "}
              {lesson.title}
            </h2>
            <StatusTag label={course.status} />
          </div>
          <div className="paper-ed-bar-act">
            {locked ? null : (
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSave}>
                保存
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={handleCancel}>
              取消
            </button>
          </div>
        </div>
        {locked ? <p className="paper-ed-alert is-lock">{lockMsg || "当前版本不可改内容。"}</p> : null}
        {stepSaveErr ? <p className="paper-ed-alert">{stepSaveErr}</p> : null}
        <section className="paper-ed-main sop-step-main">
          <>
              <div className="sop-step-card">
                <h3 className="sop-step-sec-title">步骤属性</h3>
                <div className="sop-step-fields sop-step-fields--attrs">
                  <label className="field-lab">
                    排序
                    <input className="field num" readOnly disabled value={sortNo} />
                  </label>
                  <label className="field-lab">
                    步骤名称
                    <input
                      className="field"
                      disabled={locked}
                      value={lesson.title}
                      onChange={(e) => patchLes((les) => { les.title = e.target.value; })}
                      placeholder="步骤名称"
                    />
                  </label>
                  <label className="field-lab">
                    步骤编号
                    <input
                      className="field num"
                      disabled={locked}
                      value={stepCode}
                      onChange={(e) => {
                        setStepCode(e.target.value);
                        if (stepCodeErr) setStepCodeErr("");
                      }}
                      onBlur={commitStepCode}
                      placeholder="S01"
                    />
                    {stepCodeErr ? <span className="field-err">{stepCodeErr}</span> : null}
                  </label>
                  <label className="field-lab sop-step-span">
                    风险提示
                    <textarea
                      className="field sop-risk"
                      disabled={locked}
                      rows={3}
                      value={lesson.risk || ""}
                      onChange={(e) => patchLes((les) => { les.risk = e.target.value; })}
                    />
                  </label>
                </div>
              </div>
              <div className="sop-step-card sop-step-card--ops">
                <div className="course-pane-head sop-op-table-head">
                  <span>
                    操作链 <b className="num">{ops.length}</b>
                  </span>
                  {locked ? null : (
                    <button type="button" className="btn btn-sm btn-primary" onClick={addOp}>
                      新增
                    </button>
                  )}
                </div>
                <div className="table-wrap sop-op-table">
                  <table>
                    <thead>
                      <tr>
                        <th className="num col-narrow">序号</th>
                        <th className="mono">操作编号</th>
                        <th>操作名称</th>
                        <th>类型</th>
                        <th>动画 ID</th>
                        <th className="col-act">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ops.length
                        ? ops.map((op, i) => {
                            return (
                              <tr key={op.id + i} className={editing === i ? "is-current" : ""} onClick={() => setEditing(i)}>
                                <td className="num">{simOpSortNo(sortNo, op.order)}</td>
                                <td className="mono num">{op.id.trim() || "—"}</td>
                                <td>{op.doneLabel.trim() || "未命名"}</td>
                                <td>{op.how}</td>
                                <td className="mono muted sop-op-clip" title={op.clipId || ""}>
                                  {op.clipId?.trim() || "—"}
                                </td>
                                <td className="col-act" onClick={(e) => e.stopPropagation()}>
                                  <button type="button" className="btn-link" onClick={() => setEditing(i)}>
                                    {locked ? "详情" : "编辑"}
                                  </button>
                                  {locked ? null : (
                                    <>
                                      <button type="button" className="btn-link" disabled={i === 0} onClick={() => shiftOp(i, -1)}>
                                        上移
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-link"
                                        disabled={i >= ops.length - 1}
                                        onClick={() => shiftOp(i, 1)}
                                      >
                                        下移
                                      </button>
                                      <button type="button" className="btn-link" onClick={() => removeOp(i)}>
                                        删除
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        : emptyRow(6, "还没有操作，点击「新增」添加第一条。")}
                    </tbody>
                  </table>
                </div>
              </div>
          </>
        </section>
      </div>
      {cur ? (
        <Modal
          wide
          extraClass="modal-form is-sop-op"
          title={`操作 ${editing! + 1} · ${cur.id.trim() || "未填编号"} · ${cur.doneLabel.trim() || "未命名"}`}
          cancel={!locked}
          okLabel={locked ? "关闭" : "保存"}
          error={opModalErr}
          onClose={closeOpModal}
          onConfirm={locked ? undefined : saveOpModal}
          footerExtra={
            <span className="sop-op-modal-nav">
              <button type="button" className="btn btn-sm" disabled={editing === 0} onClick={() => goSiblingOp(-1)}>
                上一条
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={editing == null || editing >= ops.length - 1}
                onClick={() => goSiblingOp(1)}
              >
                下一条
              </button>
            </span>
          }
        >
          <SimOpFields
            ref={opFieldsRef}
            cameraOptions={cameraOptions}
            key={`${cur.id}-${editing}`}
            initial={cur}
            locked={locked}
            sortNo={simOpSortNo(sortNo, cur.order)}
            siblingOps={ops.filter((_, i) => i !== editing)}
            targetCatalog={targetCatalog}
            onCommit={(next) => {
              const ei = editing;
              if (ei == null) return;
              patchLes((les) => {
                const list = (les.operations || []).slice();
                if (ei < 0 || ei >= list.length) return;
                list[ei] = sanitizeSimOp({ ...next, order: ei + 1 });
                les.operations = list;
              });
            }}
          />
        </Modal>
      ) : null}
    </AppChrome>
  );
}
