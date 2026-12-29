/*
 * 멍옷장 서비스워커 (오프라인 캐시)
 * ------------------------------------------------------------
 * 앱을 처음 한 번 열면 www 안의 모든 파일(HTML·PNG 80장·아이콘)을
 * 폰(브라우저)에 저장해 두었다가, 인터넷이 없어도 앱이 열리게 합니다.
 *
 * ★ www 안의 파일을 고쳤을 때는 아래 CACHE_VERSION 의 숫자를
 *   'v1' → 'v2' → 'v3' 처럼 하나씩 올려 주세요. 그래야 폰에 저장된
 *   옛 버전 대신 새 버전을 다시 받아 갑니다.
 */
const CACHE_VERSION = 'v37';
const CACHE_NAME = 'mungotjang-' + CACHE_VERSION; // v37: 안드로이드 APK 네이티브 뒤로가기(@capacitor/app backButton) · 프리미엄 5종 고해상도 도트(골드 액자 투명 창 + 친구 집 펫 명화 prem-gold-frame-public.png) · 홈 골드 액자 탭 사진 넣기(나만 보기) · 열린 공원 q90/q100 반짝이·황금 아우라 강화

/* 처음 설치할 때 미리 저장할 파일 목록 (www 폴더 전체) */
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './ball-red.png',
  './bori-blink-raincoat-scarf.png',
  './bori-blink.png',
  './bori-combo-t01-h02-sniff.png',
  './bori-combo-t01-h02.png',
  './bori-sit-blink-raincoat-scarf.png',
  './bori-sit-raincoat-scarf.png',
  './bori-sit.png',
  './bori-sleep-raincoat-scarf.png',
  './bori-sleep.png',
  './bori-sniff-overalls-scarf.png',
  './bori-sniff-overalls.png',
  './bori-sniff-padding.png',
  './bori-sniff-raincoat-scarf.png',
  './bori-sniff-raincoat.png',
  './bori-sniff-scarf.png',
  './bori-sniff-vest-bandana.png',
  './bori-sniff-vest-scarf.png',
  './bori-sniff-vest.png',
  './bori-sniff-bandana.png',
  './bori-sniff.png',
  './bori-wear-bandana.png',
  './bori-wear-overalls-scarf.png',
  './bori-wear-overalls.png',
  './bori-wear-padding.png',
  './bori-wear-raincoat-scarf.png',
  './bori-wear-raincoat.png',
  './bori-wear-scarf.png',
  './bori-wear-vest-bandana.png',
  './bori-wear-vest-scarf.png',
  './bori-wear-vest.png',
  './boutique-sheet-bori.png',
  './boutique-sheet-cheese.png',
  './boutique-sheet-dubu.png',
  './boutique-sheet-kkami.png',
  './cheese-blink.png',
  './cheese-sleep.png',
  './cheese-sniff-raincoat.png',
  './cheese-sniff.png',
  './cheese-wear-bandana.png',
  './cheese-wear-overalls.png',
  './cheese-wear-padding.png',
  './cheese-wear-raincoat.png',
  './cheese-wear-scarf.png',
  './cheese-wear-vest.png',
  './decor-frame.png',
  './decor-lamp.png',
  './decor-plant.png',
  './dish-kibble.png',
  './dubu-blink.png',
  './dubu-sleep.png',
  './dubu-sniff-raincoat.png',
  './dubu-sniff.png',
  './dubu-wear-bandana.png',
  './dubu-wear-overalls.png',
  './dubu-wear-padding.png',
  './dubu-wear-raincoat.png',
  './dubu-wear-scarf.png',
  './dubu-wear-vest.png',
  './kkami-blink.png',
  './kkami-sleep-raincoat-scarf.png',
  './kkami-sleep.png',
  './kkami-sniff-raincoat-scarf.png',
  './kkami-sniff-raincoat.png',
  './kkami-sniff.png',
  './kkami-wear-bandana.png',
  './kkami-wear-overalls.png',
  './kkami-wear-padding.png',
  './kkami-wear-raincoat-scarf.png',
  './kkami-wear-raincoat.png',
  './kkami-wear-scarf.png',
  './kkami-wear-vest.png',
  './park-bg.png',
  './park-open-dawn.png',
  './park-open-day.png',
  './park-open-night.png',
  './pet-bori.png',
  './pet-cheese.png',
  './pet-dubu.png',
  './pet-kkami.png',
  './room-bg.png',
  './rug-mint.png',
  './rug-pink.png',
  './sniff-sheet-bori.png',
  './sniff-sheet-cheese.png',
  './sniff-sheet-dubu.png',
  './sniff-sheet-kkami.png',
  './sofa-mustard.png',
  './sofa-navy.png',
  './treat-snack.png',
  './items/furni-cattower.png',
  './items/furni-cushion.png',
  './items/furni-rattan.png',
  './items/furni-checkrug.png',
  './items/furni-bookshelf.png',
  './items/furni-moodlamp.png',
  './items/furni-table.png',
  './items/furni-tent.png',
  './items/furni-clock.png',
  './items/furni-famframe.png',
  './items/toy-duck.png',
  './items/toy-nose.png',
  './items/toy-feather.png',
  './items/toy-tug.png',
  './items/toy-tennis.png',
  './items/toy-carrot.png',
  './items/toy-laser.png',
  './items/gold-bobbin.png',
  './items/silver-bobbin.png',
  './items/prem-royal-sofa.png',
  './items/prem-chandelier.png',
  './items/prem-gold-frame.png',
  './items/prem-gold-frame-public.png',
  './items/prem-royal-cape.png',
  './audio/bgm-cozy.mp3',
];

/* 설치: 모든 파일을 캐시에 저장하고 바로 새 버전으로 전환
   ★ cache: 'reload' — GitHub Pages 의 HTTP 캐시(max-age=600)에 남은 옛 index.html 을 받아 오지 않고
     항상 네트워크에서 새 파일을 받아 새 버전 캐시를 채워요! */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

/* 활성화: 예전 버전 캐시(mungotjang-v3 등)는 지우기 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('mungotjang-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

/* 요청 처리: 캐시에 있으면 캐시에서 바로 응답(오프라인 OK),
   없으면 인터넷에서 받아와 캐시에 저장 */
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  // Firebase Auth(identitytoolkit.googleapis.com · securetoken.googleapis.com) / Firestore /
  // Google API 요청(firebase, firestore, googleapis.com, gstatic.com)은 서비스워커 캐시를
  // 거치지 않고 항상 네트워크로만 보내요! (로그인 토큰·실시간 연결은 절대 캐시하지 않아요)
  const hostAndPath = url.hostname + url.pathname;
  const NETWORK_ONLY_RE = /identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|firebase|firestore|googleapis\.com|gstatic\.com/i;
  if (NETWORK_ONLY_RE.test(hostAndPath) || NETWORK_ONLY_RE.test(request.url || '')) {
    return;   // respondWith를 하지 않아 브라우저가 네트워크로 직접 요청해요
  }

  if (url.origin !== self.location.origin) return;   // 그 밖의 외부 사이트 요청도 건드리지 않아요

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;

      return fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          if (request.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 504, statusText: 'Offline' });
        });
    })
  );
});
