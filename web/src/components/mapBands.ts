// Depth bands used by seismologists: shallow (0-70 km) quakes do the most
// damage; deep ones (300 km+) happen where one plate has sunk far below another.
// Kept apart from the map so the legend can render without loading MapLibre.
export const DEPTH_BANDS = [
  { key: "shallow", color: "--depth-1" },
  { key: "intermediate", color: "--depth-2" },
  { key: "deep", color: "--depth-3" },
] as const;
