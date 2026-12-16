import { Fragment, type InputHTMLAttributes, type Ref } from "react";
import { PIN_LENGTH } from "../lib/pin";
import { Boxes } from "./PinBoxes.styles";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  value: string;
  invalid?: boolean;
  inputRef?: Ref<HTMLInputElement>;
};

/** One real field, drawn as a box per character: paste, the phone keyboard and screen readers work as usual. */
export function PinBoxes({ value, invalid, inputRef, ...input }: Props) {
  const next = Math.min(value.length, PIN_LENGTH - 1);
  return (
    <Boxes data-invalid={invalid || undefined}>
      <input
        {...input}
        ref={inputRef}
        value={value}
        aria-label="Game PIN"
        aria-invalid={invalid}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        // the caret cannot be seen, so it stays at the end; a selection is left alone
        onSelect={(e) => {
          const el = e.currentTarget;
          if (el.selectionStart === el.selectionEnd) el.setSelectionRange(el.value.length, el.value.length);
        }}
      />
      {Array.from({ length: PIN_LENGTH }, (_, i) => (
        <Fragment key={i}>
          {i === PIN_LENGTH / 2 && <b aria-hidden>–</b>}
          <span aria-hidden data-next={i === next || undefined}>
            {value[i]}
          </span>
        </Fragment>
      ))}
    </Boxes>
  );
}
