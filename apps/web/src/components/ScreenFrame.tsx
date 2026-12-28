import { useEffect, useState, type ReactNode } from "react";
import type { Sponsor } from "@rp/shared";
import logo from "../assets/logo.svg";
import { useLang } from "../i18n";
import { Canvas, Label, Stage, Top } from "../pages/Screen.styles";
import { SponsorPill } from "./SponsorPill";

const W = 1280;
const H = 720;

const fit = () => Math.min(window.innerWidth / W, window.innerHeight / H);

/** The big-screen canvas: a fixed 1280×720 design scaled to any landscape display. */
export function ScreenFrame({
  meta,
  sponsor,
  children,
}: {
  /** Mono label in the top right corner (players, answers). */
  meta?: ReactNode;
  /** A promo's sponsor takes the corner instead of `meta`. */
  sponsor?: Sponsor | null;
  children: ReactNode;
}) {
  const lang = useLang();
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <Stage lang={lang}>
      <Canvas style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <Top>
          <img src={logo} alt="RoundPicks" width={144} height={34} />
          {sponsor ? <SponsorPill sponsor={sponsor} /> : meta && <Label>{meta}</Label>}
        </Top>
        {children}
      </Canvas>
    </Stage>
  );
}
