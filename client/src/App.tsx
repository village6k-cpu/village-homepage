import { startMeasurement, trackPage } from "@/lib/rental";
import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Kits from "./pages/Kits";
import Crew from "./pages/Crew";
import { crewTitle } from "./lib/crew";
import { kits } from "./lib/kits";
import Quote from "./pages/Quote";
import Camcorder from "./pages/Camcorder";
import Home from "./pages/Home";
import Discount from "./pages/Discount";
import { fieldGuides } from "./lib/fieldGuides";
import Guide from "./pages/Guide";
import FieldGuideDetail from "./pages/FieldGuideDetail";
import Category from "./pages/Category";
import Search from "./pages/Search";
import ProductDetail from "./pages/ProductDetail";
import Location from "./pages/Location";
import Faq from "./pages/Faq";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";

/* 페이지 전환 시 스크롤 최상단으로 이동 */
function ScrollToTop() {
  const [location] = useLocation();
  const previous = useRef(location);
  useEffect(() => {
    if (location.startsWith("/product/")) return;
    const guide = fieldGuides.find(g => location === "/guide/" + g.id);
    document.title = guide ? guide.title + " | 홍대 카메라빌리지" :
      location === "/guide" ? "장비 사용법과 촬영 준비 | 홍대 카메라빌리지" :
      location === "/packages/crew" ? crewTitle + " | 홍대 카메라빌리지" :
      location.startsWith("/packages") ? (kits.find(k => location === "/packages/"+k.slug)?.title || "촬영별") + " 장비 패키지 | 홍대 카메라빌리지" :
      location === "/camcorder" ? "소니 4K 캠코더 대여 | 홍대 카메라빌리지" :
      location === "/quote" ? "카메라·촬영 장비 대여 견적 | 홍대 카메라빌리지" : "빌리지 VILLAGE | 홍대 카메라·영상장비 렌탈";
  }, [location]);
  useEffect(() => {
    if (location !== previous.current) { startMeasurement(); trackPage(); }
    previous.current = location;
    if (window.location.hash === "#products" && location === "/") {
      document.getElementById("products")?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function Router() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/product/:id" component={ProductDetail} />
        <Route path="/packages" component={Kits} />
        <Route path="/packages/crew" component={Crew} />
        <Route path="/packages/:slug" component={Kits} />
        <Route path="/invite" component={Kits} />
        <Route path="/rebook" component={Kits} />
        <Route path="/quote" component={Quote} />
        <Route path="/camcorder" component={Camcorder} />
        <Route path="/discount" component={Discount} />
        <Route path="/guide" component={Guide} />
        <Route path="/guide/:slug" component={FieldGuideDetail} />
        <Route path="/equipment/:category" component={Category} />
        <Route path="/search" component={Search} />
        <Route path="/location" component={Location} />
        <Route path="/faq" component={Faq} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
