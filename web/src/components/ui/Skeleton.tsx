import type { CSSProperties, ReactNode } from "react";

import styles from "./Skeleton.module.css";

// Grey placeholder shapes, laid out like the content they stand in for, so a
// loading page looks like the page it will become rather than a broken one.
// Screen readers hear the loading message; the shapes are hidden from them.

function Skeleton({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="visually-hidden">{label}</span>
      <div aria-hidden="true" className={styles.shapes}>{children}</div>
    </div>
  );
}

/** One shimmering block. */
function Bone({ width, height, style }: { width?: string; height?: string; style?: CSSProperties }) {
  return <span className={styles.bone} style={{ width, height, ...style }} />;
}

// Fixed, varied widths and heights: random ones would differ between the
// server render and the browser, and would jump on every render.
const LINE_WIDTHS = ["72%", "58%", "84%", "64%", "78%", "52%"];
const BAR_HEIGHTS = [38, 52, 46, 70, 58, 44, 62, 80, 54, 66, 48, 74, 60, 42, 56, 68, 50, 76, 58, 64, 46, 72, 54, 62, 40, 66, 52];

/** Cards like the earthquake feed: a magnitude badge, a place and a date line. */
export function FeedSkeleton({ label, cards = 6 }: { label: string; cards?: number }) {
  return (
    <Skeleton label={label}>
      <div className={styles.feedStatus}><Bone width="11rem" height="0.875rem" /></div>
      <div className={styles.feed}>
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className={styles.feedCard}>
            <Bone width="100%" style={{ aspectRatio: "1", alignSelf: "start" }} />
            <div className={styles.stack}>
              <Bone width={LINE_WIDTHS[i % LINE_WIDTHS.length]} height="1.1rem" />
              <Bone width="55%" height="0.875rem" />
              <Bone width="35%" height="0.875rem" style={{ marginTop: "var(--space-3)" }} />
            </div>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

/** Table rows: one bar per column, the first column wider. */
export function TableSkeleton({ label, rows = 6, columns = 4 }: { label: string; rows?: number; columns?: number }) {
  return (
    <Skeleton label={label}>
      <div className={styles.table} style={{ gridTemplateColumns: `2fr repeat(${columns - 1}, 1fr)` }}>
        {Array.from({ length: columns }, (_, c) => <Bone key={`h${c}`} width="60%" height="0.75rem" />)}
        {Array.from({ length: rows * columns }, (_, i) => (
          <Bone key={i} width={LINE_WIDTHS[(i + Math.floor(i / columns)) % LINE_WIDTHS.length]} height="0.9rem" />
        ))}
      </div>
    </Skeleton>
  );
}

/** A bar chart's outline, filling the chart's fixed-height plot area. */
export function ChartSkeleton({ label }: { label: string }) {
  return (
    <Skeleton label={label} className={styles.fill}>
      <div className={styles.chart}>
        {BAR_HEIGHTS.map((h, i) => <Bone key={i} height={`${h}%`} />)}
      </div>
    </Skeleton>
  );
}

/** A year of day squares, like the calendar heatmap. */
export function CalendarSkeleton({ label }: { label: string }) {
  return (
    <Skeleton label={label}>
      <div className={styles.calendar}>
        {Array.from({ length: 53 * 7 }, (_, i) => <Bone key={i} />)}
      </div>
    </Skeleton>
  );
}

/** Stat tiles: a small label over a larger value. */
export function StatsSkeleton({ label, count = 4 }: { label: string; count?: number }) {
  return (
    <Skeleton label={label}>
      <div className={styles.stats}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={styles.stat}>
            <Bone width="50%" height="0.8rem" />
            <Bone width="70%" height="1.4rem" />
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

/** The map's frame, filling the space the globe will take. */
export function MapSkeleton({ label }: { label: string }) {
  return (
    <Skeleton label={label} className={styles.fill}>
      <div className={styles.map}>
        <span className={styles.globe} />
      </div>
    </Skeleton>
  );
}
