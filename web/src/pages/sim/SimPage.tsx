import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useEffect, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { SimCanvas } from "@/components/sim/SimCanvas";
import { PxzAnnualPage } from "@/pages/sim/PxzAnnualPage";
import { COURSES, TOOLS } from "@/data/seed";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import {
  applyExamFail,
  examCourseHref,
  examEnterBlock,
  examPassLine,
  maybeFinishRetrain,
  pushArchive,
  sessionById,
  sessionHref,
  sessionStatus,
  sopSteps,
  syncLearnerScores,
  syncPersonObjectProgress,
} from "@/lib/domain";
import { applyPaperScoreForPlan } from "@/lib/training-plan";
import { nowStamp } from "@/lib/clone";
import type { LearnerCourse, SimSess } from "@/types/training";

const NAMES: Record<string, string> = {
  lockout: "进线柜 / 停电挂牌点",
  gauge: "压力表",
  bolt: "衬板螺栓",
  liner: "筒体衬板",
  guard: "防护罩",
  hoist: "吊梁",
};

export function SimPage() {
  const { id = "liner" } = useParams({ strict: false }) as { id: string };
  const search = useSearch({ strict: false }) as { mode?: string };
  if (id === "pxz-annual" || id === "pxz-concave") {
    return <PxzAnnualPage key={`${id}-${search.mode || "practice"}`} courseId={id} />;
  }
  return <SagSimPage id={id} />;
}

