import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Calendar, User } from "lucide-react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { useCourseAccess } from "@/hooks/useCourseAccess";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author_name: string;
  published_at: string;
  reading_time: number;
  category: string;
}

const Blog = () => {
  const navigate = useNavigate();
  const { hasAccess } = useCourseAccess();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/90 border-b border-border">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Strona główna</span>
                <span className="sm:hidden">Wróć</span>
              </Button>
              <button onClick={() => navigate("/")} className="text-lg md:text-xl font-bold cursor-pointer hover:text-primary transition-colors" aria-label="ZeroDymu - strona główna">ZeroDymu</button>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Panel użytkownika</span>
              <span className="sm:hidden">Panel</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 md:py-20 border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 md:mb-6">
            Blog ZeroDymu
          </h1>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto px-2">
            Odkryj praktyczne porady, inspiracje i naukowe podstawy metody małych kroków
            w rzucaniu palenia.
          </p>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {loading ? (
            <div className="text-center text-muted-foreground">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              Ładowanie artykułów...
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center text-muted-foreground">
              Brak artykułów do wyświetlenia.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4 md:gap-8">
              {posts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-all hover:border-primary/50">
                    <CardHeader className="p-4 md:p-6">
                      <div className="flex flex-wrap items-center gap-2 mb-2 md:mb-3">
                        <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                        <div className="flex items-center text-xs md:text-sm text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" />
                          {post.reading_time} min
                        </div>
                      </div>
                      <CardTitle className="text-lg md:text-2xl hover:text-primary transition-colors">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="text-sm md:text-base mt-2">
                        {post.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      <div className="flex items-center justify-between text-xs md:text-sm text-muted-foreground">
                        <span>{post.author_name}</span>
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {format(new Date(post.published_at), "d MMM yyyy", { locale: pl })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section - ukryta dla osób, które mają już kurs */}
      {!hasAccess && (
        <section className="py-12 md:py-20 border-t border-border">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6">
              Gotowy na pierwsze kroki?
            </h2>
            <p className="text-base md:text-xl text-muted-foreground mb-6 md:mb-8 px-2">
              Poznaj pełny system ZeroDymu i zacznij swoją drogę do wolności od nałogu.
            </p>
            <Button size="lg" onClick={() => navigate("/#offer")} className="h-12 md:h-14 px-6 md:px-10 text-sm md:text-base">
              Sprawdź kurs ZeroDymu
            </Button>
          </div>
        </section>
      )}

    </div>
  );
};

export default Blog;
