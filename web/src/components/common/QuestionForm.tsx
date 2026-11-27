import { optionLetter } from "@/lib/paper-editor";
import { applyQuestionType, optionLabel, THEORY_QUESTION_TYPES, type QuestionDraft } from "@/lib/question-bank";

export function QuestionForm({
  value,
  onChange,
  types = THEORY_QUESTION_TYPES,
}: {
  value: QuestionDraft;
  onChange: (next: QuestionDraft) => void;
  types?: readonly string[];
}) {
  const typeOpts = types.includes(value.type) ? types : [value.type, ...types];
  const subjective = value.type === "简答";
  const judge = value.type === "判断";
  const multi = value.type === "多选";

  function setOptions(options: string[], a: QuestionDraft["a"]) {
    onChange({ ...value, options, a });
  }

  return (
    <>
      <label className="field-lab">
        题干
        <input className="field" value={value.q} onChange={(e) => onChange({ ...value, q: e.target.value })} placeholder="题干" />
      </label>
      <label className="field-lab">
        题型
        <select
          className="field"
          value={value.type}
          onChange={(e) => onChange(applyQuestionType(value, e.target.value))}
        >
          {typeOpts.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {subjective ? (
        <>
          <label className="field-lab">
            参考答案
            <textarea
              className="field paper-area"
              value={value.refAnswer}
              onChange={(e) => onChange({ ...value, refAnswer: e.target.value })}
            />
          </label>
          <label className="field-lab">
            评分标准
            <textarea
              className="field paper-area"
              value={value.rubric}
              onChange={(e) => onChange({ ...value, rubric: e.target.value })}
            />
          </label>
        </>
      ) : (
        <>
          <div className="pane-label-row" style={{ marginTop: 4 }}>
            <p className="pane-label">选项</p>
            {judge ? null : (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setOptions([...value.options, ""], value.a)}
              >
                添加选项
              </button>
            )}
          </div>
          <div className="question-opt-list">
            {value.options.map((text, i) => (
              <label className="field-lab question-opt-row" key={i}>
                选项 {optionLetter(i)}
                <span className="question-opt-row__ctrl">
                  <input
                    className="field"
                    value={text}
                    onChange={(e) => {
                      const options = value.options.slice();
                      options[i] = e.target.value;
                      onChange({ ...value, options });
                    }}
                  />
                  {judge || value.options.length <= 2 ? null : (
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => {
                        const options = value.options.slice();
                        options.splice(i, 1);
                        const a = Array.isArray(value.a)
                          ? value.a.filter((n) => n !== i).map((n) => (n > i ? n - 1 : n))
                          : Number(value.a) === i
                            ? 0
                            : Number(value.a) > i
                              ? Number(value.a) - 1
                              : Number(value.a);
                        setOptions(options, a);
                      }}
                    >
                      删除
                    </button>
                  )}
                </span>
              </label>
            ))}
          </div>
          {multi ? (
            <>
              <p className="pane-label">正确答案（可多选）</p>
              <div className="people-checks">
                {value.options.map((text, i) => {
                  const on = Array.isArray(value.a) && value.a.indexOf(i) >= 0;
                  const filled = Boolean(text.trim());
                  return (
                    <label key={i}>
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={!filled}
                        onChange={() => {
                          const cur = Array.isArray(value.a) ? value.a.slice() : [];
                          const at = cur.indexOf(i);
                          if (at >= 0) cur.splice(at, 1);
                          else cur.push(i);
                          onChange({ ...value, a: cur.sort((x, y) => x - y) });
                        }}
                      />{" "}
                      {optionLabel(i, text)}
                    </label>
                  );
                })}
              </div>
            </>
          ) : (
            <label className="field-lab">
              正确答案
              <select
                className="field"
                value={typeof value.a === "number" ? value.a : 0}
                onChange={(e) => onChange({ ...value, a: Number(e.target.value) })}
              >
                {value.options.map((text, i) => (
                  <option key={i} value={i} disabled={!text.trim()}>
                    {optionLabel(i, text)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
    </>
  );
}
