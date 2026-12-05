import { Suspense, memo } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";

// Eager load the main landing page for instant first paint
import Index from "./pages/Index";

// Lazy load all other pages for faster initial bundle
const Auth = lazyWithRetry(() => import("./pages/Auth"));
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard"));
const SystemMetrics = lazyWithRetry(() => import("./pages/SystemMetrics"));
const CourseApp = lazyWithRetry(() => import("./courses/CourseApp"));
const LegacyCourseRedirect = lazyWithRetry(() => import("./courses/LegacyCourseRedirect"));
const Blog = lazyWithRetry(() => import("./pages/Blog"));
const BlogPost = lazyWithRetry(() => import("./pages/BlogPost"));
const PaymentSuccess = lazyWithRetry(() => import("./pages/PaymentSuccess"));
const PaymentCanceled = lazyWithRetry(() => import("./pages/PaymentCanceled"));
const EbookLanding = lazyWithRetry(() => import("./pages/EbookLanding"));
const EbookDownload = lazyWithRetry(() => import("./pages/EbookDownload"));
const Help = lazyWithRetry(() => import("./pages/Help"));
const Materials = lazyWithRetry(() => import("./pages/Materials"));
const Terms = lazyWithRetry(() => import("./pages/Terms"));
const Privacy = lazyWithRetry(() => import("./pages/Privacy"));
const NotFound = lazyWithRetry(() => import("./pages/NotFound"));

// Configure QueryClient with optimized settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Memoized route wrapper for performance
const LazyRoute = memo(({ element }: { element: React.ReactNode }) => (
  <RouteErrorBoundary>
    <Suspense fallback={<PageLoader />}>{element}</Suspense>
  </RouteErrorBoundary>
));
LazyRoute.displayName = "LazyRoute";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={0}>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Routes>
          {/* Main page - eagerly loaded for instant first paint */}
          <Route path="/" element={<Index />} />
          
          {/* Lazy loaded routes */}
          <Route path="/auth" element={<LazyRoute element={<Auth />} />} />
          <Route path="/dashboard" element={<LazyRoute element={<Dashboard />} />} />
          <Route path="/sys-m3tr1cs-7x9k2" element={<LazyRoute element={<SystemMetrics />} />} />
          {/* Stare adresy -> nowa struktura /course/:courseSlug/... */}
          <Route path="/course/module/*" element={<LazyRoute element={<LegacyCourseRedirect />} />} />
          <Route path="/course/egzamin" element={<LazyRoute element={<LegacyCourseRedirect />} />} />
          {/* Osobna aplikacja kursowa */}
          <Route path="/course/:courseSlug/*" element={<LazyRoute element={<CourseApp />} />} />
          <Route path="/blog" element={<LazyRoute element={<Blog />} />} />
          <Route path="/blog/:slug" element={<LazyRoute element={<BlogPost />} />} />
          <Route path="/payment-success" element={<LazyRoute element={<PaymentSuccess />} />} />
          <Route path="/payment-canceled" element={<LazyRoute element={<PaymentCanceled />} />} />
          <Route path="/darmowy-ebook" element={<LazyRoute element={<EbookLanding />} />} />
          <Route path="/ebook/pobierz" element={<LazyRoute element={<EbookDownload />} />} />
          <Route path="/pomoc" element={<LazyRoute element={<Help />} />} />
          <Route path="/materialy" element={<LazyRoute element={<Materials />} />} />
          <Route path="/regulamin" element={<LazyRoute element={<Terms />} />} />
          <Route path="/polityka-prywatnosci" element={<LazyRoute element={<Privacy />} />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<LazyRoute element={<NotFound />} />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
