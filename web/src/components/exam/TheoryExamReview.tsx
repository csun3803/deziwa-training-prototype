import { optionLetter } from "@/lib/paper-editor";
import { isSubjectiveQ } from "@/lib/paper-editor";
import type { Question } from "@/types/training";

export type TheoryReviewRow = {
  q: Question;
  globalIndex: number;
  ok: boolean | null;
  ans?: number | number[] | string;
};

function answerKeys(q: Question) {
  if (q.type === "多选" && Array.isArray(q.a)) return q.a;
  return typeof q.a === "number" ? [q.a] : [];
}

function pickedKeys(ans: number | number[] | string | undefined) {
  if (Array.isArray(ans)) return ans;
  if (typeof ans === "number") return [ans];
  return [];
}

export function TheoryExamReview({ rows, className }: { rows: TheoryReviewRow[]; className?: string }) {
  return (
    <div className={className || "quiz-review theory-exam-review"}>
      <h3 className="theory-exam-review-head">考后解析回顾</h3>
      {rows.map((row) => {
        const q = row.q;
        const subj = isSubjectiveQ(q);
        const options = q.type === "判断" ? ["是", "否"] : q.options || [];

        if (subj) {
          return (
            <div key={q.id} className="quiz-review-item theory-exam-review-subj">
              <p className="quiz-review-q">
                <span className="tag">待批阅</span>
                <span className="num">{row.globalIndex + 1}.</span> {q.q}
              </p>
              {row.ans ? (
                <p className="theory-exam-review-your">
                  <span className="theory-exam-answer-lab">你的作答</span>
                  {String(row.ans)}
                </p>
              ) : (
                <p className="muted">未作答</p>
              )}
              {q.refAnswer ? (
                <p className="theory-exam-explain">
                  <span className="theory-exam-answer-lab">参考答案</span>
                  {q.refAnswer}
                </p>
              ) : null}
              {q.explain?.trim() ? (
                <p className="quiz-review-explain">
                  <span className="quiz-review-explain-lab">解析</span>
                  {q.explain.trim()}
                </p>
              ) : null}
            </div>
          );
        }

        const correct = answerKeys(q);
        const picked = pickedKeys(row.ans);
        const wrong = row.ok === false;

        return (
          <div key={q.id} className={`quiz-review-item${row.ok ? " is-ok" : wrong ? " is-wrong" : ""}`}>
            <p className="quiz-review-q">
              <span className={`tag ${row.ok ? "tag-ok" : "tag-danger"}`}>{row.ok ? "正确" : "错误"}</span>
              <span className="num">{row.globalIndex + 1}.</span> {q.q}
            </p>
            <ul className="quiz-review-opts">
              {options.map((o, j) => {
                const isKey = correct.indexOf(j) >= 0;
                const isPick = picked.indexOf(j) >= 0;
                const cls = [isKey ? "is-key" : "", wrong && isPick && !isKey ? "is-wrong-pick" : ""]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li key={j} className={cls}>
                    <span className="num">{optionLetter(j)}.</span> {o}
                    {isKey ? <span className="quiz-review-mark">正解</span> : null}
                  </li>
                );
              })}
            </ul>
            {q.explain?.trim() ? (
              <p className="quiz-review-explain">
                <span className="quiz-review-explain-lab">解析</span>
                {q.explain.trim()}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}