import { Mail } from "lucide-react";
import { CONTACT_EMAIL, MAILTO } from "../lib/contact";
import { Address } from "./ContactEmail.styles";

/** The contact address as a mailto link, with an envelope before it. The parent colours the envelope. */
export function ContactEmail() {
  return (
    <Address href={MAILTO}>
      <Mail size={20} aria-hidden />
      {CONTACT_EMAIL}
    </Address>
  );
}
