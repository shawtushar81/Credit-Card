# Search Engine Verification & Monitoring Guide (`cashbackcreditcard.in`)

This guide explains how to connect the live static website to **Google Search Console** and **Bing Webmaster Tools** after uploading `frontend/out/` to Hostinger `public_html`.

---

## 1. Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console) and add a **Domain property** for `cashbackcreditcard.in` (preferred — covers `https://`, `http://`, and `www`).
2. Copy the provided DNS `TXT` record and add it in **Hostinger hPanel → Domains → DNS / Nameservers**.
3. Wait a few minutes and click **Verify**.
4. In the left menu, open **Sitemaps** and submit:
   ```text
   https://cashbackcreditcard.in/sitemap.xml
   ```
5. Use **URL Inspection** to check:
   - `https://cashbackcreditcard.in/`
   - `https://cashbackcreditcard.in/cards/`
   - `https://cashbackcreditcard.in/best-credit-cards/cashback/`
   - `https://cashbackcreditcard.in/guides/cashback-caps-explained/`
6. Monitor **Experience → Core Web Vitals** and **Indexing → Pages** after Google crawls the site.

---

## 2. Bing Webmaster Tools

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. Choose **Import from Google Search Console** (fastest) or add `https://cashbackcreditcard.in/` manually via DNS/XML verification.
3. Submit the sitemap:
   ```text
   https://cashbackcreditcard.in/sitemap.xml
   ```

---

## 3. Verification Checklist (After Live Upload)

- Confirm `https://cashbackcreditcard.in/robots.txt` returns `200 OK` and points to `sitemap.xml`.
- Confirm `https://cashbackcreditcard.in/sitemap.xml` returns `200 OK` with trailing-slash canonical URLs and excludes `/search/` and unpublished drafts.
- Confirm `/best-credit-cards/cashback/`, `/cards/sbi-cashback/`, and `/guides/cashback-caps-explained/` return `200 OK`.
- Run **Google Rich Results Test** and **PageSpeed Insights** on the live HTTPS URL to collect real field/lab Core Web Vitals (`LCP`, `INP`, `CLS`).
