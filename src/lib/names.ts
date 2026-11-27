const ROLL_PREFIX = /^\s*[A-Za-z0-9]{4,10}\s*-\s*/;

const titleCase = (text: string) =>
  text === text.toUpperCase() ? text.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()) : text;

export const displayName = (raw: string | undefined | null) => {
  if (!raw) return "";
  return titleCase(raw.replace(ROLL_PREFIX, "").trim());
};

export const firstName = (raw: string | undefined | null) => displayName(raw).split(/\s+/)[0] ?? "";

export const initials = (raw: string | undefined | null) => {
  const parts = displayName(raw).split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "A";
};
