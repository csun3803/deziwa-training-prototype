import { optionLetter } from "@/lib/paper-editor";
import type { TeachQuizQuestion } from "@/types/training";

export type QuizReviewRow = {
  item: TeachQuizQuestion;
  ok: boolean;
  ans?: number | number[];
};

function answerKeys(item: TeachQuizQuestion) {
  if (item.type === "多选" && Array.isArray(item.a)) return item.a;
  return typeof item.a === "number" ? [item.a] : [];
}

function pickedKeys(ans: number | number[] | undefined) {
  if (Array.isArray(ans)) return ans;
  if (typeof ans === "number") return [ans];
  return [];
}

export function QuizReviewBlock({ rows, className }: { rows: QuizReviewRow[]; className?: string }) {
  return (
    <div className={className || "quiz-review"}>
      {rows.map((row, i) => {
        const correct = answerKeys(row.item);
        const picked = pickedKeys(row.ans);
        const options = row.item.options || [];
        return (
          <div key={row.item.id || i} className={`quiz-review-item${row.ok ? " is-ok" : " is-wrong"}`}>
            <p className="quiz-review-q">
              <span className={`tag ${row.ok ? "tag-ok" : "tag-danger"}`}>{row.ok ? "正确" : "错误"}</span>
              {i + 1}. {row.item.q}
            </p>
            <ul className="quiz-review-opts">
              {options.map((o, j) => {
                const isKey = correct.indexOf(j) >= 0;
                const isPick = picked.indexOf(j) >= 0;
                const cls = [isKey ? "is-key" : "", !row.ok && isPick && !isKey ? "is-wrong-pick" : ""].filter(Boolean).join(" ");
                return (
                  <li key={j} className={cls}>
                    <span className="num">{optionLetter(j)}.</span> {o}
                    {isKey ? <span className="quiz-review-mark">正解</span> : null}
                  </li>
                );
              })}
            </ul>
            {row.item.explain?.trim() ? (
              <p className="quiz-review-explain">
                <span className="quiz-review-explain-lab">解析</span>
                {row.item.explain.trim()}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}