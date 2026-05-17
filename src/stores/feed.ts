import { defineStore } from "pinia";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";

const FEED_LIST_URL =
  "https://gist.githubusercontent.com/emschwartz/e6d2bf860ccc367fe37ff953ba6de66b/raw/hn-popular-blogs-2025.opml";

export type Article = {
  id: number;
  title: string;
  titleZh?: string;
  timestamp: string;
  excerpt: string;
  content: string;
  link: string;
};

function stripHtml(text: string) {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function formatTimestamp(rawValue: string) {
  const date = new Date(rawValue);

  if (Number.isNaN(date.getTime())) {
    return rawValue || "Fresh pull";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export async function translateText(text: string) {
  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`,
    );
    const data = (await response.json()) as {
      responseData?: {
        translatedText?: string;
      };
    };
    const translatedText = data.responseData?.translatedText?.trim() || "";

    if (translatedText.includes("MYMEMORY WARNING")) {
      return "[ API 限流：今日免费翻译额度已耗尽 ]";
    }

    return translatedText;
  } catch {
    return "";
  }
}

export const useFeedStore = defineStore("feed", {
  state: () => ({
    currentArticle: null as Article | null,
    feedUrls: [] as string[],
    articles: [] as Article[],
    readIds: JSON.parse(localStorage.getItem("tide_read_ids") || "[]") as string[],
    isLoading: false,
  }),
  actions: {
    selectArticle(id: number) {
      const article = this.articles.find((entry) => entry.id === id) ?? null;
      this.currentArticle = article;

      const readId = String(id);

      if (!this.readIds.includes(readId)) {
        this.readIds.push(readId);
        localStorage.setItem("tide_read_ids", JSON.stringify(this.readIds));
      }
    },

    clearStream() {
      this.articles = [];
      this.currentArticle = null;
    },

    async fetchRealArticles() {
      const targetUrls = this.feedUrls.slice(0, 5);
      this.clearStream();

      let nextId = 1;

      for (const url of targetUrls) {
        try {
          const response = await tauriFetch(url, {
            method: "GET",
          });
          const xmlText = await response.text();
          const doc = new DOMParser().parseFromString(xmlText, "text/xml");
          const nodes = [
            ...Array.from(doc.querySelectorAll("item")),
            ...Array.from(doc.querySelectorAll("entry")),
          ];

          const parsedArticles = await Promise.all(
            nodes.map(async (node) => {
              const title =
                node.querySelector("title")?.textContent?.trim() || "Untitled article";
              const linkNode = node.querySelector("link");
              const link =
                linkNode?.getAttribute("href")?.trim() ||
                linkNode?.textContent?.trim() ||
                "";
              const content =
                node.querySelector("content\\:encoded")?.textContent?.trim() ||
                node.querySelector("content")?.textContent?.trim() ||
                node.querySelector("description")?.textContent?.trim() ||
                node.querySelector("summary")?.textContent?.trim() ||
                "";
              const excerptSource =
                node.querySelector("description")?.textContent?.trim() ||
                node.querySelector("summary")?.textContent?.trim() ||
                content;
              const excerpt = stripHtml(excerptSource).slice(0, 220);
              const rawTimestamp =
                node.querySelector("pubDate")?.textContent?.trim() ||
                node.querySelector("published")?.textContent?.trim() ||
                node.querySelector("updated")?.textContent?.trim() ||
                "Fresh pull";
              const timestamp = formatTimestamp(rawTimestamp);

              if (!title || !excerpt || !content) {
                return null;
              }

              const article: Article = {
                id: nextId++,
                title,
                timestamp,
                excerpt,
                content,
                link,
              };

              return article;
            }),
          );

          const validArticles = parsedArticles.filter(
            (article): article is Article => article !== null,
          );

          this.articles.push(...validArticles);

          if (!this.currentArticle && this.articles.length > 0) {
            this.currentArticle = this.articles[0];
          }
        } catch (error) {
          console.error("🔥 Tide Telemetry - Feed Parse Error:", url, error);
        }
      }
    },

    async fetchFeedList() {
      this.isLoading = true;

      try {
        const response = await tauriFetch(FEED_LIST_URL, {
          method: "GET",
        });
        const text = await response.text();
        console.log("🌊 Tide Telemetry - Raw text length:", text.length);

        const matches = [...text.matchAll(/xmlUrl=\"([^\"]+)\"/g)];
        const urls = matches.map((match) => match[1]);
        console.log("🌊 Tide Telemetry - Valid RSS Feeds:", urls.length);

        this.feedUrls = [...new Set(urls)];
        await this.fetchRealArticles();
      } catch (error) {
        console.error("🔥 Tide Telemetry - Fetch Error:", error);
        this.feedUrls = [];
        this.clearStream();
      } finally {
        this.isLoading = false;
      }
    },
  },
});
