import type { OpenLink } from "../content/load-content";

export interface NostrClientLink {
  id: string;
  label: string;
  url: string;
  logoUrl: string;
  note?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const readText = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const isPublicAssetPath = (value: string): boolean =>
  value.startsWith("/") && !value.startsWith("//");

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "nostr:";
  } catch {
    return false;
  }
};

export const resolveNostrClientLinks = (link: OpenLink): NostrClientLink[] => {
  const rawClients = link.custom?.nostrClients;
  if (!Array.isArray(rawClients)) {
    return [];
  }

  const seenIds = new Set<string>();
  const clients: NostrClientLink[] = [];

  for (const entry of rawClients) {
    if (!isRecord(entry)) {
      continue;
    }

    const id = readText(entry.id);
    const label = readText(entry.label);
    const url = readText(entry.url);
    const logo = readText(entry.logo);
    const note = readText(entry.note);

    if (!id || !label || !url || !logo || seenIds.has(id)) {
      continue;
    }

    if (!isHttpUrl(url) || !isPublicAssetPath(logo)) {
      continue;
    }

    seenIds.add(id);
    clients.push({
      id,
      label,
      url,
      logoUrl: logo,
      note,
    });
  }

  return clients;
};
