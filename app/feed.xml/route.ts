import { getAllArticleMeta } from "@/lib/mdx";
import { RSS_CACHE_CONTROL, RSS_CONTENT_TYPE, mainFeed } from "@/lib/rss";


export function GET() {
  return new Response(mainFeed(getAllArticleMeta()), {
    headers: {
      "Content-Type": RSS_CONTENT_TYPE,
      "Cache-Control": RSS_CACHE_CONTROL,
    },
  });
}
