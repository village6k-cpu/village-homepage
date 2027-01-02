import { crewGear, crewIntro, crewTitle, dayPrice } from "./client/src/lib/crew";
import { fieldGuides } from "./client/src/lib/fieldGuides";
import { emptyQuote, estimate } from "./client/src/lib/quote";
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
    2:"인스타 360 X5",3:"울란지 비디오패스트",12:"삼양 XEEN(14/24/35/50/85)",14:"DJI SDR 트랜스미션",
    18:"파이로 7",24:"캐논 100-500mm",30:"어퓨쳐 600D",51:"마스 4K",57:"소니 XLR-K3M",
    60:"캐논 100-400mm II",70:"소니 A7S3 바디세트",71:"소니 FX3 바디세트",73:"소니 FX6 바디세트",
    78:"소니 단렌즈 세트(14/24/35/50/85)",80:"어퓨쳐 600X",81:"어퓨쳐 600C",83:"마스 M1",
    95:"소니 FX9 바디세트",104:"F10 프레넬 렌즈 + 반도어(600용)",114:"애플박스 풀세트(A/B/C/D)",
    116:"포그 머신",117:"헤이져 머신",127:"마스 400S 프로",128:"마스 400S",134:"스몰HD 인디7",
    137:"뉴클-M",138:"시네로이드 CFL-800",139:"V마운트 배터리",147:"스크림 세트",
    155:"미라지 매트박스(틸타 MB-T16)",189:"NiSi True Color ND-Vario 가변 ND 필터",
    193:"OSEE MEGA22S4",194:"소니 A7M5 바디세트",195:"스톰 700X",
    7:"소니 Z90", 8:"DJI 마이크 미니2", 16:"소니 캠 AX-43A", 17:"캐논 R6 Mark 2 + 100-500",
    21:"소니 캠 AX-700", 66:"어퓨쳐 300X", 67:"아마란 300C", 69:"소니 GM 100-400mm",
    72:"맨프로토(모노포드)", 92:"소니 GM 렌즈 세트(16-35, 24-70, 70-200)", 93:"서튼비디오 V-15 (100볼)",
    99:"셔틀러에이스 M (75볼)", 106:"소니 GM 24-70mm II", 107:"소니 GM 70-200mm II",
    119:"소니 ECM-673",122:"붐마이크 거치대(홀더)",145:"C스탠드",149:"소니 G 28-135mm",
    150:"소니 G 24-105mm",167:"DJI 오즈모 포켓3",168:"캐논 R6 Mark 2",181:"아템 미니 익스트림",
    11:"LVM-180A",36:"CooKe SP3(25/32/50/75/100)",42:"티비로직 F-7HS",125:"맨프로토 143A",
    190:"솔리드컴 SE 4S",191:"솔리드컴 SE 5구",192:"솔리드컴 SE 8구",
    198:"소니 GM 16-35mm",199:"소니 GM 24-70mm",200:"소니 GM 70-200mm",
    197:"레오포토 LY-224C 미스터Y 삼각대 (LH-25R 헤드)",
  };
  const bookable = products.filter(rentable).map(({id,name}) => ({id,name,alias:aliases[id]}));
  writeFileSync(join(dir, "rental-catalog.json"), JSON.stringify(bookable));
  const link = (path: string, text: string) => '<p><a href="/' + escape(path) + '">' + escape(text) + '</a></p>';
  const prep = fieldGuides.filter(g => g.rentalExample);
  mkdirSync(join(dir, "guide"), { recursive: true });
  write("guide", "장비 사용법과 촬영 준비", "촬영별 준비물과 예상 대여료, 장비별 사용 방법과 주의사항을 확인하세요.", kits[0].hero.image,
    fieldGuides.map(g => link("guide/" + g.id, g.title)).join(""));
  for (const g of prep) {
    const example = g.rentalExample!;
    const kit = kits.find(k => k.slug === example.slug);
    if (!kit) throw Error("촬영별 패키지 누락 " + g.id);
    const body = [g.quickWarning, ...g.quickSummary, g.intro].map(t => "<p>" + escape(t) + "</p>").join("") +
      g.sections.map(section => "<h2>" + escape(section.title) + "</h2>" +
        [section.body, ...section.steps ?? [], section.tip].map(t => t ? "<p>" + escape(t) + "</p>" : "").join("")).join("");
    const prices = [0,20,30].map(base => {
      const q = estimate({ ...emptyQuote, items: kit.items, days: example.days, base });
      return "<p>" + escape(q.labels) + " " + formatPrice(q.gross) + "</p>";
    }).join("");
    write("guide/" + g.id, g.title, g.summary, g.imageUrl, body +
      "<h2>연속 " + example.days * 24 + "시간 예상 대여료</h2><p>부가세 포함, 재방문·소개 할인 및 쿠폰 제외. 증빙과 재고는 예약 전에 확인하세요.</p>" +
      prices + link("packages/" + kit.slug, kit.title + " 구성으로 견적 보기") + link("product/" + g.productId, "대여 장비 보기"));
  }
  write("quote", "카메라·촬영 장비 대여 견적",
    "카메라와 렌즈, 조명, 무선 마이크를 담고 대여 기간과 할인에 따른 견적을 확인하세요. 홍대 당일 픽업은 재고와 가능 시간을 카카오톡으로 먼저 문의해 주세요.",
    kits[0].hero.image, "<p>장비 목록이 있으면 개인정보를 가린 엑셀이나 캡처와 대여·반납 시간을 보내주세요. 여러 촬영일의 견적도 한 번에 계산할 수 있습니다.</p>" +
    link("#products", "장비 목록 보기") + link("packages", "촬영별 패키지 보기"));
  mkdirSync(join(dir, "packages"), { recursive: true });
  write("packages/crew", crewTitle, crewIntro, (crewGear[0] || kits[0].hero).image,
    "<p>24시간 일반 대여료 · 부가세 포함. 할인 시 증빙 필요. 재고와 수령 시간은 예약 전 확인해 주세요.</p>" +
    crewGear.map(p => link("product/" + p.id, p.name + " " + formatPrice(dayPrice(p, 0)))).join("") +
    link("quote", "내 견적 보기") + link("location", "홍대입구역 1번 출구 도보 3분"));
  write("packages", "촬영별 장비 패키지", "인터뷰, 행사, 단편영화 등 촬영 목적에 맞는 장비와 24시간 대여료를 확인하세요.", kits[0].hero.image,
    kits.map(k => '<p><a href="/packages/' + k.slug + '">' + escape(k.title) + '</a></p>').join(""));
  for (const k of kits) {
    const guide = prep.find(g => g.rentalExample?.slug === k.slug);
    write("packages/" + k.slug, k.title + " 장비 패키지", k.brief + ". 24시간 합계 " + formatPrice(k.daily) + " (부가세 별도). " + k.note, k.hero.image,
      k.rows.map(r => '<p><a href="/product/' + r.product.id + '">' + escape(r.product.name) + " × " + r.qty + '</a></p>').join("") +
      (guide ? link("guide/" + guide.id, guide.title) : ""));
  }
  for (const p of products) {
    const cam = camcorders.find(c => c.id === p.id);
    const rate = p.tag === "입고예정" ? "입고 예정" : "24시간 기본 대여료 " + formatPrice(p.priceDay) + " (부가세 별도)";
    const zoomLink = p.id === 92 ? products.filter(lens => lens.zoomLensCenter).map(lens => link("product/" + lens.id, lens.name)).join("") :
      p.zoomLensCenter ? link("product/92", "GM 줌렌즈 3종 세트 보기") : "";
    write("product/" + p.id, p.name + " 대여", p.name + " · " + rate + ". " +
      (cam ? includedKit + ". " + cam.feature + ". " : "") +
      "홍대입구역 1번 출구 도보 3분. 대여 일정을 카톡으로 문의하세요.", p.image, zoomLink);
  }
  write("camcorder", "소니 4K 캠코더 대여", "홍대 AX-700 · AX43A · Z90 대여료와 줌 배율 비교. " + includedKit +
    ". 24시간 기본 대여료 기준, 부가세 별도.", camcorders[0].product.image, camcorders.map(c =>
      '<p><a href="/product/' + c.id + '">' + c.name + " " + formatPrice(c.product.priceDay) + ' · ' + c.feature + '</a></p>').join(""));
}
