import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar, Share2, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useCourseAccess } from "@/hooks/useCourseAccess";

interface BlogPostData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author_name: string;
  published_at: string;
  reading_time: number;
  category: string;
  featured_image: string | null;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { hasAccess } = useCourseAccess();
  const [post, setPost] = useState<BlogPostData | null>(null);
  const [loading, setLoading] = useState(true);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (slug) {
      fetchPost();
    }
  }, [slug]);

  useEffect(() => {
    if (post && articleRef.current && !prefersReducedMotion()) {
      // Animate content on load
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".blog-header",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
        );
        gsap.fromTo(
          ".blog-content",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, delay: 0.2, ease: "power2.out" }
        );
        gsap.fromTo(
          ".blog-cta",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.4, ease: "power2.out" }
        );
      }, articleRef);

      return () => ctx.revert();
    }
  }, [post]);

  const fetchPost = async () => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (error) throw error;
      setPost(data);
    } catch (error) {
      console.error("Error fetching blog post:", error);
      toast({
        title: "Błąd",
        description: "Nie udało się załadować artykułu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: post?.title,
        text: post?.excerpt,
        url: window.location.href,
      });
    } catch (error) {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link skopiowany",
        description: "Link do artykułu został skopiowany do schowka.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Ładowanie artykułu...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="p-8 md:p-12 max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl md:text-3xl font-black mb-4 tracking-tight">
            Artykuł nie znaleziony
          </h2>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            Nie udało się znaleźć tego artykułu. Możliwe, że został usunięty lub link jest nieprawidłowy.
          </p>
          <Button onClick={() => navigate("/blog")} size="lg" className="w-full sm:w-auto">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Wróć do bloga
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/90 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate("/blog")}
                className="hover:bg-muted/50 transition-all gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Wszystkie artykuły</span>
                <span className="sm:hidden font-medium">Blog</span>
              </Button>
              <button onClick={() => navigate("/")} className="text-lg md:text-xl font-bold cursor-pointer hover:text-primary transition-colors" aria-label="ZeroDymu - strona główna">ZeroDymu</button>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleShare}
                className="hover:bg-muted/50 transition-all"
              >
                <Share2 className="h-4 w-4" />
              </Button>
              {hasAccess ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  className="hidden sm:flex"
                >
                  Panel użytkownika
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => navigate("/#purchase")}
                  className="hidden sm:flex"
                >
                  Kup kurs
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Article */}
      <article ref={articleRef} className="py-8 md:py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Article Header */}
          <header className="blog-header mb-8 md:mb-12 lg:mb-16">
            <div className="flex flex-wrap items-center gap-3 mb-4 md:mb-6">
              <Badge 
                variant="secondary" 
                className="text-xs font-semibold tracking-wide uppercase bg-primary/10 text-primary border-0"
              >
                {post.category}
              </Badge>
              <div className="flex items-center text-xs md:text-sm text-muted-foreground font-medium">
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                {post.reading_time} min czytania
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 md:mb-6 leading-[1.1] tracking-tight text-foreground">
              {post.title}
            </h1>

            <p className="text-base md:text-lg lg:text-xl text-muted-foreground mb-6 md:mb-8 leading-relaxed">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-6 border-t border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {post.author_name.charAt(0)}
                  </span>
                </div>
                <span className="font-semibold text-foreground">{post.author_name}</span>
              </div>
              <div className="flex items-center font-medium">
                <Calendar className="h-3.5 w-3.5 mr-1.5" />
                {format(new Date(post.published_at), "d MMMM yyyy", { locale: pl })}
              </div>
            </div>
          </header>

          {/* Article Content - Markdown */}
          <div className="blog-content">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-black mt-12 md:mt-16 mb-4 md:mb-6 tracking-tight text-foreground leading-tight">
                    {children}
                  </h2>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-black mt-10 md:mt-14 mb-4 md:mb-5 tracking-tight text-foreground leading-tight">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold mt-8 md:mt-10 mb-3 md:mb-4 text-foreground leading-snug">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="text-base md:text-lg font-bold mt-6 md:mt-8 mb-2 md:mb-3 text-foreground">
                    {children}
                  </h4>
                ),
                p: ({ children }) => (
                  <p className="text-base md:text-lg text-foreground/85 leading-relaxed mb-4 md:mb-6">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="my-4 md:my-6 ml-4 md:ml-6 space-y-2 md:space-y-3">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="my-4 md:my-6 ml-4 md:ml-6 space-y-2 md:space-y-3 list-decimal">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="text-base md:text-lg text-foreground/85 leading-relaxed pl-2 relative before:content-[''] before:absolute before:left-[-1rem] before:top-[0.6em] before:w-1.5 before:h-1.5 before:bg-primary before:rounded-full list-none">
                    {children}
                  </li>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-foreground">{children}</strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-foreground/90">{children}</em>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-6 md:my-8 pl-4 md:pl-6 border-l-4 border-primary bg-primary/5 py-4 pr-4 rounded-r-lg italic text-foreground/80">
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => (
                  <a 
                    href={href} 
                    className="text-primary font-medium underline underline-offset-4 hover:text-primary/80 transition-colors"
                    target={href?.startsWith("http") ? "_blank" : undefined}
                    rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {children}
                  </a>
                ),
                code: ({ children }) => (
                  <code className="text-primary bg-muted/50 px-1.5 py-0.5 rounded font-mono text-sm">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="my-6 md:my-8 p-4 md:p-6 bg-muted/30 border border-border rounded-lg overflow-x-auto">
                    {children}
                  </pre>
                ),
                hr: () => (
                  <hr className="my-8 md:my-12 border-t border-border" />
                ),
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>

          {/* CTA Card - ukryta dla osób, które mają już kurs */}
          {!hasAccess && (
            <Card className="blog-cta mt-12 md:mt-16 lg:mt-20 p-6 md:p-8 lg:p-10 bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border-primary/20 relative overflow-hidden">
              {/* Decorative element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

              <div className="relative">
                <Badge className="mb-4 bg-primary/20 text-primary border-0 font-semibold">
                  Dołącz do kursu
                </Badge>
                <h3 className="text-xl md:text-2xl lg:text-3xl font-black mb-3 md:mb-4 tracking-tight text-foreground">
                  Podobał Ci się ten artykuł?
                </h3>
                <p className="text-sm md:text-base lg:text-lg text-muted-foreground mb-6 md:mb-8 leading-relaxed max-w-xl">
                  Poznaj pełny kurs ZeroDymu i zacznij swoją drogę do wolności od nałogu
                  metodą małych kroków. Dołącz do grona osób, które odzyskały kontrolę nad swoim życiem.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    size="lg"
                    onClick={() => navigate("/#purchase")}
                    className="font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    Sprawdź kurs za 97 zł
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("/darmowy-ebook")}
                    className="font-medium"
                  >
                    Pobierz darmowy ebook
                  </Button>
                </div>
              </div>
            </Card>
          )}


          {/* Back to blog */}
          <div className="mt-8 md:mt-12 pt-8 border-t border-border text-center">
            <Button 
              variant="ghost" 
              onClick={() => navigate("/blog")}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Wróć do wszystkich artykułów
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
};

export default BlogPost;
