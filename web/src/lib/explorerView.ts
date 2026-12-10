/** The explorer's two primary presentations. Kept outside React so defaults are testable. */
export const EXPLORER_VIEWS = ["map", "feed"] as const;

export type ExplorerView = (typeof EXPLORER_VIEWS)[number];

export const DEFAULT_EXPLORER_VIEW: ExplorerView = "feed";

export function isExplorerView(value: string): value is ExplorerView {
  return EXPLORER_VIEWS.some((view) => view === value);
}
