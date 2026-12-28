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
