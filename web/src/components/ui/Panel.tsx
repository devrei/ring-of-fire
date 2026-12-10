import type { ReactNode } from "react";

import styles from "./Panel.module.css";

/**
 * A bordered card with a title and an optional one-line note. `level` sets
 * the heading tag (h2 for page sections, h3 inside them); it never changes
 * the look, so headings stay in order for screen readers.
 */
export function Panel(props: {
  title?: ReactNode;
  note?: ReactNode;
  level?: 2 | 3;
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { title, note, level = 3, flush = false, className, children } = props;
  const Heading = level === 2 ? "h2" : "h3";
  const classes = [styles.panel, flush && styles.flush, className].filter(Boolean).join(" ");
  return (
    <section className={classes}>
      {(title || note) && (
        <div>
          {title && <Heading className={styles.title}>{title}</Heading>}
          {note && <p className={styles.note}>{note}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export { styles as panelStyles };
