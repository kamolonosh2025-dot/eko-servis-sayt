#!/bin/sh
# Har bir o'zgarishdan keyin, commit'dan oldin ishga tushiriladi: ./versiya.sh
# Fayllarga yangi raqam qo'yiladi, brauzer eski va yangi fayllarni aralashtirib ochmaydi.
v=$(date -u +%y%m%d%H%M)
sed -i -E "s/(href|src)=\"([a-z0-9-]+\.(js|css|webp|png))(\?v=[0-9]+)?\"/\1=\"\2?v=$v\"/g" index.html masul.html
sed -i -E "s/(from |import\()'(\.\/[a-z]+\.js)(\?v=[0-9]+)?'/\1'\2?v=$v'/g" app.js masul.js common.js
sed -i -E "s/url\(([a-z]+\.svg)(\?v=[0-9]+)?\)/url(\1?v=$v)/g" style.css
sed -i -E "s/^const CACHE = .*/const CACHE = 'eko-$v';/" sw.js
