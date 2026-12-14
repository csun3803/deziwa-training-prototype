import { useParams, useSearch } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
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
  effectiveDispatchJobStatus,
  endDispatchJob,
  syncDispatchJobStatus,
  buildDispatchExamRule,
} from "@/lib/dispatch-jobs";
import { paperById, pushAudit, taskObjectTitle } from "@/lib/domain";
import { EXAM_PERM, hasExamPerm } from "@/lib/exam-perms";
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

  useEffect(() => {
    if (!data || !id) return;
    const row = dispatchJobById(data, id);
    if (!row || row.status === "已结束") return;
    if (effectiveDispatchJobStatus(row) === row.status) return;
    commit((d) => {
      const live = dispatchJobById(d, id);
      if (live) syncDispatchJobStatus(live);
    });
  }, [data, id, commit]);

  if (!data) return null;
  const job = dispatchJobById(data, id);
  if (!job) return <AppChrome opts={{ crumb: ["试卷管理", "任务派发"], back: "/teach/dispatch" }}>未找到任务。</AppChrome>;

  const inst = dispatchJobToInst(job);
  const tt = dispatchJobToTplTask(job);
  const home = `/teach/dispatch/${job.id}`;
  const ttId = dispatchTplTaskId(job.id);
  const taskId = search.task || "";
  const ans = search.ans || "";
  const published = true;
  const focusTask = (ans || taskId === ttId || published) ? tt : undefined;
  const taskPeople = data.personTasks.filter((row) => row.planId === job.id && row.tplTaskId === tt.id);
  const paper = job.kind === "考试";
  const tabIds = focusTask ? (paper ? TASK_TABS_PAPER : TASK_TABS_COURSE).map((t) => t.id) : ["tasks"];
  const tab = pickTab(tabIds, search.tab, focusTask ? "roster" : "tasks");
  const paperRow = paper ? paperById(data, job.objectId) : undefined;
  const rule =
    job.kind === "考试" && paperRow
      ? job.examRule?.paperId === job.objectId
        ? job.examRule
        : job.examRule || buildDispatchExamRule(job, paperRow, data)
      : job.examRule;
  const sess = paper ? dispatchPaperSession(data, job) : undefined;

  const drill = !!(focusTask || ans);
  const ansView = !!(ans && focusTask && paper);
  const objTitle = taskObjectTitle(data, tt.type, tt.objectId);
  const chromeTitle = ans || job.title;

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
  } else if (job.status === "进行中" && hasExamPerm(data, EXAM_PERM.dispatchPublish)) {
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
        draft={false}
        rows={taskPeople}
        rule={rule}
        sess={sess}
        dispatchSummary={{
          kind: job.kind,
          objectTitle: objTitle,
          owner: job.owner,
          start: job.start,
          end: job.end,
        }}
      />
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
            let err = "";
            commit((d) => {
              err = endDispatchJob(d, job.id);
              if (!err) pushAudit(d, "试卷管理", "结束任务", job.title);
            });
            if (err) return false;
            setEndOpen(false);
            return true;
          }}
        >
          <p>结束后未交卷考试记逾期，已出成绩保留。确定结束「{job.title}」？</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}