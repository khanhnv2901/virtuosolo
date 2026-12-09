// Máy chủ tĩnh không có rewrite (vd. GitHub Pages): sao chép index.html → 404.html để deep link vẫn nạp được SPA.
import { copyFileSync } from 'node:fs'
copyFileSync('dist/index.html', 'dist/404.html')
console.log('dist/404.html đã tạo')
