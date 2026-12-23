#!/bin/sh
# Har bir o'zgarishdan keyin, commit'dan oldin ishga tushiriladi: ./versiya.sh
# Fayllarga yangi raqam qo'yiladi, brauzer eski va yangi fayllarni aralashtirib ochmaydi.
v=$(date -u +%y%m%d%H%M%S)
sed -i -E "s/(href|src|data-uy|data-moshina|data-katta)=\"([a-z0-9-]+\.(js|css|webp|png|svg))(\?v=[0-9]+)?\"/\1=\"\2?v=$v\"/g" index.html masul.html
sed -i -E "s/(from |import\()'(\.\/[a-z]+\.js)(\?v=[0-9]+)?'/\1'\2?v=$v'/g" app.js masul.js common.js sahna.js narx.js intro.js
sed -i -E "s/url\(([a-z]+\.svg)(\?v=[0-9]+)?\)/url(\1?v=$v)/g" style.css
sed -i -E "s/^const CACHE = .*/const CACHE = 'eko-$v';/" sw.js
sed -i -E "s/data-versiya=\"[0-9]+\"/data-versiya=\"$v\"/" index.html masul.html
sed -i -E "s/(id=\"sana\">)[^<]*/\1$(TZ=Asia/Tashkent date '+%d.%m.%Y, %H:%M')/" index.html
echo "{\"versiya\":\"$v\"}" > versiya.json
