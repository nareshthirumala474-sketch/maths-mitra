# MATHS MITRA website – how to put it online

This folder is the complete website for **maths.nt-robotics.in**. Every QR code in the book opens a page here:

| QR code | Opens |
|---|---|
| Cover (master QR) | https://maths.nt-robotics.in/ |
| Book page 1 | https://maths.nt-robotics.in/page-01/ |
| … | … |
| Book page 31 | https://maths.nt-robotics.in/page-31/ |

## 1. Upload to GitHub (about 10 minutes, one time)
1. Sign in to GitHub as **nareshthirumala474-sketch**.
2. Create a new **public** repository named `maths-mitra`.
3. Click **Add file → Upload files** and drag in **everything inside this folder** (index.html, page-01 … page-31, assets, qr, library, qr-codes, 404.html, CNAME, .nojekyll). Then click **Commit changes**.
   - The hidden file `.nojekyll` may not drag in. If it's missing, use **Add file → Create new file**, name it `.nojekyll`, leave it empty and commit.
4. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. In the same page, type `maths.nt-robotics.in` in **Custom domain** and click **Save** (the `CNAME` file already contains it).

## 2. Point the subdomain to GitHub (DNS, one record)
Open the DNS settings where you bought **nt-robotics.in** (the same place where the Blogger records are). Add one record:

| Type | Host / Name | Value / Points to | TTL |
|---|---|---|---|
| CNAME | `maths` | `nareshthirumala474-sketch.github.io` | default |

Don't change the existing `www` record or the Blogger records. Your main site stays on Blogger.

## 3. Turn on HTTPS
DNS takes from a few minutes to a few hours. When GitHub Pages shows **"DNS check successful"**, tick **Enforce HTTPS**.

## 4. Test with a phone
Open the phone camera and scan the QR code on each page of the printed or PDF book. Every code should open its own page. The page **qr-codes/** on the website shows all 32 codes together, which makes testing quicker.

## Updating content later
Edit the HTML files and upload them again. The QR codes never change because the addresses stay the same.