function SagSimPage({ id }: { id: string }) {
  const search = useSearch({ strict: false }) as { mode?: string; sid?: string };
  const { data, commit } = useTrainingData();
  const user = useUser();
  const navigate = useNavigate();
  const [hint, setHint] = useState("");
  const [title, setTitle] = useState("");
  const [risk, setRisk] = useState("");
  const [badTool, setBadTool] = useState("");
  const [examExitOpen, setExamExitOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const isCogn = id === "cogn";
  const isExam = !isCogn && search.mode === "exam";
  const course = ((COURSES as LearnerCourse[]).find((c) => c.id === id) || (COURSES as LearnerCourse[])[1]);
  const steps = sopSteps();

  useEffect(() => {
    if (!data || !user) return;
    if (isExam) {
      const examSess = search.sid ? sessionById(data, search.sid) : null;
      const st = examSess ? sessionStatus(examSess) : "";
      if (examSess && st === "已结束") {
        void navigate({ to: "/learn", search: { tab: "exam" } });
        return;
      }
      if (examSess) {
        const block = examEnterBlock(data, examSess, user.name);
        if (block?.type === "prereq") {
          void navigate({ to: examCourseHref(data, block.courseId) });
          return;
        }
        if (block?.type === "nomakeup") {
          void navigate({ to: sessionHref(examSess) });
        }
      }
    }
  }, [data, user, isExam, search.sid, id, navigate]);

  useEffect(() => {
    if (!data || !isExam) return;
    const sess = data.session.sopExam;
    if (sess.done.liner) return;
    if (sess.left == null) {
      commit((d) => {
        d.session.sopExam.left = 15 * 60;
      });
    }
    timerRef.current = window.setInterval(() => {
      commit((d) => {
        const s = d.session.sopExam;
        if (s.left == null) s.left = 15 * 60;
        s.left -= 1;
        if (s.left <= 0) finishSop(d, s.done.liner ? "时间到，已交卷。" : "时间到，未完成全部步骤，按不及格交卷。");
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [commit, isExam]);

  if (!data) return null;
  const examSess = isExam && search.sid ? sessionById(data, search.sid) : isExam ? sessionById(data, "ex-liner-open") : null;
  if (isExam && examSess && sessionStatus(examSess) === "待开考") {
    return (
      <AppChrome opts={{ hideHead: true, noSide: true, back: "/learn?tab=exam", title: examSess.title }}>
        <div className="course-focus">
          <div className="page-head">
            <div>
              <h2 className="course-focus-title">{examSess.title}</h2>
              <p className="page-lead" style={{ margin: 0 }}>
                {examSess.start || examSess.when} — {examSess.end || ""}
              </p>
            </div>
            <StatusTag label="待开考" />
          </div>
        </div>
      </AppChrome>
    );
  }
  const sess: SimSess = isExam ? data.session.sopExam : data.session.sim;
  const step = steps.find((s) => s.id === sess.step) || steps[0];
  const finished = isExam && sess.done.liner;
  const slim = isExam ? sess.slim !== false : sess.slim;
  const backHref = isExam ? "/learn?tab=exam" : `/course/${course.id}`;
  const meta = isCogn ? "认知模式 · 可旋转点选" : isExam ? "考试模式 · 无教学提示 · 课程包 v1.2" : "训练模式 · 课程包 v1.2";
  const liveHint = hint || (isCogn ? "拖拽旋转，点选部件查看说明" : isExam ? (finished ? "实训考试已交卷，成绩已回传考试中心。" : "考试进行中，本步无操作提示。") : step.hint);
  const liveTitle = title || (isCogn ? "设备结构认知" : step.id + " " + step.title);
  const liveRisk = risk || (isCogn ? "检修、吊装区域已在场景中标出，勿进入未隔离设备。" : isExam ? "考试模式不提供风险教学提示。" : step.risk);
  const highlight = isExam || isCogn ? (isCogn ? "liner" : null) : step.highlight;
  const left = sess.left ?? 15 * 60;
  const mm = String(Math.floor(Math.max(0, left) / 60)).padStart(2, "0");
  const ss = String(Math.max(0, left) % 60).padStart(2, "0");

  function finishSop(d: typeof data, msg: string) {
    if (!d) return;
    const s = d.session.sopExam;
    s.done.liner = true;
    if (timerRef.current) clearInterval(timerRef.current);
    syncLearnerScores(d);
    pushArchive(d, "SOP 实训考试 " + s.score + " 分");
    const ex = search.sid ? sessionById(d, search.sid) : sessionById(d, "ex-liner-open");
    if (user && ex) {
      const row = ex.rows.find((r) => r.name === user.name);
      const pass = !!s.done.liner && s.score >= examPassLine(ex);
      if (row) {
        row.score = s.score;
        row.passed = pass;
        row.status = pass ? "已交卷" : "不及格";
        row.attemptsUsed = (row.attemptsUsed || 0) + 1;
        row.submittedAt = nowStamp();
      }
      if (ex.paperId && ex.tplId) {
        applyPaperScoreForPlan(d, user.name, ex.tplId, ex.paperId, s.score, {
          doneAt: nowStamp(),
          scoreRef: ex.id,
        });
      }
      if (!pass) applyExamFail(d, ex, user.name);
    }
    setHint(msg);
    setTitle("已交卷 · " + s.score + " 分");
  }

  function deduct(n: number, label: string) {
    commit((d) => {
      const s = isExam ? d.session.sopExam : d.session.sim;
      s.score = Math.max(0, s.score - n);
      if (s.deduct.indexOf(label) < 0) s.deduct.push(label);
      if (isExam) s.log = (s.log || []).concat(label);
    });
  }

  function onPick(pickId: string) {
    if (isCogn) {
      setHint(NAMES[pickId] || pickId);
      setTitle(NAMES[pickId] || pickId);
      commit((d) => {
        d.session.sim.done.cogn = true;
        if (user) {
          maybeFinishRetrain(d, user.name, "cogn");
          syncPersonObjectProgress(d, user.name, "课程", "cogn", {
            status: "已完成",
            progress: 100,
            doneAt: nowStamp(),
          });
        }
      });
      return;
    }
    if (sess.done.liner) return;
    const cur = steps.find((s) => s.id === sess.step);
    if (!cur) return;
    if (cur.tool && sess.tool !== cur.tool) {
      deduct(8, "工具错误 −8");
      setRisk(isExam ? "工具不正确，已记入扣分。" : "请先在右侧选择正确工具，再点选对象。");
      return;
    }
    if (pickId !== cur.pick) {
      deduct(6, "对象错误 −6");
      setRisk(isExam ? "对象不正确，已记入扣分。" : "对象不正确。当前应操作：" + cur.checks[0].replace("对象：", "") + "。");
      return;
    }
    commit((d) => {
      const s = isExam ? d.session.sopExam : d.session.sim;
      s.done["s" + cur.id] = true;
      if (cur.id === 6) {
        s.done.liner = true;
        if (isExam) finishSop(d, "实训考试完成，成绩已回传考试中心。");
        else {
          pushArchive(d, "完成半自磨机衬板更换 SOP 实训，得分 " + s.score);
          if (user) {
            maybeFinishRetrain(d, user.name, "liner");
            syncPersonObjectProgress(d, user.name, "课程", "liner", {
              status: "已完成",
              progress: 100,
              doneAt: nowStamp(),
            });
          }
          setHint("实训完成，成绩已回传档案。");
          setTitle("已完成");
        }
        return;
      }
      s.step = cur.id + 1;
    });
  }

  return (
    <AppChrome opts={{ hideHead: true, noSide: true }}>
      <div className="sim-page">
        <div className="sim-bar">
          {isExam && !finished ? (
            <button type="button" className="btn-back" onClick={() => setExamExitOpen(true)} aria-label="返回">
              返回
            </button>
          ) : (
            <Link className="btn-back" to={backHref}>
              返回
            </Link>
          )}
          <strong>{course.title}</strong>
          <span className="meta">{meta}</span>
          {isExam && !finished ? <span className="num exam-timer">{mm}:{ss}</span> : null}
          <span className="sim-score num">{isCogn ? "—" : sess.score + " 分"}</span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              commit((d) => {
                const s = isExam ? d.session.sopExam : d.session.sim;
                s.slim = !slim;
              })
            }
          >
            {slim ? "展开目录" : "收起目录"}
          </button>
        </div>
        <div className={`sim-body is-learner-sim${slim ? " is-slim" : ""}`}>
          <aside className="sim-tree">
            <p className="aside-label">课程与场景</p>
            {isCogn ? (
              <>
                <button type="button" className="sim-node is-current">半自磨机</button>
                <button type="button" className="sim-node">进线柜</button>
                <button type="button" className="sim-node">衬板</button>
                <button type="button" className="sim-node">防护罩</button>
              </>
            ) : (
              steps.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  className={`sim-node${sess.done["s" + s.id] ? " is-done" : ""}${s.id === sess.step ? " is-current" : ""}`}
                  onClick={() => {
                    if (isExam || s.id > sess.step) return;
                    commit((d) => {
                      (isExam ? d.session.sopExam : d.session.sim).step = s.id;
                    });
                  }}
                >
                  {s.id} {s.title}
                </button>
              ))
            )}
            <p className="aside-label" style={{ marginTop: 12 }}>
              完成 {isCogn ? (data.session.sim.done.cogn ? "已完成" : "探索中") : Object.keys(sess.done).filter((k) => k[0] === "s").length + " / 6"}
            </p>
          </aside>
          <section className="sim-stage canvas-bg">
            <SimCanvas onPick={onPick} highlight={highlight} />
            <p className="sim-hint">{liveHint}</p>
          </section>
          <aside className="sim-dock">
            <section className="sim-block">
              <p className="aside-label">当前步骤</p>
              <h2>{liveTitle}</h2>
              <ul className="sim-checks">
                {isCogn ? (
                  <li>认设备、认部件、认位置、认风险</li>
                ) : isExam ? (
                  <li>按现场作业完成当前步骤</li>
                ) : (
                  step.checks.map((x) => <li key={x}>{x}</li>)
                )}
              </ul>
            </section>
            {isCogn ? null : (
              <section className="sim-block">
                <p className="aside-label">本步工具</p>
                <div className="sim-tools">
                  {(TOOLS as Array<{ id: string; name: string }>).map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      className={`btn sim-tool${sess.tool === t.id ? " is-on" : ""}${badTool === t.id ? " is-bad" : ""}`}
                      onClick={() => {
                        if (sess.done.liner) return;
                        const need = steps.find((s) => s.id === sess.step)?.tool;
                        if (need && t.id !== need) {
                          setBadTool(t.id);
                          deduct(8, "工具错误 −8");
                          setRisk(isExam ? "工具不正确，已记入扣分。" : "工具不正确。本步应使用" + (TOOLS as Array<{ id: string; name: string }>).find((x) => x.id === need)?.name + "。");
                          return;
                        }
                        setBadTool("");
                        commit((d) => {
                          (isExam ? d.session.sopExam : d.session.sim).tool = t.id;
                        });
                      }}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </section>
            )}
            <section className="sim-block">
              <p className="aside-label">{isExam ? "过程记录" : "风险提示"}</p>
              <p className="sim-msg">{liveRisk}</p>
            </section>
            <section className="sim-block">
              <p className="aside-label">过程评分</p>
              <p className="sim-live">
                <strong className="num">{isCogn ? "—" : sess.score}</strong>
                <span> 当前分</span>
              </p>
              <p className="sim-deduct">{sess.deduct.length ? "累计 " + sess.deduct.join("、") : isExam ? "尚未扣分" : "本步尚未扣分"}</p>
            </section>
          </aside>
        </div>
      </div>
      {examExitOpen ? (
        <Modal
          title="离开将自动交卷"
          extraClass="modal-sim-milestone is-fail"
          onClose={() => setExamExitOpen(false)}
          okLabel="确认交卷并离开"
          onConfirm={() => {
            commit((d) => {
              finishSop(d, d.session.sopExam.done.liner ? "已交卷。" : "未完成全部步骤，按不及格交卷。");
            });
            void navigate({ to: "/learn", search: { tab: "exam" } });
          }}
        >
          <p>考核中途不可退出。确认离开后将自动交卷。</p>
          <p className="muted" style={{ marginTop: 8 }}>
            未完成全部步骤将记为不及格，不以当前过程分判定合格。
          </p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
