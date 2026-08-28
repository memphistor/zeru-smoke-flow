import { lazy, Suspense, memo } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PageLoader from "@/components/ui/PageLoader";

// Eager load the main landing page for instant first paint
import Index from "./pages/Index";

// Lazy load all other pages for faster initial bundle
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const SystemMetrics = lazy(() => import("./pages/SystemMetrics"));
const CourseModule = lazy(() => import("./pages/CourseModule"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentCanceled = lazy(() => import("./pages/PaymentCanceled"));
const EbookLanding = lazy(() => import("./pages/EbookLanding"));
const EbookDownload = lazy(() => import("./pages/EbookDownload"));
const Help = lazy(() => import("./pages/Help"));
const Materials = lazy(() => import("./pages/Materials"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const NotFound = lazy(() => import("./pages/NotFound"));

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
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
));
LazyRoute.displayName = "LazyRoute";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={0}>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Main page - eagerly loaded for instant first paint */}
          <Route path="/" element={<Index />} />
          
          {/* Lazy loaded routes */}
          <Route path="/auth" element={<LazyRoute element={<Auth />} />} />
          <Route path="/dashboard" element={<LazyRoute element={<Dashboard />} />} />
          <Route path="/sys-m3tr1cs-7x9k2" element={<LazyRoute element={<SystemMetrics />} />} />
          <Route path="/course/module/:moduleNumber" element={<LazyRoute element={<CourseModule />} />} />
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
