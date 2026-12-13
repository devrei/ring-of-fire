// CI does not fetch the multi-decade production snapshot. Give the browser
// smoke build a tiny file with the same schema when no real snapshot exists.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

const data = new URL("../public/data/", import.meta.url);
const fixture = new URL("../e2e/fixtures/", import.meta.url);
const parquet = new URL("quakes.parquet", data);

if (!existsSync(parquet)) {
  mkdirSync(data, { recursive: true });
  copyFileSync(new URL("quakes.parquet", fixture), parquet);
  copyFileSync(new URL("impact.json", fixture), new URL("impact.json", data));
  console.log("copied the small browser-test earthquake snapshot");
}
