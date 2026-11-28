#!/usr/bin/env node
// Submits every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver…).
// Google does not use IndexNow — for Google, submit the sitemap in Search Console.
//
// Run after each deploy:   node scripts/indexnow.mjs
// Only specific URLs:      node scripts/indexnow.mjs https://www.oncolifeindia.com/product/foo ...
//
// The key file public/d481ed3b14c4e80313cc901614cdf659.txt must be live at the site root for submissions to be accepted.

const SITE = "https://www.oncolifeindia.com";
const KEY = "d481ed3b14c4e80313cc901614cdf659";

async function sitemapUrls() {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
}

const urls = process.argv.length > 2 ? process.argv.slice(2) : await sitemapUrls();
if (!urls.length) {
  console.error("No URLs found — is the sitemap live?");
  process.exit(1);
}

// IndexNow accepts up to 10,000 URLs per request.
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: batch }),
  });
  console.log(`Submitted ${batch.length} URLs → HTTP ${res.status} ${res.statusText}`);
}
