import { kits, rentable } from "./client/src/lib/kits";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { products, KAKAO_URL, formatPrice } from "./client/src/lib/products";
import { camcorders, includedKit } from "./client/src/lib/camcorders";

// 광고 검토·링크 미리보기에서도 동일한 카탈로그의 모델명과 기본 대여료를 보여준다.
export function writeLandingPages(dir: string) {
  const shell = readFileSync(join(dir, "index.html"), "utf8");
  const base = "https://www.village6k.co.kr";
  const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  mkdirSync(join(dir, "product"), { recursive: true });
  function write(route: string, heading: string, description: string, photo: string, extra = "") {
    const title = escape(heading) + " | 홍대 카메라빌리지";
    const desc = escape(description);
    const url = base + "/" + route;
    const html = shell.replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
      .replace(/(<meta property="og:title" content=")[^"]*"/, "$1" + title + '"')
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, "$1" + desc + '"')
      .replace(/<meta property="og:url".*?\/>/, '<meta property="og:url" content="' + url + '" />' +
        '<meta property="og:image" content="' + escape(new URL(photo, base).href) + '" />' +
        '<link rel="canonical" href="' + url + '" />')
      .replace('<div id="root"></div>', '<div id="root"><main class="mx-auto max-w-6xl px-5 pt-28">' +
        '<h1 class="text-2xl font-bold">' + escape(heading) + '</h1><p>' + desc + '</p>' + extra +
        '<a href="' + KAKAO_URL + '">카카오톡 대여 문의</a></main></div>');
    writeFileSync(join(dir, route + ".html"), html);
  }
  // 운영 목록과 표기가 다른 경우만 명시적으로 연결한다. 세대가 다른 장비는 추정하지 않는다.
  const aliases: Record<number,string> = {
    7:"소니 Z90", 8:"DJI 마이크 미니2", 16:"소니 캠 AX-43A", 17:"캐논 R6 Mark 2 + 100-500",
    21:"소니 캠 AX-700", 66:"어퓨쳐 300X", 67:"아마란 300C", 69:"소니 GM 100-400mm",
    72:"맨프로토(모노포드)", 92:"소니 GM 렌즈 세트(16-35, 24-70, 70-200)", 93:"서튼비디오 V-15 (100볼)",
    99:"셔틀러에이스 M (75볼)", 106:"소니 GM 24-70mm II", 107:"소니 GM 70-200mm II",
    119:"소니 ECM-673",122:"붐마이크 거치대(홀더)",145:"C스탠드",149:"소니 G 28-135mm",
    150:"소니 G 24-105mm",167:"DJI 오즈모 포켓3",168:"캐논 R6 Mark 2",181:"아템 미니 익스트림",
    197:"레오포토 LY-224C 미스터Y 삼각대 (LH-25R 헤드)",
  };
  const bookable = products.filter(rentable).map(({id,name}) => ({id,name,alias:aliases[id]}));
  writeFileSync(join(dir, "rental-catalog.json"), JSON.stringify(bookable));
  mkdirSync(join(dir, "packages"), { recursive: true });
  write("packages", "촬영별 장비 패키지", "인터뷰, 행사, 단편영화 등 촬영 목적에 맞는 장비와 24시간 대여료를 확인하세요.", kits[0].hero.image,
    kits.map(k => '<p><a href="/packages/' + k.slug + '">' + escape(k.title) + '</a></p>').join(""));
  for (const k of kits) {
    write("packages/" + k.slug, k.title + " 장비 패키지", k.brief + ". 24시간 합계 " + formatPrice(k.daily) + " (부가세 별도). " + k.note, k.hero.image,
      k.rows.map(r => '<p><a href="/product/' + r.product.id + '">' + escape(r.product.name) + " × " + r.qty + '</a></p>').join(""));
  }
  for (const p of products) {
    const cam = camcorders.find(c => c.id === p.id);
    const rate = p.tag === "입고예정" ? "입고 예정" : "24시간 기본 대여료 " + formatPrice(p.priceDay) + " (부가세 별도)";
    write("product/" + p.id, p.name + " 대여", p.name + " · " + rate + ". " +
      (cam ? includedKit + ". " + cam.feature + ". " : "") +
      "홍대입구역 1번 출구 도보 3분. 대여 일정을 카톡으로 문의하세요.", p.image);
  }
  write("camcorder", "소니 4K 캠코더 대여", "홍대 AX-700 · AX43A · Z90 대여료와 줌 배율 비교. " + includedKit +
    ". 24시간 기본 대여료 기준, 부가세 별도.", camcorders[0].product.image, camcorders.map(c =>
      '<p><a href="/product/' + c.id + '">' + c.name + " " + formatPrice(c.product.priceDay) + ' · ' + c.feature + '</a></p>').join(""));
}
