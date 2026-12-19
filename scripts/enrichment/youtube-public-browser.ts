import {
  type PublicAudienceBrowserSnapshot,
  type PublicAudienceMetrics,
  detectPublicAudiencePlaceholderSignals,
  parsePublicAudienceMetrics,
} from "./public-audience-browser";

const YOUTUBE_BROWSER_PLACEHOLDER_CHECKS = [
  {
    label: "consent_interstitial",
    pattern: /before you continue to youtube|consent\.youtube\.com/i,
  },
  {
    label: "login_or_bot_check",
    pattern: /sign in to continue to youtube|sign in to confirm you're not a bot/i,
  },
  {
    label: "unavailable_page",
    pattern:
      /this channel does not exist|account has been terminated|this video is unavailable|channel not found|404 not found/i,
  },
] as const;

export type YoutubePublicProfileBrowserSnapshot = PublicAudienceBrowserSnapshot;
export type YoutubePublicProfileMetrics = PublicAudienceMetrics;

export const detectYoutubePublicBrowserPlaceholderSignals = (
  snapshot: YoutubePublicProfileBrowserSnapshot,
): string[] => detectPublicAudiencePlaceholderSignals(snapshot, YOUTUBE_BROWSER_PLACEHOLDER_CHECKS);

const normalizeSpokenUnits = (value: string): string =>
  value
    .replace(/\s+thousand\b/gi, "K")
    .replace(/\s+million\b/gi, "M")
    .replace(/\s+billion\b/gi, "B");

export const parseYoutubePublicProfileMetrics = (
  snapshot: YoutubePublicProfileBrowserSnapshot,
): YoutubePublicProfileMetrics => ({
  // Featured channels also display subscriber counts outside the profile header.
  ...parsePublicAudienceMetrics({
    snapshot: { metricTexts: snapshot.metricTexts?.map(normalizeSpokenUnits) },
  }),
  placeholderSignals: detectYoutubePublicBrowserPlaceholderSignals(snapshot),
});
