import { scrollToSlideFromURL } from "routing";
import { presentation } from "presentation";
import { app } from "app";

scrollToSlideFromURL(location.href);
presentation.root.classList.remove("loading");

// Baseline 2022
presentation.root.addEventListener("scrollsnapchange", () => {
  presentation.goToSlide(presentation.currentSlideId, true);
});

// Limited
const shortcuts = document.when("keydown").map((event) => ({
  key: event.key,
  modifiers: {
    meta: event.metaKey,
    short: event.shiftKey,
    ctrl: event.ctrlKey,
    alt: event.altKey,
  },
}));

shortcuts
  .filter(
    () =>
      document.activeElement === presentation.root ||
      document.activeElement.classList.contains("slide"),
  )
  .subscribe(({ key }) => {
    switch (key) {
      case " ": {
        return presentation.goToNextSlide();
      }
    }
  });
shortcuts
  .filter(() => document.activeElement?.form)
  .subscribe((shortcut) => {
    switch (shortcut.key) {
      case "Enter": {
        if (shortcut.modifiers.meta || shortcut.modifiers.ctrl) {
          document.activeElement.form.requestSubmit();
        }
        return;
      }
    }
  });

if (app.didVote) {
  app.toggleVoteScreen();
}

app.formSubmissions.subscribe(({ endpoint, payload }) => {
  fetch(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (endpoint.endsWith("vote")) {
    app.toggleVoteScreen();
  }
});
app.votes$.subscribe(({ votes, total }) => {
  for (let [voteId, voteCount] of votes.entries()) {
    document.getElementById(voteId).value = (voteCount / total) * 100;
  }
  const list = document
    .getElementById("poll-slide")
    .querySelector("ul:has(progress)");
  const sorted = Array.from(list.children).toSorted(
    (a, b) =>
      b.querySelector("progress").value - a.querySelector("progress").value,
  );
  document.startViewTransition(() => {
    sorted.forEach((li, idx) => {
      li.style.order = idx + 1;
    });
  });
});
app.messages$.subscribe((msg) => {
  document.getElementById("messages").appendChild(msg);
  msg.scrollIntoView();
});
