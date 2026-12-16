import { createFileRoute } from "@tanstack/react-router";
import { getPublishedPosts } from "@/lib/content.functions";

const escapeXml = (s: string) => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export const Route = createFileRoute("/feed.xml")({
  server: { handlers: { GET: async () => {
    const posts = await getPublishedPosts();
    const items = posts.map(p => {
      const url = "https://www.promows.com/blog/" + encodeURIComponent(p.slug);
      const date = p.publishedAt.includes("T") ? "<pubDate>"+new Date(p.publishedAt).toUTCString()+"</pubDate>" : "";
      return "<item><title>"+escapeXml(p.title)+"</title><link>"+url+"</link><guid>"+url+"</guid>"+date+"<description>"+escapeXml(p.excerpt)+"</description></item>";
    }).join("");
    return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ProMows Field Notes</title><link>https://www.promows.com/blog</link><description>Lawn care and landscaping</description>'+items+'</channel></rss>', { headers: { "Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=60" } });
  } } }
});
