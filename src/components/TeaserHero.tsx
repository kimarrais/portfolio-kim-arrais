import { useRef } from "react";
import { CromoOrbitalShader } from "./CromoOrbitalShader";
import { SocialDock } from "./SocialDock";
import "./TeaserHero.css";

export function TeaserHero() {
  const stageRef = useRef<HTMLElement | null>(null);

  return (
    <main ref={stageRef} className="teaser-stage">
      <div className="teaser-shader-layer" aria-hidden="true">
        <CromoOrbitalShader
          className="teaser-shader-canvas"
          containerRef={stageRef}
        />
      </div>

      <header className="teaser-header">
        <div className="teaser-identity">
          <div className="teaser-avatar">
            <img
              src="/assets/avatar-kim.png"
              alt="Kim Arrais"
              className="teaser-avatar__img"
              draggable={false}
            />
          </div>
          <p className="teaser-brand">Kim Arrais</p>
        </div>
        <SocialDock />
      </header>

      <h1 className="teaser-headline">Portfólio em construção...</h1>
    </main>
  );
}
