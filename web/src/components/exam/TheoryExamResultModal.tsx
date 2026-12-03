import { Modal } from "@/components/common/Modal";
import type { TheoryGradeBreakdown } from "@/lib/theory-exam";

type Props = {
  open: boolean;
  title: string;
  passLine: number;
  breakdown: TheoryGradeBreakdown;
  onClose: () => void;
};

export function TheoryExamResultModal({ open, title, passLine, breakdown, onClose }: Props) {
  if (!open) return null;

  const {
    hasSubjective,
    objectivePct,
    objEarned,
    objTotal,
    subjN,
    storedScore,
    objRight,
    objWrong,
    unanswered,
  } = breakdown;
  const passed = hasSubjective ? objectivePct >= passLine : storedScore >= passLine;
  const headline = hasSubjective ? objectivePct : storedScore;
  const modalTone = hasSubjective && !passed ? "is-partial" : passed ? "is-pass" : "is-fail";

  return (
    <Modal
      title="考试结果"
      okLabel="查看解析"
      cancel={false}
      wide
      onClose={onClose}
      extraClass={`modal-theory-result ${modalTone}${hasSubjective ? " has-subjective" : ""}`}
    >
      <p className="modal-theory-result-sub muted">{title}</p>

      <div className="modal-theory-result-hero">
        <p className="modal-theory-result-hero-lab">{hasSubjective ? "客观题得分" : "总成绩"}</p>
        <p className={`modal-theory-result-score num${passed ? " is-pass" : " is-fail"}`}>
          {headline}
          <span className="modal-theory-result-score-unit">分</span>
        </p>
        <p className="modal-theory-result-hero-meta muted">
          {hasSubjective ? (
            <>
              得分 <span className="num">{objEarned}</span> / <span className="num">{objTotal}</span> · 及格线{" "}
              <span className="num">{passLine}</span>
            </>
          ) : (
            <>
              及格线 <span className="num">{passLine}</span>
            </>
          )}
        </p>
        <span
          className={`tag modal-theory-result-verdict${passed ? " tag-ok" : hasSubjective ? " tag-info" : " tag-danger"}`}
        >
          {hasSubjective
            ? passed
              ? "客观题已达及格线"
              : "客观题未达及格线"
            : passed
              ? "及格"
              : "不及格"}
        </span>
      </div>

      {hasSubjective ? (
        <div className="modal-theory-result-note">
          <div className="modal-theory-result-note-head">
            <span className="modal-theory-result-note-lab">简答</span>
            <span className="tag">待批阅</span>
            <span className="num muted">{subjN} 题</span>
          </div>
          <p className="muted modal-theory-result-note-text">
            综合成绩待教师批阅后公布。档案暂记客观折算 <strong className="num">{storedScore}</strong> 分。
          </p>
        </div>
      ) : null}

      <div className="kpi-row kpi-row-3 modal-theory-result-stats">
        <div className="kpi">
          <span>答对</span>
          <strong className="num ok">{objRight}</strong>
        </div>
        <div className="kpi">
          <span>答错</span>
          <strong className="num danger">{objWrong}</strong>
        </div>
        <div className="kpi">
          <span>{hasSubjective ? "简答待批" : "未作答"}</span>
          <strong className={`num${hasSubjective ? " warn" : ""}`}>{hasSubjective ? subjN : unanswered}</strong>
        </div>
      </div>
    </Modal>
  );
}