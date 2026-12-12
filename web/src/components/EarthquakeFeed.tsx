"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { earthquakeFeedQuery, FEED_PAGE_SIZE } from "@/lib/feed";
import type { Filter } from "@/lib/filter";
import { formatDateTime, formatNumber, placeName, regionName } from "@/lib/names";
import { useQuery } from "@/lib/useQuery";

import styles from "./EarthquakeFeed.module.css";
import { FeedSkeleton } from "./ui/Skeleton";

type Row = {
  id: string;
  occurred: string;
  mag: number;
  depth: number;
  place: string;
  region: string;
  total: number;
};

/** Newest-first, text-first companion to the spatial map view. */
export function EarthquakeFeed(props: { filter: Filter; onSelectRegion: (region: string) => void }) {
  const { filter, onSelectRegion } = props;
  const [limit, setLimit] = useState(FEED_PAGE_SIZE);
  const t = useTranslations("feed");
  const tp = useTranslations("place");
  const locale = useLocale();
  const q = useQuery<Row>(earthquakeFeedQuery(filter, limit));

  if (q.status === "loading") return <FeedSkeleton label={t("loading")} />;
  if (q.status === "error") return <p className={styles.status}>{t("error", { message: q.message })}</p>;

  const total = q.rows[0]?.total ?? 0;
  if (!total) return <p className={styles.status}>{t("empty")}</p>;

  return (
    <div className={styles.feed}>
      <p className={styles.status} aria-live="polite">
        {t("status", { shown: q.rows.length, total })}
      </p>
      <ol className={styles.list}>
        {q.rows.map((quake) => {
          const place = placeName(quake.place, locale, tp);
          const region = regionName(quake.region, locale);
          return (
            <li key={quake.id} className={styles.item}>
              <article className={styles.card}>
                <div className={styles.magnitude} aria-label={t("magnitude", { mag: formatNumber(quake.mag, locale, 1) })}>
                  <span aria-hidden="true">M</span>
                  <strong aria-hidden="true">{formatNumber(quake.mag, locale, 1)}</strong>
                </div>
                <div className={styles.body}>
                  <h3 className={styles.place}>{place}</h3>
                  <p className={styles.meta}>
                    <time dateTime={quake.occurred}>{formatDateTime(quake.occurred, locale)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{t("depth", { depth: formatNumber(Math.round(quake.depth), locale) })}</span>
                  </p>
                  <div className={styles.actions}>
                    {filter.region === quake.region ? (
                      <span className={styles.region}>{region}</span>
                    ) : (
                      <button type="button" className={styles.regionButton} onClick={() => onSelectRegion(quake.region)}>
                        {t("region", { region })}
                      </button>
                    )}
                    <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${quake.id}`} className={styles.details}>
                      {t("details")}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      {q.rows.length < total && (
        <button type="button" className={styles.more} onClick={() => setLimit((n) => n + FEED_PAGE_SIZE)}>
          {t("more")}
        </button>
      )}
    </div>
  );
}
