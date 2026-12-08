import { Button } from "@mui/material";
import { Dialog } from "./AuthDialog.styles";
import { LoginForm } from "./LoginForm";

type Props = {
  initialMode: "login" | "signup";
  onClose: () => void;
};

export function AuthDialog({ initialMode, onClose }: Props) {
  return (
    <Dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
    >
      <LoginForm collection="fans" initialMode={initialMode} onDone={onClose} />
      <Button fullWidth size="medium" onClick={onClose}>
        Close
      </Button>
    </Dialog>
  );
}
