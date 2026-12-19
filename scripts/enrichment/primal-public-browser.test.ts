import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { loadEmbeddedCode } from "../shared/embedded-code-loader";
import {
  type PrimalPublicProfileBrowserSnapshot,
  detectPrimalPublicBrowserPlaceholderSignals,
  parsePrimalPublicProfileMetrics,
} from "./primal-public-browser";

test("parses Primal follower and following counts from logged-out profile text", () => {
  // Arrange
  const snapshot = {
    currentUrl: "https://primal.net/peterryszkiewicz",
    title: "Peter No Taxation Without Representation Ryszkiewicz - Nostr Profile",
    bodyText:
      "follow Peter No Taxation Without Representation Ryszkiewicz Primal OG 2026 90 following 15 followers Joined Nostr on Jun 27, 2025",
  };

  // Act
  const parsed = parsePrimalPublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.followersCount, 15);
  assert.equal(parsed.followersCountRaw, "15 followers");
  assert.equal(parsed.followingCount, 90);
  assert.equal(parsed.followingCountRaw, "90 following");
  assert.deepEqual(parsed.placeholderSignals, []);
});

test("accepts noisy Primal page text when audience counts are still present", () => {
  // Arrange
  const snapshot = {
    currentUrl: "https://primal.net/peterryszkiewicz",
    title: "Peter No Taxation Without Representation Ryszkiewicz - Nostr Profile",
    bodyText:
      "NOTE PREVIEW Post Cancel follow Peter No Taxation Without Representation Ryszkiewicz Primal OG 2026 90 following 15 followers Joined Nostr on Jun 27, 2025 Agentic engineer",
  };

  // Act
  const parsed = parsePrimalPublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.followersCount, 15);
  assert.equal(parsed.followingCount, 90);
});

test("flags missing-profile style Primal pages", () => {
  // Arrange
  const snapshot = {
    currentUrl: "https://primal.net/missing-user",
    title: "Page not found",
    bodyText: "Profile not found",
  };

  // Act
  const placeholderSignals = detectPrimalPublicBrowserPlaceholderSignals(snapshot);
  const parsed = parsePrimalPublicProfileMetrics(snapshot);

  // Assert
  assert.deepEqual(placeholderSignals, ["profile_missing"]);
  assert.deepEqual(parsed.placeholderSignals, placeholderSignals);
  assert.equal(parsed.followersCount, undefined);
  assert.equal(parsed.followingCount, undefined);
});

const capturePrimalProfile = (header: string, body: string) => {
  const snippet = loadEmbeddedCode("browser/primal/extract-public-profile-metrics.js");
  const snapshot: PrimalPublicProfileBrowserSnapshot = vm.runInNewContext(snippet, {
    window: { location: { href: "https://primal.net/p/example" } },
    document: {
      title: "Example - Nostr Profile",
      body: { innerText: body },
      getElementById: (id: string) => (id === "central_header" ? { innerText: header } : null),
      querySelectorAll: () => [{ textContent: "999 followers" }],
    },
  });
  return parsePrimalPublicProfileMetrics(snapshot);
};

test("ignores a linked error page and unrelated counts in the Primal feed", () => {
  // Arrange
  const header = "Example 1,429 following 673 followers Joined Nostr on Jan 31, 2023";

  // Act
  const metrics = capturePrimalProfile(
    header,
    `${header} 999 followers Page Not Found - Lost at Sea`,
  );

  // Assert
  assert.deepEqual(metrics.placeholderSignals, []);
  assert.equal(metrics.followersCount, 673);
  assert.equal(metrics.followingCount, 1429);
});

test("keeps missing profile errors visible when the Primal header has no metrics", () => {
  // Arrange
  const body = "Profile not found";

  // Act
  const metrics = capturePrimalProfile("Primal", body);

  // Assert
  assert.deepEqual(metrics.placeholderSignals, ["profile_missing"]);
});
