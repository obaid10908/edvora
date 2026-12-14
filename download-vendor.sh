#!/bin/sh
# ينزّل GSAP وScrollTrigger وLenis إلى js/vendor (يلزم اتصال بالإنترنت مرة واحدة)
cd "$(dirname "$0")/js/vendor" || exit 1
curl -fL -o gsap.min.js https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js
curl -fL -o ScrollTrigger.min.js https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js
curl -fL -o lenis.min.js https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js
echo "تم. أعد تحميل الموقع."
