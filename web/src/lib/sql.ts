/** Quote a value for SQL. Region names come from the data, but never trust text in SQL. */
export function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}
