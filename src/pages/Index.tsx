import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import heroImage from "@/assets/hero-bg.jpg";

gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const benefitsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hero parallax effect
    if (heroRef.current) {
      gsap.to(heroRef.current.querySelector(".hero-bg"), {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.from(heroRef.current.querySelector(".hero-content"), {
        opacity: 0,
        y: 50,
        duration: 1,
        delay: 0.3,
      });
    }

    // Benefits fade-in animation
    if (benefitsRef.current) {
      const benefits = benefitsRef.current.querySelectorAll(".benefit-card");
      benefits.forEach((benefit, index) => {
        gsap.from(benefit, {
          opacity: 0,
          y: 50,
          duration: 0.8,
          delay: index * 0.2,
          scrollTrigger: {
            trigger: benefit,
            start: "top 80%",
            end: "top 50%",
            toggleActions: "play none none reverse",
          },
        });
      });
    }

    // Smooth scroll for navigation
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(
          link.getAttribute("href") || ""
        );
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }, []);

  const testimonials = [
    {
      name: "Anna Kowalska",
      text: "Po 15 latach palenia wreszcie się uwolniłam! Metoda małych kroków naprawdę działa.",
      rating: 5,
    },
    {
      name: "Marcin Nowak",
      text: "Próbowałem wiele razy, ale dopiero ten kurs pomógł mi zrozumieć WHY i JAK. Polecam!",
      rating: 5,
    },
    {
      name: "Ewa Wiśniewska",
      text: "Świetna inwestycja. Podejście oparte na ikigai i kaizen sprawiło, że było łatwiej niż myślałam.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 w-full bg-background/80 backdrop-blur-md z-50 border-b border-border shadow-soft">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold bg-gradient-hero bg-clip-text text-transparent">
              ZeroDymu
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex gap-8">
              <a href="#home" className="text-foreground hover:text-primary transition-colors">
                Home
              </a>
              <a href="#o-kursie" className="text-foreground hover:text-primary transition-colors">
                O kursie
              </a>
              <a href="#opinie" className="text-foreground hover:text-primary transition-colors">
                Opinie
              </a>
              <a href="#kup" className="text-foreground hover:text-primary transition-colors">
                Kup
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-foreground"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <i className={`fas ${isMenuOpen ? "fa-times" : "fa-bars"} text-xl`}></i>
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 flex flex-col gap-4 pb-4">
              <a
                href="#home"
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </a>
              <a
                href="#o-kursie"
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                O kursie
              </a>
              <a
                href="#opinie"
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Opinie
              </a>
              <a
                href="#kup"
                className="text-foreground hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Kup
              </a>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
      >
        <div className="hero-bg absolute inset-0 w-full h-[120%] -top-[10%]">
          <img
            src={heroImage}
            alt="Hero background"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-hero opacity-50"></div>
        </div>

        <div className="hero-content container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground">
            Opanuj metodę <br />
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              ikigai i kaizen
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Skończ z nałogiem palenia małymi krokami. Odkryj skuteczną metodę,
            która zmieni Twoje życie na zawsze.
          </p>
          <Button
            size="lg"
            className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow transition-all duration-300 hover:scale-105"
          >
            <a href="#kup">Kup teraz za 97 zł</a>
          </Button>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <i className="fas fa-chevron-down text-3xl text-primary"></i>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        id="o-kursie"
        ref={benefitsRef}
        className="py-20 bg-gradient-subtle"
      >
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-foreground">
            Co zyskasz?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="benefit-card shadow-soft border-border bg-card hover:shadow-glow transition-all duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-hero rounded-full flex items-center justify-center">
                  <i className="fas fa-brain text-3xl text-primary-foreground"></i>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-card-foreground">
                  Metoda ikigai
                </h3>
                <p className="text-muted-foreground">
                  Odkryj swoje WHY i znajdź głęboką motywację do zmiany. Zrozumiesz,
                  dlaczego warto żyć bez dymu.
                </p>
              </CardContent>
            </Card>

            <Card className="benefit-card shadow-soft border-border bg-card hover:shadow-glow transition-all duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-hero rounded-full flex items-center justify-center">
                  <i className="fas fa-chart-line text-3xl text-primary-foreground"></i>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-card-foreground">
                  Filozofia kaizen
                </h3>
                <p className="text-muted-foreground">
                  Małe kroki, wielkie zmiany. Systematyczne podejście, które eliminuje
                  stres i zwiększa skuteczność.
                </p>
              </CardContent>
            </Card>

            <Card className="benefit-card shadow-soft border-border bg-card hover:shadow-glow transition-all duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-hero rounded-full flex items-center justify-center">
                  <i className="fas fa-shield-alt text-3xl text-primary-foreground"></i>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-card-foreground">
                  Trwałe efekty
                </h3>
                <p className="text-muted-foreground">
                  Nie tylko rzucisz palenie, ale zmienisz sposób myślenia. Zyskasz
                  narzędzia na całe życie.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="opinie" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-foreground">
            Co mówią absolwenci?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="shadow-soft border-border bg-card hover:shadow-glow transition-all duration-300"
              >
                <CardContent className="p-8">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <i key={i} className="fas fa-star text-primary"></i>
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 italic">
                    "{testimonial.text}"
                  </p>
                  <p className="font-bold text-card-foreground">
                    - {testimonial.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Purchase Section */}
      <section id="kup" className="py-20 bg-gradient-subtle">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-glow border-border bg-card">
              <CardContent className="p-8 md:p-12">
                <h2 className="text-4xl font-bold text-center mb-6 text-card-foreground">
                  Zacznij swoją zmianę dzisiaj
                </h2>
                <p className="text-center text-muted-foreground mb-8">
                  Dołącz do setek osób, które pożegnały się z nałogiem dzięki
                  metodzie ZeroDymu
                </p>

                <form className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-card-foreground">
                      Imię
                    </label>
                    <Input
                      type="text"
                      placeholder="Wpisz swoje imię"
                      className="w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-card-foreground">
                      Email
                    </label>
                    <Input
                      type="email"
                      placeholder="twoj@email.pl"
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="bg-secondary p-6 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-lg font-medium text-secondary-foreground">
                        Kurs ZeroDymu
                      </span>
                      <span className="text-3xl font-bold text-primary">97 zł</span>
                    </div>
                    <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                      <li className="flex items-center gap-2">
                        <i className="fas fa-check text-primary"></i>
                        Dostęp do wszystkich modułów
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-check text-primary"></i>
                        Materiały do pobrania
                      </li>
                      <li className="flex items-center gap-2">
                        <i className="fas fa-check text-primary"></i>
                        Wsparcie społeczności
                      </li>
                    </ul>
                  </div>

                  {/* Stripe Payment Integration Placeholder */}
                  <div className="border-2 border-dashed border-border p-6 rounded-lg text-center">
                    <i className="fas fa-credit-card text-4xl text-muted-foreground mb-3"></i>
                    <p className="text-muted-foreground text-sm">
                      Integracja płatności Stripe
                      <br />
                      <code className="text-xs bg-muted px-2 py-1 rounded mt-2 inline-block">
                        {`// Stripe.js integration here`}
                      </code>
                    </p>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full text-lg py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow transition-all duration-300 hover:scale-105"
                  >
                    Kup teraz i zacznij zmianę
                  </Button>
                </form>

                <div className="mt-8 p-6 bg-accent rounded-lg text-center">
                  <i className="fas fa-shield-alt text-3xl text-accent-foreground mb-3"></i>
                  <p className="font-bold text-accent-foreground mb-2">
                    Gwarancja zwrotu pieniędzy
                  </p>
                  <p className="text-sm text-accent-foreground/80">
                    Jeśli w ciągu 30 dni nie będziesz zadowolony, zwrócimy Ci każdą
                    złotówkę. Bez pytań.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <div className="text-2xl font-bold mb-2">ZeroDymu</div>
              <p className="text-sm opacity-80">
                © 2024 ZeroDymu. Wszelkie prawa zastrzeżone.
              </p>
            </div>

            <div className="flex gap-6">
              <a
                href="#"
                className="text-2xl hover:text-primary transition-colors"
                aria-label="Facebook"
              >
                <i className="fab fa-facebook"></i>
              </a>
              <a
                href="#"
                className="text-2xl hover:text-primary transition-colors"
                aria-label="Instagram"
              >
                <i className="fab fa-instagram"></i>
              </a>
              <a
                href="#"
                className="text-2xl hover:text-primary transition-colors"
                aria-label="Twitter"
              >
                <i className="fab fa-twitter"></i>
              </a>
              <a
                href="#"
                className="text-2xl hover:text-primary transition-colors"
                aria-label="LinkedIn"
              >
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
