// Photos and short descriptions from Wikipedia and Wikimedia Commons: free, no key. Looked up once
// per pin by its owner's browser, then saved on the pin.

/** What gets saved on a pin. Names only: URLs are built below. */
export type WikiInfo = {
  wiki_title: string | null;
  wiki_about: string | null;
  wiki_file: string | null;
  wiki_credit: string | null;
};

export const nothingFound: WikiInfo = {
  wiki_title: null,
  wiki_about: null,
  wiki_file: null,
  wiki_credit: null,
};

export const photoUrl = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=640`;
export const photoPage = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
export const articleUrl = (title: string) =>
  `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`;
export const reviewsUrl = (name: string, city: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(`${name} ${city} reviews`)}`;

const words = (text: string) =>
  text
    .replace(/\(.*?\)/g, "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/**
 * 2 for the same name, 1 when one name contains the other, 0 otherwise. A single shared word is
 * not enough: "Tsukiji" is not "Tsukiji Hongan-ji", and "Ueno" is not "Ueno Park".
 */
export function nameMatch(a: string, b: string): 0 | 1 | 2 {
  const [short, long] = [words(a), words(b)].sort((x, y) => x.length - y.length);
  if (!short.length) return 0;
  if (short.join() === long.join()) return 2;
  return short.length > 1 && short.every((word) => long.includes(word)) ? 1 : 0;
}

type Page = {
  title: string;
  index: number;
  extract?: string;
  pageimage?: string;
  imageinfo?: { mime: string; extmetadata?: Record<string, { value: string }> }[];
};

async function query(site: string, params: Record<string, string>): Promise<Page[]> {
  const search = new URLSearchParams({ action: "query", format: "json", origin: "*", ...params });
  const response = await fetch(`https://${site}/w/api.php?${search}`);
  if (!response.ok) throw new Error(`${site} answered ${response.status}`);
  const { query, error } = await response.json();
  if (error) throw new Error(`${site}: ${error.code}`);
  return Object.values<Page>(query?.pages ?? {}).sort((a, b) => a.index - b.index);
}

const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/** A Commons photo's file name and credit, or null if it isn't a photo there. */
function toPhoto(page: Page | undefined): Pick<WikiInfo, "wiki_file" | "wiki_credit"> | null {
  const info = page?.imageinfo?.[0];
  if (!page || !info || !["image/jpeg", "image/png", "image/webp"].includes(info.mime)) return null;
  const meta = (key: string) => plain(info.extmetadata?.[key]?.value ?? "");
  const credit = [meta("Artist") || "Unknown author", meta("LicenseShortName")].filter(Boolean).join(", ");
  return { wiki_file: page.title.replace(/^File:/, "").slice(0, 250), wiki_credit: credit.slice(0, 200) };
}

const imageInfo = { prop: "imageinfo", iiprop: "mime|extmetadata" };

/** Throws when Wikimedia doesn't answer, so the pin can be tried again later. */
export async function lookUp(pin: { name: string; lat: number; lng: number }): Promise<WikiInfo> {
  const nearby = await query("en.wikipedia.org", {
    generator: "geosearch",
    ggscoord: `${pin.lat}|${pin.lng}`,
    ggsradius: "1000",
    ggslimit: "20",
    prop: "extracts|pageimages",
    piprop: "name",
    pilimit: "20",
    exintro: "1",
    explaintext: "1",
    exsentences: "2",
    exlimit: "20",
  });
  const article = nearby
    .map((page) => ({ page, match: nameMatch(pin.name, page.title) }))
    .filter(({ match }) => match > 0)
    .sort((a, b) => b.match - a.match || a.page.index - b.page.index)[0]?.page;

  const photo = article?.pageimage
    ? toPhoto(
        (await query("commons.wikimedia.org", { titles: `File:${article.pageimage}`, ...imageInfo }))[0],
      )
    : // no article with a photo: a Commons photo that names the place and was taken there
      toPhoto(
        (
          await query("commons.wikimedia.org", {
            generator: "search",
            gsrsearch: `intitle:"${pin.name.replace(/"/g, "")}" filetype:bitmap nearcoord:500m,${pin.lat},${pin.lng}`,
            gsrnamespace: "6",
            gsrlimit: "1",
            ...imageInfo,
          })
        )[0],
      );

  return {
    ...nothingFound,
    ...(article && {
      wiki_title: article.title.slice(0, 200),
      wiki_about: article.extract?.trim().slice(0, 600) || null,
    }),
    ...photo,
  };
}
