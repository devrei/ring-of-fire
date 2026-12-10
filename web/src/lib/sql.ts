/** Quote a value for SQL. Region names come from the data, but never trust text in SQL. */
export function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

/** A WHERE clause for the selected region, or none for the whole world. */
export function regionWhere(region: string | null, prefix = "WHERE"): string {
  return region ? `${prefix} region = ${sqlText(region)}` : "";
}
