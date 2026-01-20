import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  BookOpen, 
  CreditCard, 
  Download, 
  ArrowLeft,
  ShieldCheck,
  TrendingUp,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Purchase {
  id: string;
  user_id: string;
  product_name: string;
  amount: number;
  currency: string;
  status: string;
  purchased_at: string;
  stripe_checkout_session_id: string | null;
}

interface EbookDownload {
  id: string;
  email: string;
  full_name: string;
  downloaded_at: string;
}

interface Profile {
  id: string;
  full_name: string | null;
  created_at: string;
}

interface UserProgress {
  user_id: string;
  completed: boolean;
  module_id: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [ebookDownloads, setEbookDownloads] = useState<EbookDownload[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);

  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate("/auth");
        return;
      }

      setUser(session.user);

      // Check if user has admin role using RPC
      const { data: hasAdminRole, error } = await supabase.rpc('has_role', {
        _user_id: session.user.id,
        _role: 'admin'
      });

      if (error || !hasAdminRole) {
        toast({
          title: "Brak dostępu",
          description: "Nie masz uprawnień administratora.",
          variant: "destructive",
        });
        navigate("/dashboard");
        return;
      }

      setIsAdmin(true);
      await fetchAdminData();
      setLoading(false);
    };

    checkAdminAccess();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, toast]);

  const fetchAdminData = async () => {
    // Fetch all purchases
    const { data: purchasesData } = await supabase
      .from("purchases")
      .select("*")
      .order("purchased_at", { ascending: false });

    if (purchasesData) setPurchases(purchasesData);

    // Fetch ebook downloads
    const { data: ebookData } = await supabase
      .from("ebook_downloads")
      .select("*")
      .order("downloaded_at", { ascending: false });

    if (ebookData) setEbookDownloads(ebookData);

    // Fetch profiles
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (profilesData) setProfiles(profilesData);

    // Fetch user progress
    const { data: progressData } = await supabase
      .from("user_progress")
      .select("*");

    if (progressData) setUserProgress(progressData);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pl-PL", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: currency.toUpperCase()
    }).format(amount / 100);
  };

  // Calculate stats
  const totalRevenue = purchases
    .filter(p => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  const completedPurchases = purchases.filter(p => p.status === "completed").length;
  const totalUsers = profiles.length;
  const totalEbookDownloads = ebookDownloads.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Ładowanie panelu administratora...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate("/dashboard")}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <h1 className="text-lg md:text-xl font-bold">Panel Administratora</h1>
              </div>
            </div>
            <Badge variant="outline" className="hidden sm:flex">
              {user?.email}
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Przychód</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold text-primary">
                {formatCurrency(totalRevenue, "pln")}
              </div>
              <p className="text-xs text-muted-foreground">
                {completedPurchases} zakupów
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Użytkownicy</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Zarejestrowanych
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Zakupy</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold">{completedPurchases}</div>
              <p className="text-xs text-muted-foreground">
                Ukończonych
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">E-book</CardTitle>
              <Download className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold">{totalEbookDownloads}</div>
              <p className="text-xs text-muted-foreground">
                Pobrań
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="purchases" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="purchases" className="text-xs md:text-sm">
              <CreditCard className="h-4 w-4 mr-2 hidden sm:inline" />
              Zakupy
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs md:text-sm">
              <Users className="h-4 w-4 mr-2 hidden sm:inline" />
              Użytkownicy
            </TabsTrigger>
            <TabsTrigger value="ebook" className="text-xs md:text-sm">
              <Download className="h-4 w-4 mr-2 hidden sm:inline" />
              E-book
            </TabsTrigger>
          </TabsList>

          {/* Purchases Tab */}
          <TabsContent value="purchases">
            <Card>
              <CardHeader>
                <CardTitle>Historia zakupów</CardTitle>
                <CardDescription>
                  Wszystkie transakcje w systemie
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Produkt</TableHead>
                        <TableHead>Kwota</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchases.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Brak zakupów
                          </TableCell>
                        </TableRow>
                      ) : (
                        purchases.map((purchase) => (
                          <TableRow key={purchase.id}>
                            <TableCell className="text-xs md:text-sm whitespace-nowrap">
                              {purchase.purchased_at ? formatDate(purchase.purchased_at) : "-"}
                            </TableCell>
                            <TableCell className="text-xs md:text-sm">
                              {purchase.product_name}
                            </TableCell>
                            <TableCell className="text-xs md:text-sm whitespace-nowrap">
                              {formatCurrency(purchase.amount, purchase.currency)}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={purchase.status === "completed" ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {purchase.status === "completed" ? "Zakończony" : purchase.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Zarejestrowani użytkownicy</CardTitle>
                <CardDescription>
                  Lista wszystkich użytkowników
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Imię i nazwisko</TableHead>
                        <TableHead>Data rejestracji</TableHead>
                        <TableHead>Postęp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profiles.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Brak użytkowników
                          </TableCell>
                        </TableRow>
                      ) : (
                        profiles.map((profile) => {
                          const userModulesCompleted = userProgress.filter(
                            p => p.user_id === profile.id && p.completed
                          ).length;
                          return (
                            <TableRow key={profile.id}>
                              <TableCell className="text-xs md:text-sm">
                                {profile.full_name || "Brak nazwy"}
                              </TableCell>
                              <TableCell className="text-xs md:text-sm whitespace-nowrap">
                                {formatDate(profile.created_at)}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {userModulesCompleted} modułów
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Ebook Downloads Tab */}
          <TabsContent value="ebook">
            <Card>
              <CardHeader>
                <CardTitle>Pobrania e-booka</CardTitle>
                <CardDescription>
                  Lista osób, które pobrały darmowy e-book
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Imię i nazwisko</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Data pobrania</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ebookDownloads.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Brak pobrań
                          </TableCell>
                        </TableRow>
                      ) : (
                        ebookDownloads.map((download) => (
                          <TableRow key={download.id}>
                            <TableCell className="text-xs md:text-sm">
                              {download.full_name}
                            </TableCell>
                            <TableCell className="text-xs md:text-sm">
                              {download.email}
                            </TableCell>
                            <TableCell className="text-xs md:text-sm whitespace-nowrap">
                              {formatDate(download.downloaded_at)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
