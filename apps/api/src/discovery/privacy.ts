export type PrivacyLevel = "public" | "connections" | "private";

export function fieldVisible<T>(
  value: T,
  level: PrivacyLevel,
  access: { isOwner: boolean; isConnection: boolean },
): T | null {
  if (access.isOwner) return value;
  if (level === "private") return null;
  if (level === "connections") return access.isConnection ? value : null;
  return value;
}
