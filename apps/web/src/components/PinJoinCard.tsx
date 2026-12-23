import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { useJoinGame } from "../hooks/useJoinGame";
import { useT } from "../i18n";
import { cleanPin, PIN_LENGTH } from "../lib/pin";
import { ErrorIcon } from "./fanScreen.styles";
import { PinCard, PinField, PinTitle } from "./PinJoinCard.styles";

/** "Enter your game PIN" for a signed-in fan: the same join and the same errors as /join. */
export function PinJoinCard() {
  const t = useT();
  const { join, error, busy } = useJoinGame();
  const [pin, setPin] = useState("");

  return (
    <PinCard
      onSubmit={(e) => {
        e.preventDefault();
        void join(pin);
      }}
    >
      <PinTitle>{t.me.pinTitle}</PinTitle>
      <PinField
        value={pin}
        onChange={(e) => setPin(cleanPin(e.target.value))}
        placeholder="000 000"
        error={!!error}
        slotProps={{
          htmlInput: {
            "aria-label": t.join.pin,
            inputMode: "numeric",
            autoComplete: "off",
            spellCheck: false,
            required: true,
            minLength: PIN_LENGTH,
          },
        }}
      />
      {error && (
        <Alert severity="error" icon={<ErrorIcon aria-hidden>✕</ErrorIcon>}>
          {error}
        </Alert>
      )}
      <Button type="submit" variant="contained" loading={busy}>
        {error ? t.join.tryAgain : t.join.join}
      </Button>
    </PinCard>
  );
}
