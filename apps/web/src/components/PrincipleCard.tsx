import type { LucideIcon } from "lucide-react";
import { Principle } from "../pages/Landing.styles";

/** Icon tile, title and text: the benefit card of the landing and the fans page. */
export function PrincipleCard({ Icon, title, text }: { Icon: LucideIcon; title: string; text: string }) {
  return (
    <Principle>
      <span>
        <Icon size={24} aria-hidden />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </Principle>
  );
}
