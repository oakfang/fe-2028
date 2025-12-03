// import index from "./index.html";
import {
  animals,
  adjectives,
  uniqueNamesGenerator,
} from "unique-names-generator";

const USERNAME = "username";
const VOTING_STATE = "voted";
const CHAT_CHANNEL = "chat";
const VOTE_CHANNEL = "votes";

interface ChatMessage {
  username: string;
  content: string;
  timestamp: number;
}

const getUsername = () =>
  uniqueNamesGenerator({
    dictionaries: [adjectives, animals],
    length: 2,
  });

const server = Bun.serve({
  routes: {
    "/": () => new Response(Bun.file("./index.html")),
    "/slides/:id": () => new Response(Bun.file("./index.html")),
    "/vote": {
      async POST(req) {
        if (req.cookies.has(VOTING_STATE)) {
          return new Response("Forbidden", { status: 403 });
        }
        req.cookies.set(VOTING_STATE, "true");
        const { vote } = (await req.json()) as { vote: string };
        server.publish(VOTE_CHANNEL, JSON.stringify({ vote }));
        return Response.json({ vote });
      },
    },
    "/messages": {
      async POST(req) {
        const { content } = (await req.json()) as { content: string };
        const username = req.cookies.get(USERNAME);
        if (!username) return new Response("Unauthorized", { status: 401 });
        const timestamp = Date.now();
        const msg = { content, username, timestamp } satisfies ChatMessage;
        server.publish(CHAT_CHANNEL, JSON.stringify(msg));
        return Response.json(msg);
      },
    },
  },
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/sub/")) {
      const [, , channel = CHAT_CHANNEL] = url.pathname.split("/");
      server.upgrade(req, { data: { channel } });
      return;
    }
    const cookies = new Bun.CookieMap(req.headers.get("Cookie") ?? undefined);
    if (!cookies.has(USERNAME)) {
      cookies.set(USERNAME, getUsername());
    }
    if (url.pathname.startsWith("/js/") || url.pathname.startsWith("/css/")) {
      return new Response(Bun.file(`.${url.pathname}`));
    }
    return new Response("Not found", {
      status: 404,
      headers: {
        "Set-Cookie": cookies.toSetCookieHeaders().join(", "),
      },
    });
  },
  websocket: {
    data: {} as { channel: string },
    open(ws) {
      ws.subscribe(ws.data.channel);
    },
    close(ws) {
      ws.unsubscribe(ws.data.channel);
    },
    message() {},
  },
});
