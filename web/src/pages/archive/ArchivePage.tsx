import { AppChrome } from "@/components/chrome/AppChrome";
import { useTrainingData, useUser } from "@/hooks/useTrainingData";
import { competencyPlanByPost, courseProgress, examTaskScore, learnerCourses, planPassLabel, planPassLine } from "@/lib/domain";

export function ArchivePage() {
  const { data } = useTrainingData();
  const user = useUser();
  if (!data || !user) return null;
  const items = data.session.archive;
  const sopExamScore = examTaskScore(data, "ex-sop-11");
  const theoryScore = examTaskScore(data, "ex-theory-11");
  const plan = competencyPlanByPost(data, user.post);
  const thLine = planPassLine(plan, "理论");
  const sopLine = planPassLine(plan, "实训");
  const pass = theoryScore != null && theoryScore >= thLine && sopExamScore != null && sopExamScore >= sopLine;
  const courses = learnerCourses(data);

  return (
    <AppChrome opts={{ crumb: ["档案", "培训档案"] }}>
      <div className="kpi-row">
        <div className="kpi">
          <span>人员</span>
          <strong>{user.name}</strong>
        </div>
        <div className="kpi">
          <span>岗位认证</span>
          <strong>{pass ? "待复核" : "待达标"}</strong>
        </div>
        <div className="kpi">
          <span>SOP 实训考</span>
          <strong className="num">{sopExamScore == null ? "—" : sopExamScore}</strong>
        </div>
        <div className="kpi">
          <span>理论考</span>
          <strong className="num">{theoryScore == null ? "—" : theoryScore}</strong>
        </div>
      </div>
      <div className="split-2">
        <div className="panel">
          <h3>履历时间线</h3>
          <div className="panel-body">
            <ol className="timeline">
              {items.length ? (
                items.map((a, i) => (
                  <li key={i}>
                    <time className="num">{a.stamp}</time>
                    <p>{a.text}</p>
                  </li>
                ))
              ) : (
                <li>
                  <time>尚无记录</time>
                  <p>完成课程、实训或考试后，记录会出现在这里。</p>
                </li>
              )}
            </ol>
          </div>
        </div>
        <div className="panel">
          <h3>达标条件</h3>
          <div className="panel-body">
            <p>
              必修课程完成 {courses.filter((c) => courseProgress(data, c.id) === 100).length}/{courses.length || 0}
            </p>
            <p>{planPassLabel(plan)}</p>
            <p>
              理论考（考试中心）及格 {thLine}，当前 {theoryScore == null ? "未考" : theoryScore}
            </p>
            <p>
              SOP 实训考（考试中心）及格 {sopLine}，当前 {sopExamScore == null ? "未考" : sopExamScore + " 分"}
            </p>
            <p>SOP 训练 {data.session.sim.done.liner ? data.session.sim.score + " 分" : "未完成"}，与考试分列</p>
            <p className="page-lead">平台按已发布规则计算，不替代法定持证。</p>
          </div>
        </div>
      </div>
    </AppChrome>
  );
}
