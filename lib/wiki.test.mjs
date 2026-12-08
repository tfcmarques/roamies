import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { articleUrl, lookUp, nameMatch, nothingFound, photoUrl, reviewsUrl } from "./wiki.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
/** Answers Wikimedia queries in order; records the hosts asked. */
function answer(...responses) {
  const hosts = [];
  globalThis.fetch = async (url) => {
    hosts.push(new URL(url).host);
    const pages = responses.shift();
    return typeof pages === "number"
      ? { ok: false, status: pages }
      : { ok: true, json: async () => ({ query: { pages: Object.assign({}, pages) } }) };
  };
  return hosts;
}
const photo = (title, over = {}) => ({
  title: `File:${title}`,
  index: 1,
  imageinfo: [
    {
      mime: "image/jpeg",
      extmetadata: { Artist: { value: '<a href="//x">Jo &amp; Co</a>' }, LicenseShortName: { value: "CC BY-SA 4.0" } },
      ...over,
    },
  ],
});
const pin = { name: "Senso-ji", lat: 35.7, lng: 139.8 };

test("nameMatch accepts the same place and rejects neighbors", () => {
  assert.equal(nameMatch("Senso-ji", "Sensō-ji"), 2);
  assert.equal(nameMatch("Liberdade Square", "Liberdade Square (Porto)"), 2);
  assert.equal(nameMatch("Livraria Lello e Irmão", "Livraria Lello"), 1);
  assert.equal(nameMatch("Shibuya Crossing", "Shibuya Scramble Crossing"), 1);
  assert.equal(nameMatch("Tsukiji", "Tsukiji Hongan-ji"), 0);
  assert.equal(nameMatch("Ueno Park", "Ueno"), 0);
  assert.equal(nameMatch("Café Majestic", "Rivoli Theatre"), 0);
  assert.equal(nameMatch("", "Anything"), 0);
  assert.equal(nameMatch("東京タワー", "東京タワー"), 2);
});

test("finds the article, its photo and the credit", async () => {
  answer(
    [
      { title: "Hozomon", index: 1, extract: "Gate.", pageimage: "Gate.jpg" },
      { title: "Sensō-ji", index: 2, extract: "A temple.", pageimage: "Senso.jpg" },
    ],
    [photo("Senso.jpg")],
  );
  assert.deepEqual(await lookUp(pin), {
    wiki_title: "Sensō-ji",
    wiki_about: "A temple.",
    wiki_file: "Senso.jpg",
    wiki_credit: "Jo & Co, CC BY-SA 4.0",
  });
});

test("an exact name beats a closer partial one", async () => {
  answer([
    { title: "Time Out Market Lisboa Annex", index: 1 },
    { title: "Time Out Market", index: 2 },
  ], []);
  assert.equal((await lookUp({ ...pin, name: "Time Out Market" })).wiki_title, "Time Out Market");
});

test("without an article it tries Commons, and nothing found is a valid answer", async () => {
  const hosts = answer([{ title: "Rivoli Theatre", index: 1, pageimage: "R.jpg" }], []);
  assert.deepEqual(await lookUp({ ...pin, name: "Café Majestic" }), nothingFound);
  assert.deepEqual(hosts, ["en.wikipedia.org", "commons.wikimedia.org"]);
});

test("files that aren't photos, or aren't on Commons, are skipped", async () => {
  answer([{ title: "Sensō-ji", index: 1, pageimage: "Logo.svg" }], [photo("Logo.svg", { mime: "image/svg+xml" })]);
  assert.equal((await lookUp(pin)).wiki_file, null);
  answer([{ title: "Sensō-ji", index: 1, pageimage: "Local.jpg" }], [{ title: "File:Local.jpg", missing: "" }]);
  assert.equal((await lookUp(pin)).wiki_file, null);
});

test("too many requests throws, so it can be tried again", async () => {
  answer(429);
  await assert.rejects(lookUp(pin), /429/);
});

test("URLs always point at Wikimedia", () => {
  assert.equal(new URL(photoUrl("../../evil?x=#")).host, "commons.wikimedia.org");
  assert.equal(new URL(articleUrl("//evil.test/")).host, "en.wikipedia.org");
});

test("reviews open a Google search for the place and city", () => {
  const url = new URL(reviewsUrl("Café & Co", "Porto"));
  assert.equal(url.host, "www.google.com");
  assert.equal(url.searchParams.get("q"), "Café & Co Porto reviews");
});
