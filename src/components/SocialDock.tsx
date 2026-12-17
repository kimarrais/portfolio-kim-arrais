import {
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { SOCIAL_LINKS, type SocialLinkItem } from "../data/socialLinks";
import "./SocialDock.css";

function SocialGlyph({ item }: { item: SocialLinkItem }) {
  const glyphStyle: CSSProperties = {
    inset: item.inset ?? "0",
    maskImage: `url("${item.iconSrc}")`,
    WebkitMaskImage: `url("${item.iconSrc}")`,
  };

  return (
    <span className="social-dock__icon" aria-hidden="true">
      <span className="social-dock__glyph" style={glyphStyle} />
    </span>
  );
}

export function SocialDock() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const activeId = hoveredId ?? focusedId;

  const handleDockBlur = (event: FocusEvent<HTMLUListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocusedId(null);
    }
  };

  const handleDockKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "Escape") {
      setHoveredId(null);
      setFocusedId(null);
    }
  };

  const handleItemPointerEnter = (
    event: PointerEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    if (event.pointerType !== "touch") {
      setHoveredId(id);
    }
  };

  return (
    <nav className="social-dock-nav" aria-label="Redes sociais de Kim Arrais">
      <ul
        className="social-dock"
        role="list"
        onMouseLeave={() => setHoveredId(null)}
        onBlur={handleDockBlur}
        onKeyDown={handleDockKeyDown}
      >
        {SOCIAL_LINKS.map((item) => {
          const isActive = activeId === item.id;
          const tooltipId = `social-tooltip-${item.id}`;

          return (
            <li
              key={item.id}
              className="social-dock__item"
              data-active={isActive ? "true" : "false"}
            >
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-dock__trigger"
                aria-label={item.label}
                aria-describedby={tooltipId}
                data-active={isActive ? "true" : "false"}
                onPointerEnter={(event) =>
                  handleItemPointerEnter(event, item.id)
                }
                onFocus={() => setFocusedId(item.id)}
              >
                <SocialGlyph item={item} />
              </a>

              <span
                id={tooltipId}
                role="tooltip"
                className="social-dock__tooltip"
                data-visible={isActive ? "true" : "false"}
                aria-hidden={!isActive}
              >
                {item.label}
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
