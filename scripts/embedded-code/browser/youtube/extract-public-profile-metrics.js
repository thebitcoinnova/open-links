(() => {
  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  const metadata = "yt-page-header-view-model yt-content-metadata-view-model";
  const selectors = [
    `${metadata} [aria-label]`,
    metadata,
    "ytd-c4-tabbed-header-renderer #subscriber-count",
  ];
  const metricTexts = new Set();

  // Compact headers label subscriber and video counts only for accessibility.
  for (const node of document.querySelectorAll(selectors.join(","))) {
    for (const value of [node.getAttribute("aria-label"), node.innerText]) {
      if (value && /\bsubscribers?\b/i.test(value)) {
        metricTexts.add(normalize(value));
      }
    }
  }

  return {
    currentUrl: window.location.href,
    title: document.title,
    bodyText: normalize(document.body?.innerText || ""),
    metricTexts: [...metricTexts],
  };
})();
