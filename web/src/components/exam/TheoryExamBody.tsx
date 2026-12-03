import { TheoryQuestionBlock, type TheoryQuestionMode } from "@/components/exam/TheoryQuestionBlock";
import { theoryAnswerValue, theorySectionHeading, type TheoryExamSection } from "@/lib/theory-exam";
import type { Question } from "@/types/training";

type Props = {
  sections: TheoryExamSection[];
  mode: TheoryQuestionMode;
  answers?: Record<string, unknown>;
  disabled?: boolean;
  onAnswer?: (qid: string, value: number | number[] | string) => void;
};

export function TheoryExamBody({ sections, mode, answers = {}, disabled, onAnswer }: Props) {
  return (
    <div className="theory-exam-body">
      {sections.map((sec, si) => (
        <section key={sec.id} className="theory-exam-section" id={`theory-sec-${sec.id}`}>
          <h2 className="theory-exam-section-title">{theorySectionHeading(sec, si)}</h2>
          {sec.items.length ? (
            sec.items.map(({ q, globalIndex }) => (
              <TheoryQuestionBlock
                key={q.id}
                q={q}
                index={globalIndex}
                mode={mode}
                disabled={disabled}
                value={theoryAnswerValue(q, answers[q.id])}
                onChange={(next) => onAnswer?.(q.id, next)}
              />
            ))
          ) : (
            <p className="muted theory-exam-section-empty">本部分暂无题目</p>
          )}
        </section>
      ))}
    </div>
  );
}

export function theoryExamQuestionCount(sections: TheoryExamSection[]) {
  return sections.reduce((n, s) => n + s.items.length, 0);
}

export function theoryFlatQuestions(sections: TheoryExamSection[]): Question[] {
  return sections.flatMap((s) => s.items.map((i) => i.q));
}