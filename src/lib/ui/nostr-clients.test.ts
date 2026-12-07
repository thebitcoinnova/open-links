import assert from "node:assert/strict";
import test from "node:test";
import type { OpenLink } from "../content/load-content";
import { resolveNostrClientLinks } from "./nostr-clients";

const nostrLink = (nostrClients: unknown): OpenLink =>
  ({
    id: "nostr",
    label: "Nostr",
    type: "rich",
    url: "https://primal.net/p/npub1example",
    custom: { nostrClients },
  }) as OpenLink;

test("resolveNostrClientLinks keeps complete local-logo client entries", () => {
  const clients = resolveNostrClientLinks(
    nostrLink([
      {
        id: "primal",
        label: "Primal",
        url: "https://primal.net/p/npub1example",
        logo: "/nostr-clients/primal.png",
      },
      {
        id: "amethyst",
        label: "Amethyst",
        note: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.vitorpamplona.amethyst",
        logo: "/nostr-clients/amethyst.jpg",
      },
    ]),
  );

  assert.deepEqual(
    clients.map((client) => client.id),
    ["primal", "amethyst"],
  );
  assert.equal(clients[1]?.note, "Google Play");
});

test("resolveNostrClientLinks drops incomplete, remote, and duplicate logos", () => {
  const clients = resolveNostrClientLinks(
    nostrLink([
      { id: "missing-logo", label: "Missing", url: "https://example.com" },
      {
        id: "remote-logo",
        label: "Remote",
        url: "https://example.com",
        logo: "https://example.com/logo.png",
      },
      {
        id: "primal",
        label: "Primal",
        url: "https://primal.net/p/npub1example",
        logo: "/nostr-clients/primal.png",
      },
      {
        id: "primal",
        label: "Primal again",
        url: "https://primal.net/p/other",
        logo: "/nostr-clients/primal.png",
      },
    ]),
  );

  assert.deepEqual(
    clients.map((client) => client.label),
    ["Primal"],
  );
});
