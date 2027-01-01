// VILLAGE — Header (Pretendard + 코랄 accent)
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ClipboardList } from "lucide-react";
import { useQuote } from "@/lib/quote";
import ProductImage from "./ProductImage";
import { categories, formatPrice } from "@/lib/products";
import { findEquipment, inquiryUrl } from "@/lib/rental";

export default function Header() {
  const count = Object.keys(useQuote().items).length;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [equipOpen, setEquipOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);

  // 문의 버튼이 보일 때는 플로팅 버튼으로 장비 사진이나 가격을 가리지 않는다.
  const [showFloatingChat, setShowFloatingChat] = useState(false);
  useEffect(() => {
    const actions = document.querySelector("main [data-rental-actions]");
    if (!actions || !("IntersectionObserver" in window)) {
      setShowFloatingChat(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setShowFloatingChat(!entry.isIntersecting);
    }, { rootMargin: "-80px 0px 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, [location]);

  // FAQ 펄스 — 항상 표시 (FAQ 페이지 자체에서는 가림)
  const showFaqDot = location !== "/faq";

  const doSearch = (q: string) => {
    if (q.trim()) {
      setLocation(`/search?q=${encodeURIComponent(q.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
      setMobileOpen(false);
    }
  };

  const searchResults = searchQuery.trim().length > 0
    ? findEquipment(searchQuery).slice(0, 8)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (location === "/") {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      } else {
        setLocation(href);
      }
    }
  };

  const isEquipmentPage = location.startsWith("/equipment");
  const isGuidePage = location.startsWith("/guide");

  return (
    <>
    <nav className="fixed top-0 w-full z-50 bg-[#F5F3EF]/90 backdrop-blur-md h-20 px-4 sm:px-8 border-b border-divider">
      <div className="flex justify-between items-center h-full max-w-[1920px] mx-auto">
        {/* Logo — VILLAGE. (bold + coral dot) */}
        <Link href="/" className="text-xl sm:text-2xl font-black tracking-tight text-text-primary"
          onClick={() => {
            setMobileOpen(false);
            if (location === "/") window.scrollTo(0, 0);
          }}>
          VILLAGE<span className="text-accent">.</span>
        </Link>

        {/* Desktop Nav */}
        <div className={`hidden ${searchOpen ? "xl:flex" : "lg:flex"} items-center gap-8 xl:gap-10 font-medium text-sm`}>
          {/* 장비목록 — 호버 드롭다운 */}
          <div className="relative"
            onMouseEnter={() => setEquipOpen(true)}
            onMouseLeave={() => setEquipOpen(false)}>
            <button onClick={() => handleNavClick("/#products")}
              className={`transition-colors ${isEquipmentPage ? "text-text-primary font-bold border-b-2 border-accent pb-1" : "text-text-secondary hover:text-text-primary"}`}>
              장비목록
            </button>
            {equipOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2">
                <div className="bg-bg-card rounded-2xl border border-divider py-2 min-w-[180px]">
                  <Link href="/#products" onClick={() => setEquipOpen(false)}
                    className="block px-5 py-2.5 text-sm text-text-secondary hover:bg-bg-primary hover:text-text-primary transition-colors font-medium">
                    전체 장비
                  </Link>
                  <Link href="/packages" onClick={() => setEquipOpen(false)} className="block px-5 py-2.5 text-sm font-medium hover:text-accent">촬영별 패키지</Link>
                  <div className="h-px bg-divider mx-3 my-1" />
                  {categories.map((cat) => (
                    <Link key={cat} href={`/equipment/${encodeURIComponent(cat)}`} onClick={() => setEquipOpen(false)}
                      className="block px-5 py-2.5 text-sm text-text-muted hover:bg-bg-primary hover:text-text-primary transition-colors">
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/discount"
            className={location === "/discount" ? "text-text-primary font-bold border-b-2 border-accent pb-1" : "text-text-secondary hover:text-text-primary transition-colors"}>
            할인계산기
          </Link>
          <Link href="/guide"
            className={isGuidePage ? "text-text-primary font-bold border-b-2 border-accent pb-1" : "text-text-secondary hover:text-text-primary transition-colors"}>
            장비 사용법
          </Link>
          <Link href="/location"
            className={location === "/location" ? "text-text-primary font-bold border-b-2 border-accent pb-1" : "text-text-secondary hover:text-text-primary transition-colors"}>
            오시는길
          </Link>
          <Link href="/faq"
            className={`relative ${location === "/faq" ? "text-text-primary font-bold border-b-2 border-accent pb-1" : "text-text-secondary hover:text-text-primary transition-colors"}`}>
            자주묻는질문
            {showFaqDot && (
              <span className="absolute -top-1 -right-3 flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
            )}
          </Link>
        </div>

        {/* Right side: search + CTA */}
        <div className="flex items-center gap-0.5 min-[360px]:gap-1.5 sm:gap-4">
          <Link href="/quote" onClick={() => setMobileOpen(false)} aria-label={"내 견적 " + count + "종"}
            className="relative inline-flex h-10 min-w-9 items-center justify-center gap-1.5 text-sm font-medium hover:text-accent">
            <ClipboardList size={19} strokeWidth={1.8} /><span className="hidden lg:block">내 견적</span>
            {count > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 text-white lg:static">{count}</span>}
          </Link>
          {/* Desktop search */}
          <div className="hidden lg:block relative" ref={searchRef}>
            <div className="flex items-center gap-2 bg-bg-primary border border-divider rounded-lg transition-[width]"
              style={{ width: searchOpen ? "300px" : "40px", overflow: "hidden" }}>
              <button onClick={() => { setSearchOpen(!searchOpen); if (!searchOpen) setTimeout(() => document.getElementById("headerSearch")?.focus(), 100); }}
                aria-label="장비 검색" aria-expanded={searchOpen} className="grid h-10 w-10 shrink-0 place-items-center text-text-secondary hover:text-text-primary">
                <span className="material-symbols-outlined" style={{ fontSize: "20px" }}>search</span>
              </button>
              {searchOpen && (
                <input id="headerSearch" type="text" placeholder="장비 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") doSearch(searchQuery); }}
                  className="min-w-0 flex-1 pr-3 text-sm outline-none bg-transparent"
                  autoFocus />
              )}
            </div>
            {searchOpen && searchQuery.trim().length > 0 && searchResults.length > 0 && (
              <div className="absolute top-full right-0 mt-2 w-[360px] bg-bg-card rounded-2xl border border-divider py-2 max-h-[400px] overflow-y-auto">
                {searchResults.map((p) => (
                  <button key={p.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-bg-primary transition-colors w-full text-left"
                    onClick={() => doSearch(p.name)}>
                    <div className="w-12 h-12 rounded-lg bg-bg-primary flex-shrink-0 overflow-hidden">
                      <ProductImage product={p} decorative eager className="mix-blend-multiply" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{p.name}</div>
                      <div className="text-xs text-text-muted">{p.category}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-text-muted line-through">{formatPrice(p.priceDay)}</div>
                      <div className="text-sm font-medium text-accent">{formatPrice(Math.round(p.priceDay * 0.7))}</div>
                    </div>
                  </button>
                ))}
                <button onClick={() => doSearch(searchQuery)}
                  className="w-full text-center py-3 text-sm font-bold text-accent border-t border-divider mt-1 hover:bg-bg-primary transition-colors">
                  "{searchQuery}" 전체 결과 보기
                </button>
              </div>
            )}
            {searchOpen && searchQuery.trim().length > 0 && searchResults.length === 0 && (
              <div className="absolute top-full right-0 mt-2 w-[300px] bg-bg-card rounded-2xl border border-divider py-6 text-center">
                <p className="text-sm text-text-muted">검색 결과가 없습니다</p>
              </div>
            )}
          </div>

          <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
            className="hidden sm:inline-block bg-[#FAE100] text-[#3C1E1E] px-6 py-2.5 font-bold text-sm rounded-lg hover:bg-[#E6D000] transition-colors">
            카톡 견적 문의
          </a>

          {/* 모바일 전용 — FAQ 빠른 진입 (햄버거 옆 항상 노출) */}
          <Link href="/faq"
            className="lg:hidden relative inline-flex items-center px-3 py-1.5 rounded-md border border-accent/40 bg-accent/5 text-accent text-xs font-semibold"
            aria-label="자주묻는질문">
            FAQ
            {showFaqDot && (
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
            )}
          </Link>

          <Link href="/guide"
            className="lg:hidden inline-flex items-center px-2.5 py-1.5 rounded-md border border-divider bg-white text-text-primary text-xs font-semibold"
            aria-label="장비 사용법">
            사용법
          </Link>

          <button className="lg:hidden text-text-primary" aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
            <span className="material-symbols-outlined text-3xl">{mobileOpen ? "close" : "menu"}</span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto bg-bg-card border-t border-divider px-6 py-4">
          {/* Mobile search */}
          <div className="relative mb-3">
            <div className="flex items-center gap-2 bg-bg-primary border border-divider rounded-lg px-3 py-2.5">
              <span className="material-symbols-outlined text-text-muted" style={{ fontSize: "18px" }}>search</span>
              <input type="text" placeholder="장비 검색..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") doSearch(searchQuery); }}
                className="flex-1 text-sm outline-none bg-transparent" />
            </div>
            {searchQuery.trim().length > 0 && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-bg-card border border-divider rounded-lg z-50 max-h-[300px] overflow-y-auto">
                {searchResults.map((p) => (
                  <button key={p.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg-primary transition-colors w-full text-left"
                    onClick={() => doSearch(p.name)}>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">{p.name}</div>
                    </div>
                    <span className="text-xs font-medium text-accent">{formatPrice(Math.round(p.priceDay * 0.7))}</span>
                  </button>
                ))}
                <button onClick={() => doSearch(searchQuery)}
                  className="w-full text-center py-2.5 text-xs font-bold text-accent border-t border-divider hover:bg-bg-primary">
                  전체 결과 보기
                </button>
              </div>
            )}
          </div>

          <button onClick={() => handleNavClick("/#products")}
            className="block w-full text-left text-sm py-3 font-semibold text-text-primary">
            장비목록
          </button>
          <div className="pl-4 mb-2">
            <Link href="/packages" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold">촬영별 패키지</Link>
            {categories.map((cat) => (
              <Link key={cat} href={`/equipment/${encodeURIComponent(cat)}`} onClick={() => setMobileOpen(false)}
                className="block text-sm py-2 text-text-muted hover:text-text-primary">
                {cat}
              </Link>
            ))}
          </div>

          <Link href="/discount" onClick={() => setMobileOpen(false)}
            className="block text-sm py-3 font-medium text-text-secondary hover:text-text-primary">할인계산기</Link>
          <Link href="/guide" onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-sm py-3 font-semibold text-accent">
            <span className="material-symbols-outlined !text-lg">smart_display</span>
            장비 사용법
          </Link>
          <Link href="/location" onClick={() => setMobileOpen(false)}
            className="block text-sm py-3 font-medium text-text-secondary hover:text-text-primary">오시는길</Link>
          <Link href="/faq" onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-sm py-3 font-medium text-accent">
            자주묻는질문
            {showFaqDot && (
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
            )}
          </Link>

          <div className="pt-3 mt-2 border-t border-divider">
            <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
              className="block text-center bg-[#FAE100] text-[#3C1E1E] font-bold text-sm py-3 rounded-lg hover:bg-[#E6D000] transition-colors">
              카톡 견적 문의
            </a>
          </div>
        </div>
      )}
    </nav>

    {/* 모바일 플로팅 카카오톡 버튼 */}
    {location !== "/quote" && location !== "/packages/crew" && showFloatingChat && !mobileOpen && <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
      className="sm:hidden fixed bottom-6 right-5 z-50 w-14 h-14 rounded-full bg-[#FAE100] flex items-center justify-center shadow-lg hover:bg-[#E6D000] transition-colors active:scale-95"
      aria-label="카톡 견적 문의">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="#3C1E1E">
        <path d="M12 3C6.48 3 2 6.58 2 10.9c0 2.78 1.86 5.22 4.65 6.6-.15.56-.96 3.6-.99 3.83 0 0-.02.17.09.23.11.07.24.01.24.01.32-.04 3.7-2.44 4.28-2.86.55.08 1.13.12 1.73.12 5.52 0 10-3.58 10-7.93C22 6.58 17.52 3 12 3z"/>
      </svg>
    </a>}
    </>
  );
}
