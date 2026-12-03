import { JUDGE_OPTIONS } from "@/lib/question-bank";
import { isObjectiveQ, isSubjectiveQ, optionLetter, paperAnswerLabel, stemHtmlOf } from "@/lib/paper-editor";
import type { Question } from "@/types/training";

export type TheoryQuestionMode = "attempt" | "preview" | "preview-key" | "review";

type Props = {
  q: Question;
  index: number;
  mode: TheoryQuestionMode;
  value?: number | number[] | string;
  disabled?: boolean;
  onChange?: (next: number | number[] | string) => void;
};

function questionOptions(q: Question) {
  if (q.type === "判断") return [...JUDGE_OPTIONS];
  return q.options || [];
}

export function TheoryQuestionBlock({ q, index, mode, value, disabled, onChange }: Props) {
  const showKey = mode === "preview-key" || mode === "review";
  const attempt = mode === "attempt";
  const readOnly = mode === "preview" || disabled;

  const opts = questionOptions(q);

  return (
    <article className="theory-exam-q" id={`theory-q-${q.id}`}>
      <h3 className="theory-exam-q-title">
        <span className="num">{index + 1}.</span>{" "}
        <span dangerouslySetInnerHTML={{ __html: stemHtmlOf(q) }} />
        <span className="muted num theory-exam-q-score">{Number(q.score) || 0} 分</span>
      </h3>

      {isSubjectiveQ(q) ? (
        <div className="theory-exam-short">
          <textarea
            className="field paper-area"
            readOnly={!attempt}
            disabled={readOnly && !attempt}
            placeholder="作答区"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange?.(e.target.value)}
          />
          {q.allowAttach && attempt ? <p className="muted">可上传附件（原型未实现）</p> : null}
          {showKey && q.refAnswer ? (
            <p className="theory-exam-answer-card">
              <span className="theory-exam-answer-lab">参考答案</span>
              {q.refAnswer}
            </p>
          ) : null}
          {showKey && q.rubric ? (
            <p className="muted theory-exam-rubric">评分标准：{q.rubric}</p>
          ) : null}
        </div>
      ) : (
        <>
          <ul className="theory-exam-opts">
            {opts.map((o, j) => {
              const multi = q.type === "多选";
              const picked = multi
                ? Array.isArray(value)
                  ? value.indexOf(j) >= 0
                  : false
                : Number(value) === j;
              const keys = q.type === "多选" ? (Array.isArray(q.a) ? q.a : []) : [Number(q.a)];
              const isKey = showKey && keys.indexOf(j) >= 0;
              const cls = [
                "theory-exam-opt",
                picked ? "is-picked" : "",
                isKey ? "is-key" : "",
              ]
                .filter(Boolean)
                .join(" ");

              if (attempt) {
                return (
                  <li key={j} className={cls}>
                    <label>
                      <input
                        type={multi ? "checkbox" : "radio"}
                        name={multi ? `tq-${q.id}-${j}` : `tq-${q.id}`}
                        checked={picked}
                        onChange={() => {
                          if (!onChange) return;
                          if (multi) {
                            const cur = Array.isArray(value) ? [...value] : [];
                            const at = cur.indexOf(j);
                            if (at >= 0) cur.splice(at, 1);
                            else cur.push(j);
                            cur.sort((a, b) => a - b);
                            onChange(cur);
                          } else onChange(j);
                        }}
                      />
                      <span className="num">{optionLetter(j)}.</span> {o}
                    </label>
                  </li>
                );
              }

              return (
                <li key={j} className={cls}>
                  <span className="num">{optionLetter(j)}.</span> {o}
                  {isKey ? <span className="theory-exam-opt-mark">正解</span> : null}
                </li>
              );
            })}
          </ul>
          {showKey ? (
            <div className="theory-exam-answer-card">
              {paperAnswerLabel(q) ? (
                <p>
                  <span className="theory-exam-answer-lab">正确答案</span>
                  {paperAnswerLabel(q)}
                </p>
              ) : null}
              {q.explain?.trim() ? (
                <p className="theory-exam-explain">
                  <span className="theory-exam-answer-lab">解析</span>
                  {q.explain.trim()}
                </p>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </article>
  );
}

export function theoryQuestionAnswerable(q: Question) {
  return isObjectiveQ(q) || isSubjectiveQ(q);
}