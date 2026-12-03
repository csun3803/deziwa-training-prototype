import { useNavigate, useParams } from "@tanstack/react-router";
import { AppLink as Link } from "@/components/common/AppLink";
import { useMemo, useRef, useState } from "react";
import { AppChrome } from "@/components/chrome/AppChrome";
import { FilterBar, FilterSearch, FilterSelect, emptyRow } from "@/components/common/FilterBar";
import { SysPager } from "@/components/common/SysPager";
import { useListPager } from "@/hooks/useListPager";
import { Modal } from "@/components/common/Modal";
import { QuestionForm } from "@/components/common/QuestionForm";
import { POST_OPTS } from "@/data/seed";
import { useTrainingData } from "@/hooks/useTrainingData";
import { hitAll, hitKw, uid, uniqVals } from "@/lib/clone";
import { pushAudit, theoryBanks } from "@/lib/domain";
import {
  applyCourseToBank,
  demoImportQuestions,
  draftFromQuestion,
  emptyQuestionDraft,
  papersUsingBank,
  papersUsingQuestion,
  postLabelFromPick,
  postPickFromLabel,
  questionFromDraft,
  type QuestionDraft,
} from "@/lib/question-bank";
import type { Question, QuestionBank, TeachCourse, TrainingData } from "@/types/training";

type BankModal =
  | { kind: "meta"; bankId: "new" | string }
  | { kind: "import"; bankId?: string }
  | { kind: "delete-bank"; bankId: string }
  | { kind: "question"; q: Question | "new" }
  | { kind: "delete-q"; qid: string };

function courseById(data: TrainingData, id: string) {
  return data.teachCourses.find((c) => c.id === id);
}

function BankMetaModal({
  title,
  initial,
  courses,
  postOptions,
  onClose,
  onConfirm,
}: {
  title: string;
  initial?: { title: string; courseId: string; posts: string };
  courses: TeachCourse[];
  postOptions: string[];
  onClose: () => void;
  onConfirm: (name: string, courseId: string, posts: string) => boolean | void;
}) {
  const [name, setName] = useState(initial?.title || "");
  const [courseId, setCourseId] = useState(initial?.courseId ?? "");
  const [postPick, setPostPick] = useState<Record<string, boolean>>(() =>
    postPickFromLabel(initial?.posts || "", postOptions),
  );

  function onCourseChange(id: string) {
    setCourseId(id);
    const course = courses.find((c) => c.id === id);
    if (course) setPostPick(postPickFromLabel(course.posts, postOptions));
  }

  return (
    <Modal title={title} onClose={onClose} onConfirm={() => onConfirm(name, courseId, postLabelFromPick(postPick)) ?? true}>
      <label className="field-lab">
        名称
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="题库名称" />
      </label>
      <label className="field-lab">
        关联课程
        <select className="field" value={courseId} onChange={(e) => onCourseChange(e.target.value)}>
          <option value="">不关联</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <p className="pane-label">岗位</p>
      <div className="people-checks">
        {postOptions.map((post) => (
          <label key={post}>
            <input
              type="checkbox"
              checked={Boolean(postPick[post])}
              onChange={() => setPostPick((prev) => ({ ...prev, [post]: !prev[post] }))}
            />{" "}
            {post}
          </label>
        ))}
      </div>
    </Modal>
  );
}

