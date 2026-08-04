import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const HOST = 'www.krynntools.online';
const KEY = 'e5672a91b48f4306a48912d76b1f2026';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

async function pingIndexNow() {
  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    console.log('⚠️ sitemap.xml not found, skipping IndexNow ping');
    return;
  }

  const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
  const urls: string[] = [];
  const matches = sitemapXml.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g);
  for (const match of matches) {
    urls.push(match[1]);
  }

  if (urls.length === 0) {
    console.log('⚠️ No URLs found in sitemap.xml for IndexNow');
    return;
  }

  console.log(`📡 Pinging IndexNow API with ${urls.length} URLs...`);

  const payload = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls.slice(0, 10000), // Max 10k URLs per request
  });

  const options = {
    hostname: 'api.indexnow.org',
    port: 443,
    path: '/indexnow',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
    },
  };

  const req = https.request(options, (res) => {
    console.log(`✓ IndexNow API response status: ${res.statusCode}`);
  });

  req.on('error', (error) => {
    console.log(`⚠️ IndexNow ping failed (non-blocking): ${error.message}`);
  });

  req.write(payload);
  req.end();
}

pingIndexNow();
