import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders the three-day training review", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /FORM CHECK/);
  assert.match(html, /动作质量/);
  assert.match(html, /width=device-width/);
  assert.match(html, /点按放大/);
  assert.match(html, /07\.16/);
  assert.match(html, /07\.15/);
  assert.match(html, /07\.14/);
  assert.match(html, /俄罗斯转体/);
  assert.match(html, /对握引体/);
  assert.match(html, /罗马尼亚硬拉/);
});
