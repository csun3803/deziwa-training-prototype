import { useEffect, useRef, useState } from "react";
import {
  clipIdForOpId,
  coerceCompletion,
  defaultCompletionForHow,
  formatDiagnosisList,
  formatSimTargets,
  parseDiagnosisList,
  parseSimTargets,
  sanitizeSimOp,
  packCamerasForOptions,
  SIM_HOW,
} from "@/lib/course-editor";
import { HOW_CONFIRM_LEGACY, isSceneMultiHow, normalizePackHow } from "@/lib/sim-pack-how";
import type { CourseSimOp, CourseSimTarget } from "@/types/training";
import { SimTargetPickField } from "@/pages/teach/SimTargetPickField";

function requireToolText(id: string, catalog: CourseSimTarget[]) {
  if (!id.trim()) return "";
  const hit = catalog.find((c) => c.modelId === id);
  return formatSimTargets(hit ? [hit] : [{ label: id, modelId: id }]);
}

export function SimOpFields({
  initial,
  locked,
  sortNo,
  siblingOps = [],
  targetCatalog = [],
  cameraOptions,
  onCommit,
}: {
  initial: CourseSimOp;
  locked?: boolean;
  sortNo: string;
  siblingOps?: CourseSimOp[];
  targetCatalog?: CourseSimTarget[];
  cameraOptions?: { label: string; id: string }[];
  onCommit: (op: CourseSimOp) => void;
}) {
  const cameraOpts = cameraOptions?.length ? cameraOptions : packCamerasForOptions(undefined);
  const [opId, setOpId] = useState(initial.id);
  const [opIdErr, setOpIdErr] = useState("");
  const [doneLabel, setDoneLabel] = useState(initial.doneLabel);
  const [clipId, setClipId] = useState(initial.clipId || "");
  const [how, setHow] = useState(() => normalizePackHow(initial.how));
  const [completion, setCompletion] = useState(() => coerceCompletion(normalizePackHow(initial.how), initial.completion));
  const [guide, setGuide] = useState(initial.guide);
  const [cameraId, setCameraId] = useState(initial.cameraId || "");
  const [stem, setStem] = useState(initial.stem || "");
  const [options, setOptions] = useState(() => {
    const raw = initial.options?.slice() || ["", "", "", ""];
    while (raw.length < 4) raw.push("");
    return raw.slice(0, 4);
  });
  const [answer, setAnswer] = useState(String(initial.answer ?? 0));
  const [explain, setExplain] = useState(initial.explain || "");
  const [quizId, setQuizId] = useState(initial.quizId || "");
  const [targetsText, setTargetsText] = useState(() => formatSimTargets(initial.targets));
  const [distractText, setDistractText] = useState(() => formatSimTargets(initial.distractors));
  const [prompt, setPrompt] = useState(initial.prompt || "");
  const [requireToolTextVal, setRequireToolTextVal] = useState(() => requireToolText(initial.requireToolId || "", targetCatalog));
  const [confirmLabel, setConfirmLabel] = useState(initial.confirmLabel || "确认");
  const [diagnosisText, setDiagnosisText] = useState(() => formatDiagnosisList(initial.diagnosisList));
  const [diagnosisDwellSec, setDiagnosisDwellSec] = useState(
    initial.diagnosisDwellSec && initial.diagnosisDwellSec > 0 ? String(initial.diagnosisDwellSec) : "",
  );
  const [examVeto, setExamVeto] = useState(!!initial.examVeto);
  const [vetoCode, setVetoCode] = useState(initial.vetoCode || "");

  const sceneMulti = isSceneMultiHow(how);
  const sceneOnce = how === "场景点选";
  const holdTool = how === "拿起工具";
  const useTool = how === "持工具点选";
  const choice = how === "浮层单选";
  const confirm = how === HOW_CONFIRM_LEGACY;
  const showTargets = sceneOnce || sceneMulti || holdTool || useTool;
  const showDistract = sceneMulti || holdTool || sceneOnce;
  const showOpPrompt = !choice && !confirm;

  const draft = useRef({
    opId,
    doneLabel,
    clipId,
    how,
    completion,
    guide,
    cameraId,
    stem,
    options,
    answer,
    explain,
    quizId,
    targetsText,
    distractText,
    prompt,
    requireToolTextVal,
    confirmLabel,
    diagnosisText,
    diagnosisDwellSec,
    examVeto,
    vetoCode,
    initial,
    targetCatalog,
  });
  draft.current = {
    opId,
    doneLabel,
    clipId,
    how,
    completion,
    guide,
    cameraId,
    stem,
    options,
    answer,
    explain,
    quizId,
    targetsText,
    distractText,
    prompt,
    requireToolTextVal,
    confirmLabel,
    diagnosisText,
    diagnosisDwellSec,
    examVeto,
    vetoCode,
    initial,
    targetCatalog,
  };

  useEffect(() => {
    if (!initial.requireToolId) return;
    setRequireToolTextVal(requireToolText(initial.requireToolId, targetCatalog));
  }, [initial.requireToolId, targetCatalog]);

  function assembleFrom(d: typeof draft.current): CourseSimOp {
    const pickish = d.how === "场景点选" || isSceneMultiHow(d.how) || d.how === "拿起工具" || d.how === "持工具点选";
    const distract = isSceneMultiHow(d.how) || d.how === "拿起工具" || d.how === "场景点选";
    const requireToolPick = parseSimTargets(d.requireToolTextVal);
    const requireToolId = requireToolPick?.[0]?.modelId?.trim();
    const promptTrim = d.prompt.trim();
    const singlePick = d.how === "场景点选" || d.how === "拿起工具" || d.how === "持工具点选";
    const targetsParsed = pickish ? parseSimTargets(d.targetsText) : undefined;
    const targets =
      pickish && singlePick && targetsParsed?.length ? targetsParsed.slice(0, 1) : targetsParsed;
    return sanitizeSimOp({
      ...d.initial,
      id: d.opId.trim() || d.initial.id,
      doneLabel: d.doneLabel.trim(),
      clipId: d.clipId.trim() || undefined,
      how: d.how,
      completion: coerceCompletion(d.how, d.completion),
      guide: d.guide.trim(),
      clipNote: d.initial.clipNote || "",
      cameraId: d.cameraId || undefined,
      targets,
      distractors: distract ? parseSimTargets(d.distractText) : undefined,
      prompt: showOpPromptForHow(d.how) && promptTrim ? promptTrim : undefined,
      requireToolId: d.how === "持工具点选" ? requireToolId : undefined,
      stem: d.how === "浮层单选" || d.how === HOW_CONFIRM_LEGACY ? d.stem.trim() || undefined : d.initial.stem,
      options: d.how === "浮层单选" ? d.options.map((o) => o.trim()) : undefined,
      answer: d.how === "浮层单选" ? Number(d.answer) || 0 : undefined,
      explain: d.how === "浮层单选" ? d.explain.trim() : undefined,
      quizId: d.how === "浮层单选" ? d.quizId.trim() : undefined,
      examVeto: d.how === "浮层单选" && d.examVeto ? true : undefined,
      vetoCode: d.how === "浮层单选" && d.examVeto && d.vetoCode.trim() ? d.vetoCode.trim() : undefined,
      onPass: d.how === "浮层单选" ? d.initial.onPass : undefined,
      diagnosisList:
        d.how === HOW_CONFIRM_LEGACY
          ? parseDiagnosisList(d.diagnosisText)
          : d.how === "场景点选"
            ? d.initial.diagnosisList
            : undefined,
      confirmLabel: d.how === HOW_CONFIRM_LEGACY ? d.confirmLabel.trim() : undefined,
      bindFlag: d.how === "场景点选" ? d.initial.bindFlag : undefined,
      diagnosisDwellSec:
        d.how === HOW_CONFIRM_LEGACY && Number(d.diagnosisDwellSec) > 0
          ? Number(d.diagnosisDwellSec)
          : d.how === "场景点选"
            ? d.initial.diagnosisDwellSec
            : undefined,
      demoCheckList: isSceneMultiHow(d.how) ? true : d.initial.demoCheckList,
    });
  }

  function showOpPromptForHow(h: string) {
    return h !== "浮层单选" && h !== HOW_CONFIRM_LEGACY;
  }

  const onCommitRef = useRef(onCommit);
  onCommitRef.current = onCommit;

  function push() {
    if (locked) return;
    const id = draft.current.opId.trim();
    if (!id) {
      setOpIdErr("请填写操作编号");
      setOpId(draft.current.initial.id);
      return;
    }
    if (siblingOps.some((o) => o.id === id)) {
      setOpIdErr("操作编号已存在");
      setOpId(draft.current.initial.id);
      return;
    }
    setOpIdErr("");
    onCommitRef.current(assembleFrom(draft.current));
  }

  useEffect(() => () => push(), []);

  useEffect(() => {
    setOpId(initial.id);
    setOpIdErr("");
    setHow(normalizePackHow(initial.how));
  }, [initial.id, initial.how]);

  const targetSingle = sceneOnce || holdTool || useTool;
  const nameOnlyPick = sceneOnce;

  const showSceneSec = showTargets || showDistract || useTool;

  return (
    <div className="sim-op-form">
      <div className="sim-op-form__head">
        <span className="tag">{how}</span>
        {clipId.trim() ? <span className="mono muted sim-op-form__head-id num">{clipId.trim()}</span> : null}
      </div>

      <section className="sim-op-form__sec" aria-labelledby="sim-op-sec-meta">
        <h4 className="sim-op-form__title" id="sim-op-sec-meta">
          标识与类型
        </h4>
        <div className="sim-op-form__grid sim-op-form__grid--triple">
          <label className="field-lab">
            排序编号
            <input className="field num" readOnly disabled value={sortNo} />
          </label>
          <label className="field-lab">
            操作编号
            <input
              className="field mono"
              disabled={locked}
              value={opId}
              onChange={(e) => {
                setOpId(e.target.value);
                draft.current = { ...draft.current, opId: e.target.value };
                if (opIdErr) setOpIdErr("");
              }}
              onBlur={() => {
                if (!clipId.trim() && opId.trim()) {
                  const cid = clipIdForOpId(opId.trim());
                  if (cid) {
                    setClipId(cid);
                    draft.current = { ...draft.current, clipId: cid };
                  }
                }
                push();
              }}
              placeholder="S01.OP1"
            />
            {opIdErr ? <span className="field-err">{opIdErr}</span> : null}
          </label>
          <label className="field-lab">
            动画 ID
            <input
              className="field mono"
              disabled={locked}
              value={clipId}
              onChange={(e) => {
                setClipId(e.target.value);
                draft.current = { ...draft.current, clipId: e.target.value };
              }}
              onBlur={push}
              placeholder="clip.pxz-annual.s01.op1"
            />
          </label>
          <label className="field-lab sim-op-span">
            操作名称
            <input className="field" disabled={locked} value={doneLabel} onChange={(e) => setDoneLabel(e.target.value)} onBlur={push} />
          </label>
          <label className="field-lab">
            操作类型
            <select
              className="field"
              disabled={locked}
              value={how}
              onChange={(e) => {
                const h = normalizePackHow(e.target.value);
                setHow(h);
                setCompletion(defaultCompletionForHow(h));
                draft.current = { ...draft.current, how: h, completion: defaultCompletionForHow(h) };
                push();
              }}
            >
              {SIM_HOW.map((h) => (
                <option key={h}>{h}</option>
              ))}
              {how === HOW_CONFIRM_LEGACY && !SIM_HOW.includes(HOW_CONFIRM_LEGACY) ? (
                <option value={HOW_CONFIRM_LEGACY}>{HOW_CONFIRM_LEGACY}</option>
              ) : null}
            </select>
          </label>
          {sceneMulti ? (
            <label className="field-lab">
              完成方式
              <select
                className="field"
                disabled={locked}
                value={completion}
                onChange={(e) => {
                  setCompletion(e.target.value);
                  draft.current = { ...draft.current, completion: e.target.value };
                  push();
                }}
              >
                <option>乱序点齐</option>
                <option>按顺序点齐</option>
              </select>
            </label>
          ) : (
            <label className="field-lab">
              本条机位
              <select
                className="field"
                disabled={locked}
                value={cameraId}
                onChange={(e) => {
                  setCameraId(e.target.value);
                  draft.current = { ...draft.current, cameraId: e.target.value };
                  push();
                }}
              >
                <option value="">步骤默认</option>
                {cameraOpts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {sceneMulti ? (
            <label className="field-lab">
              本条机位
              <select
                className="field"
                disabled={locked}
                value={cameraId}
                onChange={(e) => {
                  setCameraId(e.target.value);
                  draft.current = { ...draft.current, cameraId: e.target.value };
                  push();
                }}
              >
                <option value="">步骤默认</option>
                {cameraOpts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </section>

      <section className="sim-op-form__sec" aria-labelledby="sim-op-sec-copy">
        <h4 className="sim-op-form__title" id="sim-op-sec-copy">
          学员文案
        </h4>
        <div className="sim-op-form__grid">
          <label className="field-lab sim-op-span">
            操作指引
            <textarea className="field" disabled={locked} rows={2} value={guide} onChange={(e) => setGuide(e.target.value)} onBlur={push} />
          </label>
          {showOpPrompt ? (
            <label className="field-lab sim-op-span">
              操作提示
              <input
                className="field"
                disabled={locked}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onBlur={push}
                placeholder={sceneMulti ? "练习场景点选时的弱提示" : "学员侧补充提示（可选）"}
              />
            </label>
          ) : null}
        </div>
      </section>

      {showSceneSec ? (
        <section className="sim-op-form__sec" aria-labelledby="sim-op-sec-scene">
          <h4 className="sim-op-form__title" id="sim-op-sec-scene">
            点选对象
          </h4>
          <div className="sim-op-form__grid">
            {showTargets ? (
              <SimTargetPickField
                label="正选"
                catalog={targetCatalog}
                locked={locked}
                value={targetsText}
                selectionMode={targetSingle ? "single" : "multiple"}
                nameOnly={nameOnlyPick}
                placeholder={holdTool ? "勾选工具" : "勾选正选对象"}
                onChange={(text) => {
                  setTargetsText(text);
                  draft.current = { ...draft.current, targetsText: text };
                }}
                onBlur={push}
              />
            ) : null}
            {showDistract ? (
              <>
                <SimTargetPickField
                  label="干扰项"
                  catalog={targetCatalog}
                  locked={locked}
                  value={distractText}
                  nameOnly={sceneOnce}
                  placeholder="勾选干扰项"
                  onChange={(text) => {
                    setDistractText(text);
                    draft.current = { ...draft.current, distractText: text };
                  }}
                  onBlur={push}
                />
              </>
            ) : null}
            {useTool ? (
              <SimTargetPickField
                label="须持工具"
                catalog={targetCatalog}
                locked={locked}
                value={requireToolTextVal}
                selectionMode="single"
                nameOnly
                placeholder="勾选须先拿起的工具"
                onChange={(text) => {
                  setRequireToolTextVal(text);
                  draft.current = { ...draft.current, requireToolTextVal: text };
                }}
                onBlur={push}
              />
            ) : null}
          </div>
        </section>
      ) : null}

      {choice ? (
        <section className="sim-op-form__sec" aria-labelledby="sim-op-sec-quiz">
          <h4 className="sim-op-form__title" id="sim-op-sec-quiz">
            浮层题
          </h4>
          <div className="sim-op-form__grid">
            <label className="field-lab">
              题目编号
              <input className="field mono" disabled={locked} value={quizId} onChange={(e) => setQuizId(e.target.value)} onBlur={push} placeholder="Q03" />
            </label>
            <label className="field-lab">
              正确答案
              <select
                className="field"
                disabled={locked}
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  draft.current = { ...draft.current, answer: e.target.value };
                  push();
                }}
              >
                {options.map((_, i) => (
                  <option key={i} value={i}>
                    {String.fromCharCode(65 + i)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-lab sim-op-span">
              题干
              <textarea className="field" disabled={locked} rows={2} value={stem} onChange={(e) => setStem(e.target.value)} onBlur={push} />
            </label>
            <div className="sim-op-form__options">
              {options.map((opt, i) => (
                <label className="field-lab" key={i}>
                  {String.fromCharCode(65 + i)}
                  <input
                    className="field"
                    disabled={locked}
                    value={opt}
                    onChange={(e) =>
                      setOptions((prev) => {
                        const next = prev.slice();
                        next[i] = e.target.value;
                        return next;
                      })
                    }
                    onBlur={push}
                  />
                </label>
              ))}
            </div>
            <label className="field-lab sim-op-span">
              解析
              <textarea className="field" disabled={locked} rows={2} value={explain} onChange={(e) => setExplain(e.target.value)} onBlur={push} />
            </label>
            <label className="field-lab sim-op-span">
              <span className="field-check">
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={examVeto}
                  onChange={(e) => {
                    setExamVeto(e.target.checked);
                    draft.current = { ...draft.current, examVeto: e.target.checked };
                    push();
                  }}
                />
                考核答错即否决（终止交卷）
              </span>
            </label>
            {examVeto ? (
              <label className="field-lab">
                否决码
                <input
                  className="field mono"
                  disabled={locked}
                  placeholder="V01"
                  value={vetoCode}
                  onChange={(e) => setVetoCode(e.target.value)}
                  onBlur={push}
                />
              </label>
            ) : null}
          </div>
        </section>
      ) : null}

      {confirm ? (
        <section className="sim-op-form__sec" aria-labelledby="sim-op-sec-confirm">
          <h4 className="sim-op-form__title" id="sim-op-sec-confirm">
            浮层确认（存量）
          </h4>
          <div className="sim-op-form__grid">
            <label className="field-lab">
              浮层标题
              <input className="field" disabled={locked} value={stem} onChange={(e) => setStem(e.target.value)} onBlur={push} placeholder="诊断记录" />
            </label>
            <label className="field-lab">
              确认按钮
              <input className="field" disabled={locked} value={confirmLabel} onChange={(e) => setConfirmLabel(e.target.value)} onBlur={push} />
            </label>
            <label className="field-lab">
              清单自动关闭（秒）
              <input
                className="field num"
                disabled={locked}
                type="number"
                min={0}
                value={diagnosisDwellSec}
                onChange={(e) => setDiagnosisDwellSec(e.target.value)}
                onBlur={push}
                placeholder="如 5"
              />
            </label>
            <label className="field-lab sim-op-span">
              诊断清单（每行「文案|编号」）
              <textarea className="field" disabled={locked} rows={4} value={diagnosisText} onChange={(e) => setDiagnosisText(e.target.value)} onBlur={push} />
            </label>
          </div>
        </section>
      ) : null}
    </div>
  );
}