import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogIn, UserPlus, ArrowLeft } from "lucide-react";
import { z } from "zod";

const passwordSchema = z.string()
  .min(8, { message: "Hasło musi mieć minimum 8 znaków" })
  .regex(/[A-Z]/, { message: "Hasło musi zawierać przynajmniej jedną wielką literę" })
  .regex(/[a-z]/, { message: "Hasło musi zawierać przynajmniej jedną małą literę" })
  .regex(/[0-9]/, { message: "Hasło musi zawierać przynajmniej jedną cyfrę" })
  .regex(/[^A-Za-z0-9]/, { message: "Hasło musi zawierać przynajmniej jeden znak specjalny (!@#$%^&*)" });

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Nieprawidłowy adres email" }),
  password: z.string().min(1, { message: "Hasło jest wymagane" }),
});

const signUpSchema = z.object({
  email: z.string().trim().email({ message: "Nieprawidłowy adres email" }),
  password: passwordSchema,
  fullName: z.string().trim().min(2, { message: "Imię i nazwisko musi mieć minimum 2 znaki" }),
});

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; fullName?: string }>({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // IMPORTANT: Set up auth listener BEFORE checking session
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        if (session) {
          navigate("/dashboard");
        }
      }
    });

    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/dashboard");
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const validateForm = () => {
    setErrors({});
    
    try {
      if (isLogin) {
        loginSchema.parse({ email, password });
      } else {
        signUpSchema.parse({ email, password, fullName });
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string; fullName?: string } = {};
        error.errors.forEach((err) => {
          const field = err.path[0] as string;
          fieldErrors[field as keyof typeof fieldErrors] = err.message;
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const getErrorMessage = (error: any): string => {
    const message = error.message?.toLowerCase() || "";
    
    if (message.includes("invalid login credentials")) {
      return "Nieprawidłowy email lub hasło";
    }
    if (message.includes("user already registered") || message.includes("already registered")) {
      return "Ten email jest już zarejestrowany. Spróbuj się zalogować.";
    }
    if (message.includes("email not confirmed")) {
      return "Email nie został potwierdzony. Sprawdź swoją skrzynkę.";
    }
    if (message.includes("password") && message.includes("weak")) {
      return "Hasło jest zbyt słabe. Użyj minimum 8 znaków, wielką literę, cyfrę i znak specjalny.";
    }
    if (message.includes("rate limit") || message.includes("too many requests")) {
      return "Zbyt wiele prób. Spróbuj ponownie za chwilę.";
    }
    if (message.includes("network") || message.includes("fetch")) {
      return "Błąd połączenia. Sprawdź internet i spróbuj ponownie.";
    }
    
    return error.message || "Wystąpił nieoczekiwany błąd";
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        
        if (error) throw error;
        
        // Na mobile pomijamy toast — zasłania widok i trudno go zamknąć
        if (typeof window !== "undefined" && window.innerWidth >= 768) {
          toast({
            title: "Zalogowano pomyślnie",
            description: "Witaj z powrotem!",
          });
        }

        navigate("/dashboard");
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        
        if (error) throw error;
        
        toast({
          title: "Konto utworzone",
          description: "Możesz się teraz zalogować.",
        });
        navigate("/dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Błąd",
        description: getErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/10 px-4">
      <Card className="w-full max-w-md shadow-2xl border-border/50">
        <CardHeader className="space-y-1">
          <Link to="/" className="flex items-center justify-center gap-2 group mb-2">
            <ArrowLeft className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">Powrót</span>
          </Link>
          <CardTitle className="text-2xl md:text-3xl font-black text-center">
            <Link to="/" className="hover:text-primary transition-colors">
              ZeroDymu
            </Link>
          </CardTitle>
          <CardDescription className="text-center text-sm md:text-base">
            {isLogin ? "Zaloguj się do swojego konta" : "Stwórz nowe konto"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Imię i nazwisko</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Jan Kowalski"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                  className={`h-11 ${errors.fullName ? 'border-destructive' : ''}`}
                />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName}</p>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="twoj@email.pl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`h-11 ${errors.email ? 'border-destructive' : ''}`}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Hasło</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className={`h-11 ${errors.password ? 'border-destructive' : ''}`}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full h-11 md:h-12 text-sm md:text-base font-semibold"
              disabled={loading}
            >
              {loading ? (
                "Ładowanie..."
              ) : isLogin ? (
                <>
                  <LogIn className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                  Zaloguj się
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                  Utwórz konto
                </>
              )}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setErrors({});
              }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
            >
              {isLogin
                ? "Nie masz konta? Zarejestruj się"
                : "Masz już konto? Zaloguj się"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}