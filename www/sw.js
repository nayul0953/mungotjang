/*
 * 멍옷장 서비스워커 (오프라인 캐시)
 * ------------------------------------------------------------
 * 앱을 처음 한 번 열면 www 안의 모든 파일(HTML·PNG·아이콘)을
 * 폰(브라우저)에 저장해 두었다가, 인터넷이 없어도 앱이 열리게 합니다.
 *
 * ★ www 안의 파일을 고쳤을 때는 아래 CACHE_VERSION 의 숫자를
 *   'v1' → 'v2' → 'v3' 처럼 하나씩 올려 주세요. 그래야 폰에 저장된
 *   옛 버전 대신 새 버전을 다시 받아 갑니다.
 */
const CACHE_VERSION = 'v62m';   // v62m: 🐛 초반 5개 사냥터 전용 몹 11종(개미·방아깨비·클로버 애벌레·물방개·소금쟁이·물장군·노을 공작나비·노을 하늘소·사슴벌레·연꽃 사마귀·연꽃 비단벌레 히든) · 강함 3단계(비슷·좀 더 쎈·완전 쎈) · 몹 이름표 상시 표시 + 레벨 4색(흰·노랑·주황·빨강) · 도감 35종(12줄·3페이지) · 트로피 4종 추가
const CACHE_NAME = 'mungotjang-' + CACHE_VERSION; // v62i: 킁킁(sniff) 포즈에서 목 슬롯 전체(목도리·손수건·부티크 목 파츠) 숨김 — 모자·상의·신발 유지 // v62h: 🧦 부츠 달랑달랑 수정(waddle 잔존 규칙 제거·오버레이 자손 svg 애니메이션 차단) + 킁킁 얼굴 가림 수정(부티크 파츠 킁킁 시트 칸 클립 겹침·DIY 목도리 펫별 목 위치 변환·템플릿 앵커 재보정) // v62g: 🧦 DIY 부츠 2px 도트화(뽀글이 커프·발끝·밑창·원단 무늬/실색 스티치 셀 단위) + 걷기 행별 이동(다리 행 규칙 동기화) // v62: 🧦 DIY 신발 도안(아기 털부츠/니트 양말) + 원단·실 선택은 DIY 기본 7종만(부티크·보스 한정 고정 디자인) + 보스 HP ×2·리스폰 5분 + 보스 한정 이펙트 1인 1회 + 희귀 한정 옷장 삭제 허용 + eat 목도리 위치 수정 // v61: 🐾 2프레임 도트 걷기(4펫 다리 교차·몸통 bob·신발/악세사리 동기화·이동속도 비례 보폭속도, 홈·산책·열린공원·사냥터) // v60: 💊 사냥터 HP 회복 캡슐 알약(상점 600 은보빈 · 드랍 5/8/20% · 필드 복용 +2칸) · 체력 자연 회복(사냥터 안 5초마다 +0.1 · 밖 60초마다 +2) · 운영자 밸런스 설정 · ≡ 공지·이벤트 다시 보기 · 보스 드랍 낙엽/달빛 1종씩 · HUD 배지 360px 안으로 · 냄새 맡기 모자 유지 · 친구 집 놀러가기(펫 크기 통일·방문자 이름표=집 이름·DIY+부티크 전체 착장·배너 위치) · 옷장 코디 카드 세로 배치 · 고양이 외곽선 따뜻한 딥톤 · 부티크 시트 리컬러 즉시 반영 // v59: 😴 수면(sleep) 착장 슬롯 레이어 424장(sleep-outfit/ · 런타임 캐시) + 제작 완료 은보빈 보상 제거(팔 때만 돈 받기) + 결과 카드 예상 판매가 줄바꿈 수정 // v58: 🌳 열린 공원에선 산책 '발견!' 말풍선·간식 확률 이벤트 0(혼자 산책 전용) · 🦋 사냥터 필드 우상단 작은 반투명 아이콘 버튼 2개(🎒 가방 0/20 · 📖 도감 0/12 · 아래 큰 2버튼 제거 · 필드 터치와 안 겹침) · 사냥터 필드에선 우상단 플로팅 ☰ 숨겨 HUD(보호·공격 배지) 가림 0 · 💰 은보빈 현실 물가 개편(전부 ×100 · 간식 600~1,200 · 테라리움 3,000 · 도안 v57 가격 ×100 · 옷 판매 1,000~5,500 · 곤충만 ×50 100~550 · 세 자리 콤마 fmtBobbin) + 기존/신규 1회성 10,000 리셋 · ⚙️ 설정 패널 위·아래 잘림 수정(오버레이 스크롤 + safe-area 여백 · 11.5px 보조 설명) // v57: ✨ 보스 한정 이펙트 증정 안내 · 얼룩무늬 제거(단색+가슴/양말 2종 · 단색 자연 명암 복원 · 가슴 페더 확대) · 상의+목소품 겹침 합성 수정 · 튜토리얼 6단계 · 사냥터 지형(물·울타리·다리) 웨이포인트 길찾기 + 물가 스폰 금지 · 운영자 모드(비밀 코드+4자리 PIN) · 친구 집 놀러가기(두 펫 함께 놀기·방문 알림) · 일반 몹 HP 절반 + 🛡️ 배지/체력바 겹침 해소 · 도감 4줄 트로피(동·은·금·다이아) + 열린 공원 이름표 트로피 배지 // v56: 🫙 미니 유리병 테라리움(홈 전시·채집 가방 '전시') · ⚔️ 신발/발토시 공격력 + 사냥터 몹 HP 바(레벨 높을수록 단단) · 👑 보스몹(깊은 밤나무 숲·달빛 별자리 숲) + 한정 '발밑 바닥 반짝이' 이펙트 도안 4종(낙엽·달빛·별빛·은하수 · 이펙트 전용 슬롯 · 희귀 한정 판매 불가) · 🧵 박음질 '천 이동 감도'(아주 낮음/낮음/보통/높음) · 🎒 가방 가득 차도 사냥 계속 + 매 포획 경고 토스트(keep-all) · 😴 수면 자세에도 착용 의상·악세사리 · 옷장 '희귀 +X%p' 문구 숨김 · 🎨 파스텔 털색(핑크·민트·라벤더) 더스티/밀크 톤 + 외곽선 채도 상한 + 단색 입체감 복원 · 🌳 열린 공원 접속 배지 글자 아래로 · 💰 부티크 도안 100종 가격 ×3 × 레벨 가중치 · 🐾 산책 킁킁 발견 = 21% 간식(은보빈 지급 제거) // v55: 🩹 얼룩무늬(spots) 부드러운 저주파 그라데이션(2패스 블러 맵·넓은 smoothstep·얼굴 완화) · 스프라이트 고정 맵 정적 캐시 + 스튜디오 최신 선택(generation)만 렌더(스와치 조합 버벅임 수정) · 🦋 사냥터 곤충 최소 거리 분산 스폰(필드 아래쪽까지) · 무당벌레 자유 웨이포인트 기어다니기 · separation(따닥따닥 뭉침 방지) · 🏠 귀환 제거 + 나가기 확인 모달(하단 탭·뒤로가기) · 💰 상점 은보빈 품목 전체 1.5배 인상 · 무지(무늬 없음) 스와치 빗금·미리보기 직조 줄무늬 제거 · 박음질 점수 벌점 8.0/허용 1.2px · 도안 해금 레벨 종류별 골고루 재분배(Lv.1 4개) // v54: 🩹 패딩 점퍼 줄무늬 구멍 수정(petmasks wear 의상 제외·원단 마스크 고립 조각 정리) · 🎨 단색 매끈/얼룩무늬=털 하이라이트 · 설정 내 펫 꾸미기 진입점 제거 · 🧵 재봉 Lv.N 배지 // v53: 🎒 옷장에서도 채집 가방 열기·판매 — 필터 아래 채집 가방 바(🎒 채집 가방 x/20 · 팔면 +N 은보빈 · 열기 → 기존 채집 가방 시트 그대로 · 판매/닫기/사냥 복귀/옷장 진입 시 즉시 갱신) // v52: 🦋 사냥터 맵 목록 — 출현 곤충·희귀종·선공 몹 이름 칩 제거(미리 알 수 없게) · 3줄 컴팩트 카드(이모지+이름 / 판매·XP / Lv 배지+입장 ›) · 맵 설명문에서도 몹 이름 제거 // v51: 🦋 사냥터 v51 — 곤충 판매(가방 시트 종류별 묶음 · 항목별 팔기 · 전부 팔기 · sell 가격) · 잡을 때 은보빈 즉시 지급 제거(XP·가방·도감만) · 가방 귀환 후 유지 · 공격 모션(터치 → 뛰어가서 is-attack → 판정) · 사냥터 펫 48px · 상점 은보빈 품목 가격 ×1.5~1.7 인상(도안·원단·가구·장난감·간식·소모품) // v50: 🎨 펫 털색 리컬러 자연스러움(3×3 t 평활 · 펫별 t 앵커 · 목표 base 비례 대비 제한 · HSL 램프) · 가슴/양말 넓은 턱받이(stand·sit·sniff·sleep) + 더 부드러운 페더(rad 8~9 · 적분 이미지 O(1)) · petmasks 106장 재생성 · 사냥터 버그 수정(he-sprite display:block 로 곤충 보임 · hbi-ico inline-block · #hunt-scene 탭으로 펫 이동 · 사냥터 펫 88→64px) // v49: 🦋 사냥터 — 사냥 맵 4개(햇살 풀밭 Lv.1 · 개울가 수풀 Lv.10 · 노을 꽃언덕 Lv.25 · 깊은 밤나무 숲 Lv.40) · 채집/사냥 레벨 Lv.50(mungotjang_hunt_xp·dex·bag·map) · 곤충 10종(온순 7·선공 3) 탭 포획 · 곤충 도감 12칸 · 채집 가방 20칸 · 옷 능력치(보호·이동/회피·포획/희귀) · 피격/귀환 안전 · 가슴/양말(socks) 페더 더 완만하게(rad 6~7 · 0 에서 시작하는 power 곡선 · 털결 hash 노이즈 · 흰 털 원본 명암 살림 · blend kkami 0.88 등) // v48: 무늬 3종 — 줄무늬(stripe)·포인트(point)·삼색(calico) 제거(PET_PATTERNS · PET_PATTERN_DEFS · 랜덤 제외 · normalizePetLook solid 폴백 · 렌더 분기 정리) · 무늬 칩 3칸 가로 균등 그리드(repeat(3, 1fr)) · 밝기·채도 슬라이더 제거(brightness·saturation 항상 0 정규화) · 가슴/양말(socks) 경계 페더 rad 4~5 + smoothstep 감쇠 // v47: 펫별 맞춤 무늬(PET_PATTERN_PROFILES — 보리·까미·두부·치즈) · 부위별 G 인코딩(255 가슴 턱받이 · 200 발끝 양말 · 140 얼굴 · 110 귀 끝 · 80 꼬리 끝) · 줄무늬 펫별 각도·대비(치즈는 태비 각도) · 얼룩 크기·대비·위치 개체별 · 가슴/양말 페더 2~3px+원본 룩 결 · 포인트 부위별 세기 · 삼색 밝은/어두운 독립 패치 · petmasks 106장 재생성 // v46: 무대 미리보기 펫 크기 164→116px (스튜디오 무대 190px 안에 위아래 여유 · 좌우 화살표와 안 겹침 · .pet-stage-pet max-height/max-width 116px · 4펫 공통) // v45: 무늬·슬라이더 자연스러움 수정 — 줄무늬 사선/물결 밴드 · 가슴/양말 G 마스크 다듬기(가슴 앞쪽 작은 턱받이 + 발끝, 배 판 제거) · 8이웃 부드러운 경계(0.35~0.85) · 얼룩 가장자리/음영 감쇠 · 삼색 charcoal 0.42 · 밝기 ±0.11·채도 ×0.64~×1.22(l .09~.94 · s 바닥선 .08/.14~.86) · v44: 펫 커스터마이징 레퍼런스 레이아웃(4탭·무대·털 색상+밝기·채도 슬라이더·무늬 6종+무늬 색·랜덤 생성) · 무늬 부위 마스크(petmasks G 채널) · // v43-eye: v43 즉시 패치 — 눈색 선택 제거(털색·코색만 · 옛 eye 키 무시 · G 채널 리컬러 끔 · petmasks 마스크 유지) · v43: 4체형 펫 커스터마이징(털색·눈색·코색 · petmasks 마스크) · 도안 목록·옷장 카테고리 필터(전체·악세사리·옷·신발) · 열린 공원/옷장 광채 투명도 완화 · 무드 스탠드·책장 고해상도 도트 · 홈 바로 박음질 버튼 제거 · 홈 이름 팁 keep-all // v42: 차콜 무지 패딩 얼룩(패딩 마스크 반복 grow) 수정 · 옷장 카드 펫 착용 도트 미리보기 · 옷장 헤더 ☰ 겹침 수정 · 상점 카테고리(악세사리·옷·신발) · 카테고리별 q90/q100 광채(골드★·핑크♥·민트●) · 레벨업 축하 모달 · 레벨업 XP 곡선 상향 // v41: 핀+옷 엔젤링(sniff 오버레이 앵커) 수정 · 공원 아이템 획득 문구 4.2초 · 원단 무지(무늬 없음) 옵션 · 실 색 20종 · 소파 없으면 바닥/러그에서 자기 // v40: 회원 탈퇴(계정 삭제) · UGC 신고/차단(열린 공원 채팅·친구 집 방명록) · 개인정보처리방침 교체 // v39: 출시용 무료 모드 — 프리미엄(금보빈) 탭·금보빈 배지·충전 패키지(가격·결제 문구)·전용 상품 구매 UI·'출시 준비 중' 모달 숨김 (DEV_TEST_MODE=false · PREMIUM_SHOP_ENABLED=false)

