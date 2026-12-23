import { trackPage } from "@/lib/rental";
import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Discount from "./pages/Discount";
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
    if (location !== previous.current) trackPage();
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
