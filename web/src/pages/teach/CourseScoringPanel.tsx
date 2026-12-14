import {
  DEFAULT_COURSE_SCORING,
  commitCourseScoring,
  defaultInitialScoreArchive,
  defaultPracticePassArchive,
  effectivePracticePassLine,
  normalizeCourseScoring,
  ruleArchiveLabel,
} from "@/lib/sim-scoring";
import type { CoursePack, CourseScoring } from "@/types/training";

type CourseScoringPanelProps = {
  pack: CoursePack;
  editing: boolean;
  draft: CourseScoring | null;
  onDraftChange: (next: CourseScoring) => void;
};

export function courseScoringDraftFromPack(pack: CoursePack): CourseScoring {
  const base = normalizeCourseScoring(pack);
  return {
    ...base,
    rules: base.rules.map((r) => ({ ...r })),
  };
}

export function CourseScoringPanel({ pack, editing, draft, onDraftChange }: CourseScoringPanelProps) {
  const scoring = editing && draft ? draft : normalizeCourseScoring(pack);
  const configuredPass = scoring.practicePassLine ?? 0;
  const practiceLine = effectivePracticePassLine(scoring);

  function patch(partial: Partial<CourseScoring>) {
    if (!editing || !draft) return;
    onDraftChange({ ...draft, ...partial });
  }

  function patchRule(index: number, partial: Partial<CourseScoring["rules"][number]>) {
    if (!editing || !draft) return;
    onDraftChange({
      ...draft,
      rules: draft.rules.map((row, i) => (i === index ? { ...row, ...partial } : row)),
    });
  }

  const initialArchive = scoring.initialScoreArchive?.trim() || defaultInitialScoreArchive();
  const practiceArchive = scoring.practicePassArchive?.trim() || defaultPracticePassArchive(scoring);

  return (
    <>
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
              <td className="num">
                {editing && draft ? (
                  <input
                    className="field num"
                    type="number"
                    min={1}
                    max={100}
                    value={draft.initialScore}
                    onChange={(e) => patch({ initialScore: Number(e.target.value) || 100 })}
                  />
                ) : (
                  scoring.initialScore
                )}
              </td>
              <td className="muted">
                {editing && draft ? (
                  <input
                    className="field"
                    value={draft.initialScoreArchive ?? initialArchive}
                    onChange={(e) => patch({ initialScoreArchive: e.target.value })}
                  />
                ) : (
                  initialArchive
                )}
              </td>
            </tr>
            <tr>
              <td colSpan={2}>练习及格线</td>
              <td className="num">
                {editing && draft ? (
                  <input
                    className="field num"
                    type="number"
                    min={0}
                    max={100}
                    value={draft.practicePassLine ?? 0}
                    onChange={(e) => patch({ practicePassLine: Math.max(0, Number(e.target.value) || 0) })}
                    placeholder="0"
                  />
                ) : configuredPass > 0 ? (
                  configuredPass
                ) : (
                  "—"
                )}
              </td>
              <td className="muted">
                {editing && draft ? (
                  <input
                    className="field"
                    value={draft.practicePassArchive ?? practiceArchive}
                    onChange={(e) => patch({ practicePassArchive: e.target.value })}
                  />
                ) : (
                  practiceArchive
                )}
              </td>
            </tr>
            {scoring.rules.map((row, i) => (
              <tr key={`${row.opKind}-${row.faultKind}-${i}`}>
                <td>{row.opKind}</td>
                <td>{row.faultKind}</td>
                <td className="num">
                  {editing && draft ? (
                    <input
                      className="field num"
                      type="number"
                      min={0}
                      max={100}
                      value={draft.rules[i]?.points ?? row.points}
                      onChange={(e) => patchRule(i, { points: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  ) : (
                    <>−{row.points}</>
                  )}
                </td>
                <td className={editing ? undefined : "mono muted"}>
                  {editing && draft ? (
                    <input
                      className="field"
                      value={draft.rules[i]?.archiveLabel ?? ruleArchiveLabel(row)}
                      onChange={(e) => patchRule(i, { archiveLabel: e.target.value })}
                    />
                  ) : (
                    ruleArchiveLabel(row)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function saveCourseScoringDraft(draft: CourseScoring): CourseScoring {
  const trimmedRules = draft.rules.map((r) => ({
    ...r,
    archiveLabel: r.archiveLabel?.trim() || undefined,
  }));
  return commitCourseScoring({
    initialScore: draft.initialScore,
    practicePassLine: draft.practicePassLine ?? 0,
    rules: trimmedRules.length ? trimmedRules : DEFAULT_COURSE_SCORING.rules.map((r) => ({ ...r })),
    initialScoreArchive: draft.initialScoreArchive?.trim() || undefined,
    practicePassArchive: draft.practicePassArchive?.trim() || undefined,
  });
}