import { For, Show } from "solid-js";
import type { OpenLink } from "../../lib/content/load-content";
import { resolveNostrClientLinks } from "../../lib/ui/nostr-clients";

const toPublicAssetUrl = (assetPath: string): string => {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${assetPath.replace(/^\/+/, "")}`;
};

export const NostrClientLinks = (props: { link: OpenLink }) => {
  const clients = () => resolveNostrClientLinks(props.link);

  return (
    <Show when={clients().length > 0}>
      <section class="nostr-client-links" aria-label="Open this Nostr profile in another client">
        <p class="nostr-client-links-label">Open in</p>
        <ul class="nostr-client-links-list">
          <For each={clients()}>
            {(client) => (
              <li>
                <a
                  class="nostr-client-link"
                  href={client.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={toPublicAssetUrl(client.logoUrl)}
                    alt=""
                    width="32"
                    height="32"
                    loading="lazy"
                  />
                  <span class="nostr-client-link-copy">
                    <span class="nostr-client-link-label">{client.label}</span>
                    <Show when={client.note}>
                      <span class="nostr-client-link-note">{client.note}</span>
                    </Show>
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </section>
    </Show>
  );
};

export default NostrClientLinks;
