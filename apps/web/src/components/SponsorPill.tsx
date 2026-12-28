import type { Sponsor } from "@rp/shared";
import { useT } from "../i18n";
import { Name, Pill, Plate } from "./SponsorPill.styles";

/** "Presented by" and the sponsor's logo (or its name, when it has none), above a promo question. */
export function SponsorPill({ sponsor }: { sponsor: Sponsor }) {
  const t = useT();
  return (
    <Pill>
      <span>{t.presentedBy}</span>
      {sponsor.logoUrl ? (
        <Plate>
          <img src={sponsor.logoUrl} alt={sponsor.name} />
        </Plate>
      ) : (
        <Name>{sponsor.name}</Name>
      )}
    </Pill>
  );
}
