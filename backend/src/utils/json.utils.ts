/**
 * Recursively converts BigInt values to strings while preserving Date instances.
 */
export function convertBigInt<T = unknown>(data: T): unknown {
  if (typeof data === "bigint") {
    return data.toString();
  }
  if (data instanceof Date) {
    return data.toISOString();
  }
  if (Array.isArray(data)) {
    return data.map(convertBigInt);
  }
  if (data !== null && typeof data === "object") {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, convertBigInt(value)])
    );
  }
  return data;
}
