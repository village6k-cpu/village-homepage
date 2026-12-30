import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeLandingPages } from "../landingPages.ts";
import { kitRows, parseRepeat } from "../client/src/lib/kits.ts";

function build(t) {
  const out = mkdtempSync(join(tmpdir(), "village-landing-"));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  copyFileSync("client/index.html", join(out, "index.html"));
  writeLandingPages(out);
  return path => readFileSync(join(out, path), "utf8");
}

test("광고와 촬영 준비 글은 직접 열어도 본문, 견적, 대표 URL, 왕복 링크를 제공한다", t => {
  const read = build(t);
  const { rewrites } = JSON.parse(readFileSync("vercel.json", "utf8"));
  const sitemap = readFileSync("client/public/sitemap.xml", "utf8");
  for (const page of ["quote", "guide", "guide/two-person-interview", "guide/student-short-film"]) {
    const rule = rewrites.find(r => r.source === "/" + page || r.source === "/(.*)");
    assert.equal(rule.destination, "/" + page + ".html");
    const url = "https://www.village6k.co.kr/" + page;
    assert.ok(sitemap.includes("<loc>" + url + "</loc>"));
    assert.ok(read(page + ".html").includes('rel="canonical" href="' + url + '"'));
  }
  assert.match(read("quote.html"), /당일 픽업.*카카오톡/);
  for (const [slug, kit, amount] of [["two-person-interview", "youtube", "115,500원"], ["student-short-film", "short-film", "263,340원"]]) {
    const html = read("guide/" + slug + ".html");
    assert.ok(html.includes(amount));
    assert.ok(html.includes('href="/packages/' + kit + '"'));
    for (const source of ["guide", "packages/" + kit]) assert.ok(read(source + ".html").includes('href="/guide/' + slug + '"'));
  }
});

test("세대와 품목별 대여 단가를 구분하고 새 견적에 단품만 담는다", t => {
  const read = build(t);
  const catalog = JSON.parse(read("rental-catalog.json"));
  assert.equal(new Set(catalog.map(p => p.id)).size, catalog.length);
  for (const [alias, id, price] of [
    ["소니 GM 16-35mm",198,25000],["소니 GM 24-70mm",199,25000],["소니 GM 70-200mm",200,30000],
    ["소니 GM 24-70mm II",106,25000],["소니 GM 70-200mm II",107,30000],
    ["맨프로토 143A",125,5000],["CooKe SP3(25/32/50/75/100)",36,200000],["솔리드컴 SE 5구",191,50000],
    ["LVM-180A",11,35000],["티비로직 F-7HS",42,30000],
  ]) {
    assert.deepEqual(catalog.filter(p => p.alias === alias).map(p => p.id), [id]);
    const { rows, daily } = kitRows(parseRepeat("#v1=" + id + "x2"));
    assert.equal(rows.length, 1);
    assert.equal(daily, price * 2, alias);
    if (id >= 198) {
      assert.ok(read("product/92.html").includes('href="/product/' + id + '"'));
      assert.match(rows[0].product.name, /1세대/);
    }
  }
});
