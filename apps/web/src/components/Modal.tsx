import type { ReactNode } from "react";
import ReactModal from "react-modal";

ReactModal.setAppElement("#root");

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Esc and a click on the backdrop close it; a modal opened over a modal also works. */
export function Modal({ title, onClose, children }: Props) {
  return (
    <ReactModal
      isOpen
      onRequestClose={onClose}
      contentLabel={title}
      overlayClassName="rm-overlay"
      className="rm-content"
    >
      <h2>{title}</h2>
      {children}
    </ReactModal>
  );
}