/* 처음 설치할 때 미리 저장할 파일 목록 (www 폴더 전체) */
const PRECACHE_URLS = [
  './',
  './ball-red.png',
  './bori-blink-raincoat-scarf.png',
  './bori-blink.png',
  './bori-combo-t01-h02-sniff.png',
  './bori-combo-t01-h02.png',
  './bori-part-bandana.png',
  './bori-part-scarf.png',
  './bori-sit-blink-raincoat-scarf.png',
  './bori-sit-raincoat-scarf.png',
  './bori-sit.png',
  './bori-sleep-raincoat-scarf.png',
  './bori-sleep.png',
  './bori-sniff-bandana.png',
  './bori-sniff-overalls-bandana.png',
  './bori-sniff-overalls-scarf.png',
  './bori-sniff-overalls.png',
  './bori-sniff-padding-bandana.png',
  './bori-sniff-padding-scarf.png',
  './bori-sniff-padding.png',
  './bori-sniff-raincoat-bandana.png',
  './bori-sniff-raincoat-scarf.png',
  './bori-sniff-raincoat.png',
  './bori-sniff-scarf.png',
  './bori-sniff-vest-bandana.png',
  './bori-sniff-vest-scarf.png',
  './bori-sniff-vest.png',
  './bori-sniff.png',
  './bori-wear-bandana.png',
  './bori-wear-overalls-bandana.png',
  './bori-wear-overalls-scarf.png',
  './bori-wear-overalls.png',
  './bori-wear-padding-bandana.png',
  './bori-wear-padding-scarf.png',
  './bori-wear-padding.png',
  './bori-wear-raincoat-bandana.png',
  './bori-wear-raincoat-scarf.png',
  './bori-wear-raincoat.png',
  './bori-wear-scarf.png',
  './bori-wear-vest-bandana.png',
  './bori-wear-vest-scarf.png',
  './bori-wear-vest.png',
  './boutique-part-sheet-bori.png',
  './boutique-part-sheet-cheese.png',
  './boutique-part-sheet-dubu.png',
  './boutique-part-sheet-kkami.png',
  './boutique-sheet-bori.png',
  './boutique-sheet-cheese.png',
  './boutique-sheet-dubu.png',
  './boutique-sheet-kkami.png',
  './cheese-blink.png',
  './cheese-part-bandana.png',
  './cheese-part-scarf.png',
  './cheese-sleep.png',
  './cheese-sniff-raincoat.png',
  './cheese-sniff.png',
  './cheese-wear-bandana.png',
  './cheese-wear-overalls-bandana.png',
  './cheese-wear-overalls-scarf.png',
  './cheese-wear-overalls.png',
  './cheese-wear-padding-bandana.png',
  './cheese-wear-padding-scarf.png',
  './cheese-wear-padding.png',
  './cheese-wear-raincoat-bandana.png',
  './cheese-wear-raincoat-scarf.png',
  './cheese-wear-raincoat.png',
  './cheese-wear-scarf.png',
  './cheese-wear-vest-bandana.png',
  './cheese-wear-vest-scarf.png',
  './cheese-wear-vest.png',
  './decor-frame.png',
  './decor-lamp.png',
  './decor-plant.png',
  './dish-kibble.png',
  './dubu-blink.png',
  './dubu-part-bandana.png',
  './dubu-part-scarf.png',
  './dubu-sleep.png',
  './dubu-sniff-raincoat.png',
  './dubu-sniff.png',
  './dubu-wear-bandana.png',
  './dubu-wear-overalls-bandana.png',
  './dubu-wear-overalls-scarf.png',
  './dubu-wear-overalls.png',
  './dubu-wear-padding-bandana.png',
  './dubu-wear-padding-scarf.png',
  './dubu-wear-padding.png',
  './dubu-wear-raincoat-bandana.png',
  './dubu-wear-raincoat-scarf.png',
  './dubu-wear-raincoat.png',
  './dubu-wear-scarf.png',
  './dubu-wear-vest-bandana.png',
  './dubu-wear-vest-scarf.png',
  './dubu-wear-vest.png',
  './hunt-bg-meadow.jpg',
  './hunt-bg-clover.jpg',
  './hunt-bg-stream.jpg',
  './hunt-bg-pond.jpg',
  './hunt-bg-sunset.jpg',
  './hunt-bg-amber.jpg',
  './hunt-bg-night.jpg',
  './hunt-bg-star.jpg',
  './hunt-bg-snowfield.jpg',
  './hunt-bg-beach.jpg',
  './hunt-bg-skyisland.jpg',
  './hunt-bg-desert.jpg',
  './hunt-bug-angry_bee.png',
  './hunt-bug-blue_dragonfly.png',
  './hunt-bug-chestnut_burr.png',
  './hunt-bug-firefly.png',
  './hunt-bug-flower_beetle.png',
  './hunt-bug-ladybug.png',
  './hunt-bug-moon_moth.png',
  './hunt-bug-rhino_beetle.png',
  './hunt-bug-white_butterfly.png',
  './hunt-bug-yellow_butterfly.png',
  './hunt-bug-golden_scorpion.png',
  './hunt-bug-mummy.png',
  './hunt-bug-desert_fox.png',
  './hunt-bug-angry_crab.png',
  './hunt-bug-starfish.png',
  './hunt-bug-hermit_crab.png',
  './hunt-bug-cloud_sheep.png',
  './hunt-bug-rainbow_bird.png',
  './hunt-bug-star_fairy.png',
  './hunt-bug-snowman.png',
  './hunt-bug-penguin.png',
  './hunt-bug-arctic_fox.png',
  './hunt-bug-desert_boss.png',
  './hunt-bug-beach_boss.png',
  './hunt-bug-sky_boss.png',
  './hunt-bug-snow_boss.png',
  './icon-192.png',
  './icon-512.png',
  './index.html',
  './kkami-blink.png',
  './kkami-part-bandana.png',
  './kkami-part-scarf.png',
  './kkami-sleep-raincoat-scarf.png',
  './kkami-sleep.png',
  './kkami-sniff-raincoat-scarf.png',
  './kkami-sniff-raincoat.png',
  './kkami-sniff.png',
  './kkami-wear-bandana.png',
  './kkami-wear-overalls-bandana.png',
  './kkami-wear-overalls-scarf.png',
  './kkami-wear-overalls.png',
  './kkami-wear-padding-bandana.png',
  './kkami-wear-padding-scarf.png',
  './kkami-wear-padding.png',
  './kkami-wear-raincoat-bandana.png',
  './kkami-wear-raincoat-scarf.png',
  './kkami-wear-raincoat.png',
  './kkami-wear-scarf.png',
  './kkami-wear-vest-bandana.png',
  './kkami-wear-vest-scarf.png',
  './kkami-wear-vest.png',
  './manifest.json',
  './park-bg.png',
  './park-open-dawn.png',
  './park-open-day.png',
  './park-open-night.png',
  './pet-bori.png',
  './pet-cheese.png',
  './pet-dubu.png',
  './pet-kkami.png',
  './petmasks/bori-blink-raincoat-scarf.png',
  './petmasks/bori-blink.png',
  './petmasks/bori-combo-t01-h02-sniff.png',
  './petmasks/bori-combo-t01-h02.png',
  './petmasks/bori-sit-blink-raincoat-scarf.png',
  './petmasks/bori-sit-raincoat-scarf.png',
  './petmasks/bori-sit.png',
  './petmasks/bori-sleep-raincoat-scarf.png',
  './petmasks/bori-sleep.png',
  './petmasks/bori-sniff-bandana.png',
  './petmasks/bori-sniff-overalls-bandana.png',
  './petmasks/bori-sniff-overalls-scarf.png',
  './petmasks/bori-sniff-overalls.png',
  './petmasks/bori-sniff-padding-bandana.png',
  './petmasks/bori-sniff-padding-scarf.png',
  './petmasks/bori-sniff-padding.png',
  './petmasks/bori-sniff-raincoat-bandana.png',
  './petmasks/bori-sniff-raincoat-scarf.png',
  './petmasks/bori-sniff-raincoat.png',
  './petmasks/bori-sniff-scarf.png',
  './petmasks/bori-sniff-vest-bandana.png',
  './petmasks/bori-sniff-vest-scarf.png',
  './petmasks/bori-sniff-vest.png',
  './petmasks/bori-sniff.png',
  './petmasks/bori-wear-bandana.png',
  './petmasks/bori-wear-overalls-bandana.png',
  './petmasks/bori-wear-overalls-scarf.png',
  './petmasks/bori-wear-overalls.png',
  './petmasks/bori-wear-padding-bandana.png',
  './petmasks/bori-wear-padding-scarf.png',
  './petmasks/bori-wear-padding.png',
  './petmasks/bori-wear-raincoat-bandana.png',
  './petmasks/bori-wear-raincoat-scarf.png',
  './petmasks/bori-wear-raincoat.png',
  './petmasks/bori-wear-scarf.png',
  './petmasks/bori-wear-vest-bandana.png',
  './petmasks/bori-wear-vest-scarf.png',
  './petmasks/bori-wear-vest.png',
  './petmasks/boutique-sheet-bori.png',
  './petmasks/boutique-sheet-cheese.png',
  './petmasks/boutique-sheet-dubu.png',
  './petmasks/boutique-sheet-kkami.png',
  './petmasks/cheese-blink.png',
  './petmasks/cheese-sleep.png',
  './petmasks/cheese-sniff-raincoat.png',
  './petmasks/cheese-sniff.png',
  './petmasks/cheese-wear-bandana.png',
  './petmasks/cheese-wear-overalls-bandana.png',
  './petmasks/cheese-wear-overalls-scarf.png',
  './petmasks/cheese-wear-overalls.png',
  './petmasks/cheese-wear-padding-bandana.png',
  './petmasks/cheese-wear-padding-scarf.png',
  './petmasks/cheese-wear-padding.png',
  './petmasks/cheese-wear-raincoat-bandana.png',
  './petmasks/cheese-wear-raincoat-scarf.png',
  './petmasks/cheese-wear-raincoat.png',
  './petmasks/cheese-wear-scarf.png',
  './petmasks/cheese-wear-vest-bandana.png',
  './petmasks/cheese-wear-vest-scarf.png',
  './petmasks/cheese-wear-vest.png',
  './petmasks/dubu-blink.png',
  './petmasks/dubu-sleep.png',
  './petmasks/dubu-sniff-raincoat.png',
  './petmasks/dubu-sniff.png',
  './petmasks/dubu-wear-bandana.png',
  './petmasks/dubu-wear-overalls-bandana.png',
  './petmasks/dubu-wear-overalls-scarf.png',
  './petmasks/dubu-wear-overalls.png',
  './petmasks/dubu-wear-padding-bandana.png',
  './petmasks/dubu-wear-padding-scarf.png',
  './petmasks/dubu-wear-padding.png',
  './petmasks/dubu-wear-raincoat-bandana.png',
  './petmasks/dubu-wear-raincoat-scarf.png',
  './petmasks/dubu-wear-raincoat.png',
  './petmasks/dubu-wear-scarf.png',
  './petmasks/dubu-wear-vest-bandana.png',
  './petmasks/dubu-wear-vest-scarf.png',
  './petmasks/dubu-wear-vest.png',
  './petmasks/kkami-blink.png',
  './petmasks/kkami-sleep-raincoat-scarf.png',
  './petmasks/kkami-sleep.png',
  './petmasks/kkami-sniff-raincoat-scarf.png',
  './petmasks/kkami-sniff-raincoat.png',
  './petmasks/kkami-sniff.png',
  './petmasks/kkami-wear-bandana.png',
  './petmasks/kkami-wear-overalls-bandana.png',
  './petmasks/kkami-wear-overalls-scarf.png',
  './petmasks/kkami-wear-overalls.png',
  './petmasks/kkami-wear-padding-bandana.png',
  './petmasks/kkami-wear-padding-scarf.png',
  './petmasks/kkami-wear-padding.png',
  './petmasks/kkami-wear-raincoat-bandana.png',
  './petmasks/kkami-wear-raincoat-scarf.png',
  './petmasks/kkami-wear-raincoat.png',
  './petmasks/kkami-wear-scarf.png',
  './petmasks/kkami-wear-vest-bandana.png',
  './petmasks/kkami-wear-vest-scarf.png',
  './petmasks/kkami-wear-vest.png',
  './petmasks/pet-bori.png',
  './petmasks/pet-cheese.png',
  './petmasks/pet-dubu.png',
  './petmasks/pet-kkami.png',
  './petmasks/sniff-sheet-bori.png',
  './petmasks/sniff-sheet-cheese.png',
  './petmasks/sniff-sheet-dubu.png',
  './petmasks/sniff-sheet-kkami.png',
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
  './items/furni-bookshelf.png',
  './items/furni-cattower.png',
  './items/furni-checkrug.png',
  './items/furni-clock.png',
  './items/furni-cushion.png',
  './items/furni-famframe.png',
  './items/furni-moodlamp.png',
  './items/furni-rattan.png',
  './items/furni-table.png',
  './items/furni-tent.png',
  './items/gold-bobbin.png',
  './items/prem-chandelier.png',
  './items/prem-gold-frame-public.png',
  './items/prem-gold-frame.png',
  './items/prem-royal-cape.png',
  './items/prem-royal-sofa.png',
  './items/silver-bobbin.png',
  './items/toy-carrot.png',
  './items/toy-duck.png',
  './items/toy-feather.png',
  './items/toy-laser.png',
  './items/toy-nose.png',
  './items/toy-tennis.png',
  './items/toy-tug.png',
  './audio/bgm-cozy.mp3',
  './hunt-bug-night_boss.png',
  './hunt-bug-star_boss.png',
  './items/furni-terrarium.png',
  './items/effect-pattern-leaves.png',
  './items/effect-pattern-moon.png',
  './items/effect-pattern-starlight.png',
  './items/effect-pattern-galaxy.png',
  './items/effect-pattern-goldsand.png',
  './items/effect-pattern-pearl.png', './items/prem-bag-plus5.png'
, './items/trophy-bronze.png', './items/trophy-silver.png', './items/trophy-gold.png', './items/trophy-rainbow.png'
, './items/badge-bobbin-bronze.png', './items/badge-bobbin-silver.png', './items/badge-bobbin-gold.png', './items/badge-bobbin-rainbow.png'
, './items/hp-capsule.png'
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
   없으면 인터넷에서 받아와 캐시에 저장
   ★ v59: 수면 착장 레이어 sleep-outfit/*.png 424장은 설치(프리캐시)에 넣지 않고
     여기 fetch 런타임 캐시(캐시 우선 · 첫 요청에 저장)로만 받아요 — 설치 시간은 그대로, 한 번 본 레이어는 오프라인에서도 보여요. */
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
