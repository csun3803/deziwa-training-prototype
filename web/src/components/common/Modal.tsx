import { type ReactNode } from "react";
import { createPortal } from "react-dom";

interface Props {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onConfirm?: () => boolean | void;
  okLabel?: string;
  cancel?: boolean;
  extraClass?: string;
  error?: string;
  wide?: boolean;
  footerExtra?: ReactNode;
}

export function Modal({
  title,
  children,
  onClose,
  onConfirm,
  okLabel = "确定",
  cancel = true,
  extraClass = "modal-form",
  error = "",
  wide = false,
  footerExtra,
}: Props) {
  const dismiss = !cancel || okLabel === "关闭" || okLabel === "知道了";

  function submit() {
    if (!onConfirm) {
      onClose();
      return;
    }
    if (onConfirm() !== false) onClose();
  }

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`modal${wide ? " is-wide" : ""}${extraClass ? ` ${extraClass}` : ""}`} role="dialog" aria-modal="true">
        <header className="modal-head">
          <h3>{title}</h3>
        </header>
        <div className="modal-body">{children}</div>
        {error ? <p className="modal-err">{error}</p> : null}
        <footer className={`modal-foot${dismiss ? " modal-foot--dismiss" : ""}`}>
          {dismiss ? null : (
            <button type="button" className="btn" onClick={onClose}>
              取消
            </button>
          )}
          {footerExtra}
          <button type="button" className={`btn${dismiss ? "" : " btn-primary"}`} onClick={submit}>
            {okLabel}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
