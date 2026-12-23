import type { ReactNode } from "react";
import ReactModal from "react-modal";
import { useT } from "../i18n";
import { Card, CloseButton, Eyebrow, Header, Overlay, Title } from "./Modal.styles";

ReactModal.setAppElement("#root");

type Props = {
  title: string;
  /** A small caps line above the title. */
  eyebrow?: string;
  /** The widest the card gets, in px. */
  width?: number;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, eyebrow, width = 640, onClose, children }: Props) {
  const t = useT();
  return (
    <ReactModal
      isOpen
      onRequestClose={onClose}
      contentLabel={title}
      // A class name switches off react-modal's built-in inline styles; the elements below do the styling.
      overlayClassName="modal-overlay"
      className="modal-card"
      overlayElement={(props, content) => <Overlay {...props}>{content}</Overlay>}
      contentElement={(props, inner) => (
        <Card {...props} style={{ ...props.style, maxWidth: width }}>
          {inner}
        </Card>
      )}
    >
      <Header>
        <div>
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <Title>{title}</Title>
        </div>
        <CloseButton aria-label={t.close} onClick={onClose}>
          <span aria-hidden>✕</span>
        </CloseButton>
      </Header>
      {children}
    </ReactModal>
  );
}
