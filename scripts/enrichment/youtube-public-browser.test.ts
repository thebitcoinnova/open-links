import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { loadEmbeddedCode } from "../shared/embedded-code-loader";
import {
  detectYoutubePublicBrowserPlaceholderSignals,
  parseYoutubePublicProfileMetrics,
} from "./youtube-public-browser";

test("parses YouTube subscriber counts from public channel text", () => {
  // Arrange
  const snapshot = {
    currentUrl: "https://www.youtube.com/@example/about",
    title: "Example - YouTube",
    metricTexts: ["9.2K subscribers"],
  };

  // Act
  const parsed = parseYoutubePublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.subscribersCount, 9200);
  assert.equal(parsed.subscribersCountRaw, "9.2K subscribers");
  assert.deepEqual(parsed.placeholderSignals, []);
});

test("flags unavailable YouTube channel pages", () => {
  // Arrange
  const snapshot = {
    currentUrl: "https://www.youtube.com/@missing/about",
    title: "404 Not Found - YouTube",
    bodyText: "This channel does not exist.",
  };

  // Act
  const placeholderSignals = detectYoutubePublicBrowserPlaceholderSignals(snapshot);
  const parsed = parseYoutubePublicProfileMetrics(snapshot);

  // Assert
  assert.deepEqual(placeholderSignals, ["unavailable_page"]);
  assert.deepEqual(parsed.placeholderSignals, placeholderSignals);
  assert.equal(parsed.subscribersCount, undefined);
});

test("reads the channel header's accessible subscriber label ahead of featured channels", () => {
  // Arrange
  const snippet = loadEmbeddedCode("browser/youtube/extract-public-profile-metrics.js");
  const context = {
    window: { location: { href: "https://www.youtube.com/@example" } },
    document: {
      title: "Example - YouTube",
      body: { innerText: "@example 651 49 Featured Channels Other 40.6K subscribers" },
      querySelectorAll: (selector: string) =>
        selector.includes("yt-page-header-view-model")
          ? [
              {
                innerText: "651\n49",
                getAttribute: (name: string) =>
                  name === "aria-label" ? "651 subscribers, 49 videos" : null,
              },
            ]
          : [{ textContent: "40.6K subscribers" }],
    },
  };

  // Act
  const snapshot = vm.runInNewContext(snippet, context);
  const parsed = parseYoutubePublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.subscribersCount, 651);
  assert.equal(parsed.subscribersCountRaw, "651 subscribers");
});

test("leaves the count missing when only a featured channel has a subscriber label", () => {
  // Arrange
  const snapshot = {
    bodyText: "@example 651 49 Featured Channels Other 40.6K subscribers",
    metricTexts: [],
  };

  // Act
  const parsed = parseYoutubePublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.subscribersCount, undefined);
});

test("normalizes spoken YouTube subscriber units for the shared audience parser", () => {
  // Arrange
  const snapshot = { metricTexts: ["40.6 thousand subscribers, 493 videos"] };

  // Act
  const parsed = parseYoutubePublicProfileMetrics(snapshot);

  // Assert
  assert.equal(parsed.subscribersCount, 40600);
  assert.equal(parsed.subscribersCountRaw, "40.6K subscribers");
});
