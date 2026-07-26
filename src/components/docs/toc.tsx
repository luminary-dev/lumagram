"use client";

import { useEffect, useState } from "react";

/**
 * Sidebar table of contents with scroll-spy: highlights whichever section the
 * reader is currently in. Uses a passive scroll listener rather than an
 * IntersectionObserver so the "current" section is computed deterministically
 * from geometry — that also keeps the last section highlighted once the page is
 * scrolled to the bottom, which an observer band tends to miss.
 *
 * The links are plain anchors, so navigation still works before hydration.
 */
export function DocsToc({
  sections,
}: {
  sections: { href: string; label: string }[];
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = sections.map((s) => s.href.slice(1));

    const update = () => {
      // Anchor line sits just below the sticky header.
      const line = 120;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = `#${id}`;
      }
      // Near the bottom of the page the final section wins, even if its top
      // never crossed the line (short last section).
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom && ids.length) current = `#${ids[ids.length - 1]}`;
      // Above the first section, highlight nothing.
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <nav className="ld-toc" aria-label="On this page">
      {sections.map((s) => (
        <a
          key={s.href}
          href={s.href}
          className="ld-toclink"
          aria-current={active === s.href ? "true" : undefined}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
