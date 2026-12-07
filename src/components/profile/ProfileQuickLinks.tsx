import { For, Show } from "solid-js";
import { resolveKnownSiteIcon } from "../../lib/icons/known-site-icons";
import type { ResolvedProfileQuickLinksState } from "../../lib/ui/profile-quick-links";

export interface ProfileQuickLinksProps {
  quickLinks?: ResolvedProfileQuickLinksState;
}

const resolveQuickLinkLabel = (label: string): string => `Open ${label}`;

/**
 * SVG Logo Provenance
 * Source: Hand-authored
 * Method: Drawn as a simple globe for website quick links.
 * Notes: Not a vendor mark. Used when an icon-only quick link is a general website.
 */
const WebsiteGlyph = (props: Record<string, unknown>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" {...props}>
    <title>Website</title>
    <circle cx="12" cy="12" r="9" />
    <ellipse cx="12" cy="12" rx="4.2" ry="9" />
    <path d="M3.5 12h17M5.2 8.2h13.6M5.2 15.8h13.6" />
  </svg>
);

export const ProfileQuickLinks = (props: ProfileQuickLinksProps) => (
  <Show when={props.quickLinks?.hasAny && (props.quickLinks?.items.length ?? 0) > 0}>
    <nav class="profile-quick-links" aria-label="Social quick links">
      <div class="profile-quick-links-scroll">
        <ul class="profile-quick-links-list">
          <For each={props.quickLinks?.items ?? []}>
            {(item) => {
              const IconComponent =
                item.platform === "website" ? WebsiteGlyph : resolveKnownSiteIcon(item.platform);

              return (
                <li class="profile-quick-links-item">
                  <a
                    class="profile-quick-links-link"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={resolveQuickLinkLabel(item.label)}
                    title={resolveQuickLinkLabel(item.label)}
                  >
                    <span class="sr-only">{resolveQuickLinkLabel(item.label)}</span>
                    <span class="profile-quick-links-icon" aria-hidden="true">
                      {IconComponent ? (
                        <IconComponent class="profile-quick-links-glyph" />
                      ) : (
                        item.label.charAt(0)
                      )}
                    </span>
                  </a>
                </li>
              );
            }}
          </For>
        </ul>
      </div>
    </nav>
  </Show>
);

export default ProfileQuickLinks;
