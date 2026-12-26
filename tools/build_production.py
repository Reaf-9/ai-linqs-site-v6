#!/usr/bin/env python3
"""本番用の一式を書き出す（テスト版のファイルは変更しない）。

使い方:
  python3 tools/build_production.py <書き出し先フォルダ> [本番URL]
  例) python3 tools/build_production.py ~/Desktop/ai-linqs-production https://ai-linqs.com

やること:
  1. 本番に出す7ページだけを書き出す（旧案 top-a / top-c / top-v65 などは含めない。元ファイルは残る）
  2. noindex を外す、「テスト版」の印を外す
  3. SNS共有用の設定（OGP）を入れる
  4. 7ページから実際に使っている css / js / 画像だけを写す
本番URL・共有画像・説明文は田中様の確定待ち。確定するまで実行・公開しないこと。
"""
import os, re, shutil, sys

PAGES = ["index.html", "service.html", "price.html", "works.html", "about.html", "contact.html", "privacy.html"]
SITE_NAME = "AI Linqs（アイリンクス株式会社）"
OGP_IMAGE = "assets/ogp.jpg"

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    out = os.path.abspath(os.path.expanduser(sys.argv[1]))
    base = (sys.argv[2] if len(sys.argv) > 2 else "https://ai-linqs.com").rstrip("/")
    src = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if os.path.exists(out) and os.listdir(out):
        sys.exit(f"書き出し先が空ではありません: {out}")
    os.makedirs(out, exist_ok=True)
    used = {OGP_IMAGE}
    for page in PAGES:
        s = open(os.path.join(src, page), encoding="utf-8").read()
        s = s.replace('<meta name="robots" content="noindex,nofollow">\n', "")
        s = re.sub(r'<div class="test-badge"[^>]*>.*?</div>\n?', "", s, flags=re.S)
        title = re.search(r"<title>(.*?)</title>", s, re.S).group(1).strip()
        desc = re.search(r'<meta name="description" content="(.*?)">', s, re.S).group(1)
        url = base + "/" + ("" if page == "index.html" else page)
        og = "\n".join([
            f'<link rel="canonical" href="{url}">',
            f'<meta property="og:type" content="{"website" if page == "index.html" else "article"}">',
            f'<meta property="og:site_name" content="{SITE_NAME}">',
            f'<meta property="og:title" content="{title}">',
            f'<meta property="og:description" content="{desc}">',
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{base}/{OGP_IMAGE}">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta property="og:locale" content="ja_JP">',
            '<meta name="twitter:card" content="summary_large_image">',
        ])
        s = re.sub(r'(<meta name="description" content=".*?">\n)', lambda m: m.group(1) + og + "\n", s, count=1, flags=re.S)
        open(os.path.join(out, page), "w", encoding="utf-8").write(s)
        used |= set(re.findall(r'(?:src|href)="((?:assets|css|js)/[^"?#]+)', s))
    # css の中で使っている画像
    for f in sorted(p for p in used if p.endswith(".css")):
        css = open(os.path.join(src, f), encoding="utf-8").read()
        used |= {"assets/" + m for m in re.findall(r"url\(\.\./assets/([^)\"']+)\)", css)}
    for f in sorted(used):
        os.makedirs(os.path.dirname(os.path.join(out, f)), exist_ok=True)
        shutil.copy2(os.path.join(src, f), os.path.join(out, f))
    print(f"書き出し先: {out}\n本番URL: {base}\nページ: {len(PAGES)}　css/js/画像: {len(used)}")
    left = [p for p in PAGES if "noindex" in open(os.path.join(out, p), encoding="utf-8").read()]
    print("noindex が残っているページ:", left or "なし")

if __name__ == "__main__":
    main()
