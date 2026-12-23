import type { ReactNode } from "react";
import { JoinPage, JoinStage } from "../pages/JoinPin.styles";
import { AuthContent } from "./AuthPage.styles";
import { SiteFooter } from "./SiteFooter";
import { SiteNav } from "./SiteNav";

/**
 * The sign-in screens of fans and admins: the public header and footer around one centred form.
 * Its header holds only the logo and EN | ET, as in the design: the actions would not fit beside it on a phone.
 */
export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <JoinPage>
      <SiteNav hideActions languageToggle />
      <JoinStage>
        <AuthContent>{children}</AuthContent>
      </JoinStage>
      <SiteFooter />
    </JoinPage>
  );
}
