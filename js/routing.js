// Baseline 2025
const SLIDES_URL_PATTERN = new URLPattern({ pathname: "/slides/:id" });

export function scrollToSlideFromURL(url, smooth = false) {
  if (SLIDES_URL_PATTERN.test(url)) {
    const match = SLIDES_URL_PATTERN.exec(url);
    const slideId = match.pathname.groups.id;
    const slide = document.querySelector(`.slide:nth-of-type(${slideId})`);
    slide?.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
    requestAnimationFrame(() => slide?.focus({ preventScroll: true }));
  }
}

// Limited (Chrome)
navigation.addEventListener("navigate", (navigateEvent) => {
  if (shouldNotIntercept(navigateEvent)) return;
  const url = new URL(navigateEvent.destination.url);

  if (url.pathname.startsWith("/slides/")) {
    navigateEvent.intercept({
      async handler() {
        if (navigateEvent.navigationType !== "replace") {
          scrollToSlideFromURL(navigateEvent.destination.url, true);
        }
      },
    });
  }
});
function shouldNotIntercept(navigationEvent) {
  return (
    !navigationEvent.canIntercept ||
    // If this is just a hashChange,
    // just let the browser handle scrolling to the content.
    navigationEvent.hashChange ||
    // If this is a download,
    // let the browser perform the download.
    navigationEvent.downloadRequest ||
    // If this is a form submission,
    // let that go to the server.
    navigationEvent.formData
  );
}
