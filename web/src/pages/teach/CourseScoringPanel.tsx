import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import {
  DEFAULT_COURSE_SCORING,
  SCORING_FAULT_KINDS,
  SCORING_OP_KINDS,
  commitCourseScoring,
  effectivePracticePassLine,
  faultKindsForOpKind,
  normalizeCourseScoring,
  sanitizeCourseScoringRules,
  scoringArchiveLabel,
} from "@/lib/sim-scoring";
import type { CoursePack, CourseScoring, CourseScoringEntry } from "@/types/training";

function rowArchiveLabel(row: CourseScoringEntry) {
  return scoringArchiveLabel(row.faultKind, Math.max(0, row.points));
}

export function CourseScoringSummary({ pack }: { pack: CoursePack }) {
  const scoring = normalizeCourseScoring(pack);
  const configuredPass = scoring.practicePassLine ?? 0;
  const practiceLine = effectivePracticePassLine(scoring);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>操作类型</th>
            <th>扣分类型</th>
            <th className="num">分值</th>
            <th className="muted">档案摘要</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={2}>过程分起始</td>
            <td className="num">{scoring.initialScore}</td>
            <td className="muted">练习 / 考核开局</td>
          </tr>
          <tr>
            <td colSpan={2}>练习及格线</td>
            <td className="num">{configuredPass > 0 ? configuredPass : "—"}</td>
            <td className="muted">{practiceLine ? "练完且过程分达标方记课程完成" : "未启用（0）"}</td>
          </tr>
          {scoring.rules.map((row, i) => (
            <tr key={`${row.opKind}-${row.faultKind}-${i}`}>
              <td>{row.opKind}</td>
              <td>{row.faultKind}</td>
              <td className="num">−{row.points}</td>
              <td className="mono muted">{rowArchiveLabel(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function emptyRule(): CourseScoringEntry {
  return { opKind: SCORING_OP_KINDS[0], faultKind: faultKindsForOpKind(SCORING_OP_KINDS[0])[0] || SCORING_FAULT_KINDS[0], points: 0 };
}

export function CourseScoringEditModal({
  initial,
  onClose,
  onConfirm,
}: {
  initial: CourseScoring;
  onClose: () => void;
  onConfirm: (scoring: CourseScoring) => void;
}) {
  const [draft, setDraft] = useState<CourseScoring>(() => ({
    initialScore: initial.initialScore,
    rules: initial.rules.map((r) => ({ ...r })),
    practicePassLine: initial.practicePassLine ?? 0,
  }));

  function updateRule(index: number, patch: Partial<CourseScoringEntry>) {
    setDraft((d) => ({
      ...d,
      rules: d.rules.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    }));
  }

  function removeRule(index: number) {
    setDraft((d) => ({ ...d, rules: d.rules.filter((_, i) => i !== index) }));
  }

  function confirmSave() {
    const rules = sanitizeCourseScoringRules(draft.rules);
    onConfirm(
      commitCourseScoring({
        initialScore: draft.initialScore,
        practicePassLine: draft.practicePassLine ?? 0,
        rules: rules.length ? rules : DEFAULT_COURSE_SCORING.rules.map((r) => ({ ...r })),
      }),
    );
    return true;
  }

  return (
    <Modal title="评分规则" onClose={onClose} onConfirm={confirmSave} wide>
      <p className="muted" style={{ marginBottom: 8 }}>
        场景点选 / 场景多选题：点错正选或干扰项 →「对象错误」。拿起工具：拿错/干扰 →「工具错误」。持工具点选仅「对象错误」。全课「顺序拦截」表示步骤顺序或前置未满足。练习及格线 0 表示不启用。
      </p>
      <div className="form-grid">
        <label className="field-lab">
          过程分起始
          <input
            className="field num"
            type="number"
            min={1}
            max={100}
            value={draft.initialScore}
            onChange={(e) => setDraft((d) => ({ ...d, initialScore: Number(e.target.value) || 100 }))}
          />
        </label>
        <label className="field-lab">
          练习及格线
          <input
            className="field num"
            type="number"
            min={0}
            max={100}
            value={draft.practicePassLine ?? 0}
            onChange={(e) => setDraft((d) => ({ ...d, practicePassLine: Math.max(0, Number(e.target.value) || 0) }))}
            placeholder="0 为不启用"
          />
        </label>
      </div>
      <div className="table-wrap" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>操作类型</th>
              <th>扣分类型</th>
              <th>分值</th>
              <th aria-label="操作" />
            </tr>
          </thead>
          <tbody>
            {draft.rules.map((row, i) => {
              const faults = faultKindsForOpKind(row.opKind || SCORING_OP_KINDS[0]);
              return (
                <tr key={i}>
                  <td>
                    <select
                      className="field"
                      value={row.opKind}
                      onChange={(e) => {
                        const opKind = e.target.value;
                        const allowed = faultKindsForOpKind(opKind);
                        updateRule(i, {
                          opKind,
                          faultKind: allowed.includes(row.faultKind) ? row.faultKind : allowed[0] || row.faultKind,
                        });
                      }}
                    >
                      {SCORING_OP_KINDS.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select className="field" value={row.faultKind} onChange={(e) => updateRule(i, { faultKind: e.target.value })}>
                      {faults.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className="field num"
                      type="number"
                      min={0}
                      max={100}
                      value={row.points}
                      onChange={(e) => updateRule(i, { points: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeRule(i)}>
                      删除
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 8 }}>
        <button type="button" className="btn btn-ghost" onClick={() => setDraft((d) => ({ ...d, rules: d.rules.concat(emptyRule()) }))}>
          新增规则
        </button>
      </div>
    </Modal>
  );
}