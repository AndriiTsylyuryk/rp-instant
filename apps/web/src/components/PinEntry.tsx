import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { cleanPin } from "../lib/pin";
import { LimeButton } from "./LandingButton.styles";
import { Form, Input } from "./PinEntry.styles";

/** Game PIN field; /join looks the game up and asks for a nickname. */
export function PinEntry() {
  const navigate = useNavigate();
  const [pin, setPin] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = pin.trim();
    if (code) navigate(`/join?code=${encodeURIComponent(code)}`);
  };

  return (
    <Form onSubmit={submit}>
      <Input
        value={pin}
        onChange={(e) => setPin(cleanPin(e.target.value))}
        placeholder="Enter game PIN"
        inputProps={{
          "aria-label": "Game PIN",
          inputMode: "numeric",
          autoComplete: "off",
          spellCheck: false,
        }}
      />
      <LimeButton type="submit" endIcon={<span aria-hidden>→</span>}>
        Join
      </LimeButton>
    </Form>
  );
}
