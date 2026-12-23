import { ToggleButton } from "@mui/material";
import { LANGS, setLang, useLang, useT, type Lang } from "../i18n";
import { Group } from "./LanguageToggle.styles";

type Props = {
  tone?: "dark" | "light";
  /** Only draws the pill, for a row that switches the language itself (the account menu). */
  decorative?: boolean;
};

/** The person's own interface language, kept on this device. */
export function LanguageToggle({ tone = "dark", decorative = false }: Props) {
  const lang = useLang();
  const t = useT();

  return (
    <Group
      exclusive
      value={lang}
      // A click on the language already chosen gives null: it stays.
      onChange={decorative ? undefined : (_, next: Lang | null) => next && setLang(next)}
      data-tone={tone}
      aria-label={decorative ? undefined : t.language}
      aria-hidden={decorative || undefined}
    >
      {LANGS.map((l) => (
        <ToggleButton
          key={l.lang}
          value={l.lang}
          lang={l.lang}
          aria-label={`${l.label} ${l.name}`}
          tabIndex={decorative ? -1 : undefined}
          disableRipple
        >
          {l.label}
        </ToggleButton>
      ))}
    </Group>
  );
}
