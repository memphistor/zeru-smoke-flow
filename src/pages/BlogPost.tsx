import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar, Share2 } from "lucide-react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author_name: string;
  published_at: string;
  reading_time: number;
  category: string;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchPost();
    }
  }, [slug]);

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
      // Fallback - copy to clipboard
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
        <p className="text-muted-foreground">Ładowanie artykułu...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h2 className="text-2xl font-bold mb-4">Artykuł nie znaleziony</h2>
          <p className="text-muted-foreground mb-6">
            Nie udało się znaleźć tego artykułu.
          </p>
          <Button onClick={() => navigate("/blog")}>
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
        <div className="container mx-auto px-4 py-3 md:py-5">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/blog")}
              className="hover:bg-muted/50 transition-all"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline font-medium">Wszystkie artykuły</span>
              <span className="sm:hidden font-medium">Blog</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleShare}
              className="hover:bg-muted/50 transition-all"
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Article */}
      <article className="py-8 md:py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Article Header */}
          <header className="mb-8 md:mb-16">
            <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-4 md:mb-6">
              <Badge variant="secondary" className="text-xs font-medium tracking-wide uppercase">
                {post.category}
              </Badge>
              <div className="flex items-center text-xs md:text-sm text-muted-foreground/80 font-medium">
                <Clock className="h-3 w-3 md:h-3.5 md:w-3.5 mr-1 md:mr-1.5" />
                {post.reading_time} min
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black mb-4 md:mb-8 leading-tight tracking-tight text-foreground">
              {post.title}
            </h1>

            <p className="text-base md:text-xl lg:text-2xl text-muted-foreground/90 mb-6 md:mb-10 leading-relaxed font-light">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs md:text-sm text-muted-foreground/70 pt-4 md:pt-8 border-t border-border/50">
              <span className="font-semibold text-foreground">{post.author_name}</span>
              <div className="flex items-center font-medium">
                <Calendar className="h-3 w-3 md:h-3.5 md:w-3.5 mr-1 md:mr-1.5" />
                {format(new Date(post.published_at), "d MMMM yyyy", { locale: pl })}
              </div>
            </div>
          </header>

          {/* Article Content */}
          <div 
            className="prose prose-sm md:prose-lg lg:prose-xl dark:prose-invert max-w-none
              prose-headings:font-black prose-headings:tracking-tight prose-headings:text-foreground
              prose-h2:text-xl md:prose-h2:text-3xl lg:prose-h2:text-4xl prose-h2:mt-8 md:prose-h2:mt-16 prose-h2:mb-4 md:prose-h2:mb-6 prose-h2:leading-tight
              prose-h3:text-lg md:prose-h3:text-2xl lg:prose-h3:text-3xl prose-h3:mt-6 md:prose-h3:mt-12 prose-h3:mb-3 md:prose-h3:mb-5 prose-h3:leading-snug
              prose-h4:text-base md:prose-h4:text-xl lg:prose-h4:text-2xl prose-h4:mt-4 md:prose-h4:mt-8 prose-h4:mb-2 md:prose-h4:mb-4
              prose-p:text-foreground/85 prose-p:leading-relaxed prose-p:mb-4 md:prose-p:mb-6 prose-p:font-normal
              prose-ul:my-4 md:prose-ul:my-8 prose-ul:space-y-2 md:prose-ul:space-y-3 
              prose-li:text-foreground/85 prose-li:leading-relaxed prose-li:pl-1 md:prose-li:pl-2
              prose-li:marker:text-primary
              prose-strong:text-foreground prose-strong:font-bold
              prose-a:text-primary prose-a:no-underline prose-a:font-medium 
              hover:prose-a:underline prose-a:underline-offset-4
              prose-blockquote:border-l-4 prose-blockquote:border-primary 
              prose-blockquote:pl-4 md:prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-foreground/70
              prose-code:text-primary prose-code:bg-muted/50 prose-code:px-1 md:prose-code:px-1.5 prose-code:py-0.5 
              prose-code:rounded prose-code:font-mono prose-code:text-xs md:prose-code:text-sm prose-code:font-normal
              prose-pre:bg-muted/30 prose-pre:border prose-pre:border-border/50"
            dangerouslySetInnerHTML={{ 
              __html: post.content
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n\n/g, '</p><p>')
                .replace(/^# (.*$)/gim, '<h2>$1</h2>')
                .replace(/^## (.*$)/gim, '<h3>$1</h3>')
                .replace(/^### (.*$)/gim, '<h4>$1</h4>')
                .replace(/^- (.*$)/gim, '<li>$1</li>')
                .replace(/<\/li>\n<li>/gim, '</li><li>')
                .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
            }} 
          />

          {/* CTA Card */}
          <Card className="mt-12 md:mt-20 p-6 md:p-10 lg:p-12 bg-gradient-to-br from-primary/[0.03] to-primary/[0.08] border-primary/10 backdrop-blur-sm">
            <h3 className="text-xl md:text-2xl lg:text-3xl font-black mb-3 md:mb-4 tracking-tight text-foreground">
              Podobał Ci się ten artykuł?
            </h3>
            <p className="text-sm md:text-lg text-muted-foreground/80 mb-6 md:mb-8 leading-relaxed font-light">
              Poznaj pełny kurs ZeroDymu i zacznij swoją drogę do wolności od nałogu
              metodą małych kroków.
            </p>
            <Button 
              size="lg" 
              onClick={() => navigate("/#offer")}
              className="font-semibold text-sm md:text-base px-6 md:px-8 py-5 md:py-6 shadow-lg hover:shadow-xl transition-all"
            >
              Sprawdź kurs ZeroDymu
            </Button>
          </Card>
        </div>
      </article>
    </div>
  );
};

export default BlogPost;
