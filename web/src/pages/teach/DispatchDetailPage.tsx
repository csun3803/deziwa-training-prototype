import { useParams, useSearch } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { AppLink as Link } from "@/components/common/AppLink";
import { AppChrome } from "@/components/chrome/AppChrome";
import { Modal } from "@/components/common/Modal";
import { StatusTag } from "@/components/common/StatusTag";
import { useTrainingData } from "@/hooks/useTrainingData";
import {
  dispatchJobById,
  dispatchJobToInst,
  dispatchJobToTplTask,
  dispatchPaperSession,
  dispatchTplTaskId,
  publishDispatchJob,
  validateDispatchJob,
} from "@/lib/dispatch-jobs";
import { pushAudit, taskObjectTitle } from "@/lib/domain";
import { answerHeadStatus, answerNeighbors, PlanAnswerView } from "@/pages/admin/PlanAnswerView";
import {
  drillHref,
  pickTab,
  TaskCheckView,
  TASK_TABS_COURSE,
  TASK_TABS_PAPER,
} from "@/pages/admin/PlanDetailPage";
import { rowPartScores } from "@/lib/exam-plan";

export function DispatchDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const search = useSearch({ strict: false }) as { task?: string; tab?: string; ans?: string };
  const [endOpen, setEndOpen] = useState(false);
  const [error, setError] = useState("");

  if (!data) return null;
  const job = dispatchJobById(data, id);
  if (!job) return <AppChrome opts={{ crumb: ["试卷管理", "任务派发"], back: "/teach/dispatch" }}>未找到任务。</AppChrome>;

  const inst = dispatchJobToInst(job);
  const tt = dispatchJobToTplTask(job);
  const draft = job.status === "草稿";
  const home = `/teach/dispatch/${job.id}`;
  const ttId = dispatchTplTaskId(job.id);
  const taskId = search.task || "";
  const ans = search.ans || "";
  const published = !draft;
  const focusTask = (ans || taskId === ttId || published) ? tt : undefined;
  const taskPeople = data.personTasks.filter((row) => row.planId === job.id && row.tplTaskId === tt.id);
  const paper = job.kind === "考试";
  const tabIds = focusTask ? (paper ? TASK_TABS_PAPER : TASK_TABS_COURSE).map((t) => t.id) : ["tasks"];
  const tab = pickTab(tabIds, search.tab, focusTask ? "roster" : "tasks");
  const rule = job.examRule;
  const sess = paper ? dispatchPaperSession(data, job) : undefined;

  function doPublish() {
    const err = validateDispatchJob(job, data!);
    if (err) {
      setError(err);
      return;
    }
    let pubErr = "";
    commit((d) => {
      const row = dispatchJobById(d, job.id);
      if (!row) return;
      pubErr = publishDispatchJob(d, row);
      if (!pubErr) pushAudit(d, "试卷管理", "发布任务", row.title);
    });
    setError(pubErr);
  }

  const drill = !!(focusTask || ans);
  const ansView = !!(ans && focusTask && paper);
  const chromeTitle = ans || (focusTask ? taskObjectTitle(data, tt.type, tt.objectId) : job.title);

  let chromeBack: string | undefined = "/teach/dispatch";
  let chromeBadge: ReactNode = <StatusTag label={job.status} />;
  let chromeActions: ReactNode = null;

  if (ansView && focusTask) {
    chromeBack = drillHref(home, { task: tt.id, tab: "roster" });
    const er = sess?.rows.find((r) => r.name === ans);
    const sc = sess && er ? rowPartScores(sess, er).total : null;
    chromeBadge = sess ? <StatusTag label={answerHeadStatus(sess, er, sc)} /> : null;
    const { prev, next } = answerNeighbors(sess, taskPeople, ans);
    chromeActions = (
      <>
        {prev ? (
          <Link className="btn btn-sm" to={drillHref(home, { task: tt.id, ans: prev })}>
            上一位
          </Link>
        ) : null}
        {next ? (
          <Link className="btn btn-sm" to={drillHref(home, { task: tt.id, ans: next })}>
            下一位
          </Link>
        ) : null}
      </>
    );
  } else if (draft) {
    chromeActions = (
      <button type="button" className="btn btn-primary" onClick={doPublish}>
        发布
      </button>
    );
  } else if (job.status === "进行中") {
    chromeActions = (
      <button type="button" className="btn" onClick={() => setEndOpen(true)}>
        结束任务
      </button>
    );
  }

  let body = null;
  if (ans && focusTask && paper) {
    body = (
      <PlanAnswerView data={data} planId={job.id} tt={tt} home={home} sess={sess} name={ans} people={taskPeople} />
    );
  } else if (focusTask) {
    body = (
      <TaskCheckView
        data={data}
        inst={inst}
        tt={tt}
        tab={tab}
        home={home}
        draft={draft}
        rows={taskPeople}
        rule={rule}
        sess={sess}
      />
    );
  } else {
    const objTitle = taskObjectTitle(data, tt.type, tt.objectId);
    body = (
      <div className="plan-inst-page">
        {error ? <p className="modal-err">{error}</p> : null}
        <div className="plan-id">
          <div className="plan-facts">
            <div className="plan-fact">
              <span className="k">对象</span>
              <div className="v">{objTitle}</div>
            </div>
            <div className="plan-fact">
              <span className="k">类型</span>
              <div className="v">{job.kind}</div>
            </div>
            <div className="plan-fact">
              <span className="k">负责人</span>
              <div className="v">{job.owner || "—"}</div>
            </div>
            <div className="plan-fact">
              <span className="k">学员</span>
              <div className="v">
                <span className="num">{(job.peopleNames || []).length}</span> 人
              </div>
            </div>
            <div className="plan-fact">
              <span className="k">截止</span>
              <div className="v">
                <span className="num">{job.end || "—"}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="muted">发布后可在列表点「完成情况」查看学员进度。</p>
      </div>
    );
  }

  return (
    <AppChrome
      opts={{
        crumb: ["试卷管理", "任务派发", job.title, drill ? chromeTitle : undefined].filter(Boolean) as string[],
        hideHead: ansView,
        back: chromeBack,
        title: chromeTitle,
        badge: chromeBadge,
        actions: chromeActions,
      }}
    >
      {body}
      {endOpen ? (
        <Modal
          title="结束任务"
          extraClass="modal-form"
          onClose={() => setEndOpen(false)}
          onConfirm={() => {
            commit((d) => {
              const row = dispatchJobById(d, job.id);
              if (row) row.status = "已结束";
              pushAudit(d, "试卷管理", "结束任务", job.title);
            });
          }}
        >
          <p>结束后不再调整派发范围，学习与考试成绩保留。确定结束「{job.title}」？</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}