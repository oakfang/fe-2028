const dateFormatter = new Intl.DateTimeFormat(navigator.language, {
  dateStyle: "medium",
  timeStyle: "short",
});
const chatWS = new WebSocket("/sub/chat");
const votesWS = new WebSocket("/sub/votes");
const votesMap = { votes: new Map(), total: 0 };

export const app = {
  get username() {
    return document.cookie.match(/(?:^| )username=(\w+)/)?.at(1);
  },
  get didVote() {
    return !!document.cookie.match(/(?:^| )voted=(\w+)/)?.at(1);
  },
  formSubmissions: document.when("submit").map((event) => {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    if (event.submitter?.name) {
      formData.append(event.submitter.name, event.submitter.value);
    }
    const payload = Object.fromEntries(formData.entries());
    form.reset();
    return {
      payload,
      endpoint: form.dataset.endpoint,
    };
  }),
  toggleVoteScreen() {
    const slide = document.getElementById("poll-slide");
    slide.querySelectorAll("ul").forEach((list) => {
      list.hidden = !list.hidden;
    });
  },
  votes$: votesWS.when("message").map(({ data }) => {
    const { vote } = JSON.parse(data);
    votesMap.votes.set(vote, (votesMap.votes.get(vote) ?? 0) + 1);
    votesMap.total++;
    return votesMap;
  }),
  messages$: chatWS
    .when("message")
    .map(({ data }) => createMessage(JSON.parse(data))),
};

function createMessage({ content, username, timestamp }) {
  const msg = document.createElement("li");

  msg.classList.add("message");
  msg.dataset.variant = username === app.username ? "local" : "remote";
  msg.appendChild(
    Object.assign(document.createElement("p"), {
      textContent: username,
    }),
  );
  msg.appendChild(
    Object.assign(document.createElement("p"), {
      textContent: content,
    }),
  );
  const tooltip = Object.assign(document.createElement("p"), {
    textContent: `Sent @ ${dateFormatter.format(new Date(timestamp))}`,
    popover: "hint",
  });
  msg.appendChild(tooltip);
  msg.addEventListener("pointerenter", () =>
    tooltip.showPopover({ source: msg }),
  );
  msg.addEventListener("pointerleave", () => tooltip.hidePopover());
  return msg;
}