function ImportQuestionsModal({
  banks,
  defaultBankId,
  onClose,
  onConfirm,
}: {
  banks?: QuestionBank[];
  defaultBankId?: string;
  onClose: () => void;
  onConfirm: (bankId: string) => boolean | void;
}) {
  const [bankId, setBankId] = useState(defaultBankId || banks?.[0]?.id || "");
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <Modal
      title="导入题目"
      okLabel="导入"
      onClose={onClose}
      onConfirm={() => {
        if (!fileRef.current?.files?.length) return false;
        if (!bankId) return false;
        return onConfirm(bankId) ?? true;
      }}
    >
      {banks && !defaultBankId ? (
        <label className="field-lab">
          导入到
          <select className="field" value={bankId} onChange={(e) => setBankId(e.target.value)}>
            {banks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field-lab">
        文件
        <input className="field" type="file" accept=".xlsx,.xls,.csv" ref={fileRef} />
      </label>
    </Modal>
  );
}

function QuestionEditModal({
  initial,
  types,
  onClose,
  onConfirm,
}: {
  initial?: Question;
  types?: string[];
  onClose: () => void;
  onConfirm: (item: Omit<Question, "id">) => boolean | void;
}) {
  const [draft, setDraft] = useState<QuestionDraft>(() => (initial ? draftFromQuestion(initial) : emptyQuestionDraft()));
  const [error, setError] = useState("");
  return (
    <Modal
      title={initial ? "编辑题目" : "新增题目"}
      extraClass="modal-form modal-question"
      error={error}
      onClose={onClose}
      onConfirm={() => {
        const result = questionFromDraft(draft);
        if (!result.ok) {
          setError(result.error);
          return false;
        }
        return onConfirm(result.item) ?? true;
      }}
    >
      <QuestionForm
        value={draft}
        types={types}
        onChange={(next) => {
          setDraft(next);
          if (error) setError("");
        }}
      />
    </Modal>
  );
}

export function BankPage() {
  const navigate = useNavigate();
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-course": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [modal, setModal] = useState<BankModal | null>(null);
  const all = useMemo(() => (data ? theoryBanks(data) : []), [data]);
  const banks = useMemo(
    () => all.filter((b) => (hitAll(applied["f-course"]) || b.course === applied["f-course"]) && hitKw(applied["f-q"], [b.title, b.posts, b.course])),
    [all, applied],
  );
  const pager = useListPager(banks, JSON.stringify(applied));
  if (!data) return null;
  const editing = modal?.kind === "meta" && modal.bankId !== "new" ? all.find((b) => b.id === modal.bankId) : undefined;
  const deleting = modal?.kind === "delete-bank" ? all.find((b) => b.id === modal.bankId) : undefined;
  const deleteRefs = deleting ? papersUsingBank(data, deleting) : [];

  function saveBank(name: string, courseId: string, posts: string, bankId: "new" | string) {
    if (!name.trim()) return false;
    const course = courseId ? courseById(data!, courseId) : null;
    const postsVal = posts.trim();
    if (bankId === "new") {
      const newId = uid("bank");
      commit((d) => {
        const row: QuestionBank = { id: newId, title: name.trim(), course: "", courseId: "", posts: postsVal, kind: "理论", questions: [] };
        applyCourseToBank(row, course);
        row.posts = postsVal;
        d.banks.unshift(row);
        pushAudit(d, "试卷管理", "新建题库", row.title);
      });
      void navigate({ to: "/teach/bank/$id", params: { id: newId } });
      return true;
    }
    commit((d) => {
      const row = d.banks.find((x) => x.id === bankId);
      if (!row) return;
      row.title = name.trim();
      applyCourseToBank(row, course);
      row.posts = postsVal;
      pushAudit(d, "试卷管理", "编辑题库", row.title);
    });
    return true;
  }

  function importInto(bankId: string) {
    const target = all.find((b) => b.id === bankId);
    if (!target) return false;
    commit((d) => {
      const row = d.banks.find((x) => x.id === bankId);
      if (!row) return;
      row.questions.push(...demoImportQuestions(row));
      pushAudit(d, "试卷管理", "导入题目", row.title);
    });
    void navigate({ to: "/teach/bank/$id", params: { id: bankId } });
    return true;
  }

  return (
    <AppChrome opts={{ crumb: ["试卷管理", "题库"] }}>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-course": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
        extra={
          <>
            <button type="button" className="btn" onClick={() => setModal({ kind: "import" })}>
              导入
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setModal({ kind: "meta", bankId: "new" })}>
              新建
            </button>
          </>
        }
      >
        <FilterSelect label="关联课程" value={draft["f-course"]} options={uniqVals(all, "course")} onChange={(v) => setDraft({ ...draft, "f-course": v })} />
        <FilterSearch label="名称" value={draft["f-q"]} placeholder="题库名称 / 岗位" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>题库</th>
              <th>关联课程</th>
              <th>题量</th>
              <th>岗位</th>
              <th>引用</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {banks.length
              ? pager.slice.map((b) => (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td>{b.course || "—"}</td>
                    <td className="num">{b.questions.length}</td>
                    <td>{b.posts || "—"}</td>
                    <td className="num">{papersUsingBank(data, b).length}</td>
                    <td className="col-act">
                      <Link className="btn-link" to={"/teach/bank/" + b.id}>
                        详情
                      </Link>
                      <button type="button" className="btn-link" onClick={() => setModal({ kind: "meta", bankId: b.id })}>
                        编辑
                      </button>
                      <button type="button" className="btn-link" onClick={() => setModal({ kind: "delete-bank", bankId: b.id })}>
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              : emptyRow(6)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {modal?.kind === "meta" ? (
        <BankMetaModal
          title={modal.bankId === "new" ? "新建题库" : "编辑题库"}
          initial={editing ? { title: editing.title, courseId: editing.courseId, posts: editing.posts } : undefined}
          courses={data.teachCourses}
          postOptions={data.dicts.find((d) => d.id === "d-post")?.items || [...POST_OPTS]}
          onClose={() => setModal(null)}
          onConfirm={(name, courseId, posts) => saveBank(name, courseId, posts, modal.bankId)}
        />
      ) : null}
      {modal?.kind === "import" ? (
        <ImportQuestionsModal banks={all} onClose={() => setModal(null)} onConfirm={importInto} />
      ) : null}
      {modal?.kind === "delete-bank" && deleting ? (
        deleteRefs.length ? (
          <Modal title="删除题库" cancel={false} okLabel="关闭" onClose={() => setModal(null)}>
            <p className="muted">已被 {deleteRefs.length} 套试卷引用，不可删除。</p>
          </Modal>
        ) : (
          <Modal
            title="删除题库"
            okLabel="删除"
            onClose={() => setModal(null)}
            onConfirm={() => {
              commit((d) => {
                const i = d.banks.findIndex((x) => x.id === deleting.id);
                if (i >= 0) d.banks.splice(i, 1);
                pushAudit(d, "试卷管理", "删除题库", deleting.title);
              });
            }}
          >
            <p>删除后不可恢复。</p>
          </Modal>
        )
      ) : null}
    </AppChrome>
  );
}

export function BankDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data, commit } = useTrainingData();
  const [draft, setDraft] = useState({ "f-type": "全部", "f-q": "" });
  const [applied, setApplied] = useState(draft);
  const [modal, setModal] = useState<BankModal | null>(null);
  const b = data ? theoryBanks(data).find((x) => x.id === id) : undefined;
  const rows = useMemo(() => {
    if (!b) return [];
    return b.questions.filter(
      (q) => (hitAll(applied["f-type"]) || q.type === applied["f-type"]) && hitKw(applied["f-q"], [q.q, q.course, b.course]),
    );
  }, [b, applied]);
  const pager = useListPager(rows, `${id}|${JSON.stringify(applied)}`);
  if (!data) return null;
  if (!b) return <AppChrome opts={{ crumb: ["试卷管理", "题库"] }}>未找到题库。</AppChrome>;
  const editingQ = modal?.kind === "question" && modal.q !== "new" ? modal.q : undefined;
  const deletingQ = modal?.kind === "delete-q" ? b.questions.find((q) => q.id === modal.qid) : undefined;
  const qRefs = deletingQ ? papersUsingQuestion(data, deletingQ.id) : [];

  function patchQuestion(item: Omit<Question, "id">, existing?: Question) {
    commit((d) => {
      const bank = d.banks.find((x) => x.id === b!.id);
      if (!bank) return;
      if (!existing) {
        bank.questions.push({
          id: uid("q"),
          ...item,
          courseId: bank.courseId,
          course: bank.course,
        });
        pushAudit(d, "试卷管理", "新增题目", item.q);
      } else {
        const cur = bank.questions.find((x) => x.id === existing.id);
        if (cur) Object.assign(cur, item);
        pushAudit(d, "试卷管理", "编辑题目", item.q);
      }
    });
  }

  return (
    <AppChrome opts={{ crumb: ["试卷管理", "题库", b.title], back: "/teach/bank", title: b.title, hideHead: true }}>
      <div className="page-head">
        <div>
          <h2 className="course-focus-title">{b.title}</h2>
        </div>
        <div>
          <button type="button" className="btn" onClick={() => setModal({ kind: "import", bankId: b.id })}>
            导入
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setModal({ kind: "question", q: "new" })}>
            新增题目
          </button>
        </div>
      </div>
      <FilterBar
        onQuery={() => setApplied({ ...draft })}
        onReset={() => {
          const n = { "f-type": "全部", "f-q": "" };
          setDraft(n);
          setApplied(n);
        }}
      >
        <FilterSelect label="题型" value={draft["f-type"]} options={uniqVals(b.questions, "type")} onChange={(v) => setDraft({ ...draft, "f-type": v })} />
        <FilterSearch label="题目" value={draft["f-q"]} placeholder="题干" onChange={(v) => setDraft({ ...draft, "f-q": v })} onEnter={() => setApplied({ ...draft })} />
      </FilterBar>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>题目</th>
              <th className="col-type">题型</th>
              <th className="col-act">操作</th>
            </tr>
          </thead>
          <tbody>
            {!b.questions.length
              ? emptyRow(3, "还没有题目。")
              : rows.length
                ? pager.slice.map((q) => (
                    <tr key={q.id}>
                      <td>{q.q}</td>
                      <td className="col-type">{q.type}</td>
                      <td className="col-act">
                        <button type="button" className="btn-link" onClick={() => setModal({ kind: "question", q })}>
                          编辑
                        </button>
                        <button type="button" className="btn-link" onClick={() => setModal({ kind: "delete-q", qid: q.id })}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))
                : emptyRow(3)}
          </tbody>
        </table>
      </div>
      <SysPager page={pager.page} totalPages={pager.totalPages} totalRows={pager.totalRows} onPage={pager.setPage} />
      {modal?.kind === "question" ? (
        <QuestionEditModal
          initial={editingQ}
          types={data.dicts.find((d) => d.id === "d-qtype")?.items}
          onClose={() => setModal(null)}
          onConfirm={(item) => patchQuestion(item, editingQ)}
        />
      ) : null}
      {modal?.kind === "import" ? (
        <ImportQuestionsModal
          defaultBankId={b.id}
          onClose={() => setModal(null)}
          onConfirm={() => {
            commit((d) => {
              const row = d.banks.find((x) => x.id === b.id);
              if (!row) return;
              row.questions.push(...demoImportQuestions(row));
              pushAudit(d, "试卷管理", "导入题目", row.title);
            });
          }}
        />
      ) : null}
      {modal?.kind === "delete-q" && deletingQ ? (
        <Modal
          title="删除题目"
          okLabel="删除"
          onClose={() => setModal(null)}
          onConfirm={() => {
            commit((d) => {
              const row = d.banks.find((x) => x.id === b.id);
              if (!row) return;
              const i = row.questions.findIndex((x) => x.id === deletingQ.id);
              if (i >= 0) row.questions.splice(i, 1);
              pushAudit(d, "试卷管理", "删除题目", deletingQ.q);
            });
          }}
        >
          <p>{qRefs.length ? `已组入 ${qRefs.length} 套试卷。删除后不可恢复。` : "确定删除本题？"}</p>
        </Modal>
      ) : null}
    </AppChrome>
  );
}
