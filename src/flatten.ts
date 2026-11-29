type Row = Record<string, unknown>;

function isLeaf(value: unknown): boolean {
  return (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    typeof (value as {toJSON?: unknown}).toJSON === 'function' ||
    Object.keys(value).length === 0
  );
}

function step(obj: Row, flatRow: Row, currentPath?: string): Row {
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    const newPath = currentPath ? `${currentPath}.${key}` : key;

    if (isLeaf(value)) {
      flatRow[newPath] = value;
    } else {
      step(value as Row, flatRow, newPath);
    }
  }

  return flatRow;
}

/**
 * Flattens nested objects using dot notation, matching the `flatten: true`
 * behaviour of json2csv 4: arrays and objects with a `toJSON` method (like
 * dates) are kept as values, and empty objects are kept as `{}` instead of
 * being dropped.
 */
export function legacyFlatten(row: object): Row {
  return step(row as Row, {});
}
