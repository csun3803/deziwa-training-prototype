import { type ReactNode } from "react";
import type { TheoryExamSection, TheoryNavMark } from "@/lib/theory-exam";
import type { Question } from "@/types/training";

type Props = {
  title: string;
  meta?: ReactNode;
  toolbar?: ReactNode;
  aside?: ReactNode;
  timer?: ReactNode;
  sections: TheoryExamSection[];
  children: ReactNode;
};

export function TheoryExamNav({
  sections,
  onJump,
  markFor,
}: {
  sections: TheoryExamSection[];
  onJump?: (id: string) => void;
  markFor?: (q: Question) => TheoryNavMark | null;
}) {
  return (
    <nav className="theory-exam-nav" aria-label="答题导航">
      {sections.map((sec) => (
        <div key={sec.id} className="theory-exam-nav-sec">
          <div className="theory-exam-nav-sec-title">{sec.title}</div>
          <div className="theory-exam-nav-nums">
            {sec.items.map(({ q, globalIndex }) => {
              const mark = markFor?.(q);
              const cls = ["theory-exam-nav-btn", "num", mark ? `is-${mark}` : ""].filter(Boolean).join(" ");
              return (
                <button
                  key={q.id}
                  type="button"
                  className={cls}
                  title={
                    mark === "answered"
                      ? "已作答"
                      : mark === "ok"
                        ? "正确"
                        : mark === "wrong"
                          ? "错误"
                          : mark === "pending"
                            ? "待批阅"
                            : "未作答"
                  }
                  onClick={() => {
                    if (onJump) onJump(q.id);
                    else document.getElementById(`theory-q-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  {globalIndex + 1}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function TheoryExamShell({ title, meta, toolbar, aside, timer, sections, children }: Props) {
  return (
    <div className="theory-exam">
      <header className="theory-exam-head">
        <div className="theory-exam-head-main">
          <h2 className="theory-exam-title">{title}</h2>
          {meta ? <div className="theory-exam-meta muted">{meta}</div> : null}
        </div>
        <div className="theory-exam-head-actions">
          {toolbar}
          {timer}
        </div>
      </header>
      <div className="theory-exam-grid">
        <aside className="theory-exam-aside">
          {aside ?? <TheoryExamNav sections={sections} />}
        </aside>
        <main className="theory-exam-main panel">
          <div className="panel-body">{children}</div>
        </main>
      </div>
    </div>
  );
}