import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-lg md:text-2xl font-bold hover:text-primary transition-colors">ZeroDymu</button>
          <Button variant="ghost" size="sm" className="gap-2" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4" /> Powrót
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 md:px-6 py-10 md:py-16 max-w-3xl">
        <h1 className="text-3xl md:text-5xl font-black mb-6 tracking-tight">Regulamin</h1>
        <p className="text-sm text-muted-foreground mb-10">Ostatnia aktualizacja: {new Date().getFullYear()}</p>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§1. Postanowienia ogólne</h2>
            <p>
              Niniejszy Regulamin określa zasady sprzedaży i korzystania z kursu online „ZeroDymu”, dostępnego
              pod adresem memphistor.github.io/zeru-smoke-flow (dalej: „Serwis”). Złożenie zamówienia oznacza akceptację Regulaminu.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§2. Sprzedawca</h2>
            <p>
              Sprzedawcą jest <strong className="text-foreground">Filip Pira</strong>, prowadzący działalność gospodarczą pod nazwą ZeroDymu, z siedzibą pod adresem:{" "}
              <strong className="text-foreground"> ul. Pietrusińskiego 37/39, 91-009 Łódź</strong>, NIP:{" "}
              <strong className="text-foreground">7262644280</strong>.
            </p>
            <p className="mt-2">
              Kontakt w sprawach zamówień, reklamacji i odstąpienia od umowy:{" "}
              <a href="mailto:kontakt@zerodymu.pl" className="text-primary font-medium">kontakt@zerodymu.pl</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§3. Przedmiot umowy</h2>
            <p>
              Przedmiotem umowy jest dostęp do treści cyfrowych: kursu online składającego się z 6 modułów wideo,
              materiałów PDF, trackera postępów oraz dostępu do panelu użytkownika. Dostęp jest bezterminowy
              i przypisany do konta Kupującego.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§4. Cena i płatność</h2>
            <p>
              Cena kursu wynosi 97 zł brutto (cena promocyjna; cena regularna 197 zł). Płatności obsługuje
              operator Stripe. Serwis nie przechowuje danych kart płatniczych. Po zaksięgowaniu płatności
              Kupujący otrzymuje e-mail z danymi dostępowymi.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§5. Prawo odstąpienia od umowy</h2>
            <p>
              Konsument ma prawo odstąpić od umowy w terminie 14 dni bez podania przyczyny. Ponieważ przedmiotem
              umowy są treści cyfrowe dostarczane przed upływem tego terminu, Kupujący przy zakupie wyraża zgodę
              na natychmiastowe dostarczenie treści i przyjmuje do wiadomości utratę ustawowego prawa odstąpienia.
            </p>
            <p className="mt-2">
              Niezależnie od powyższego Sprzedawca udziela <span className="font-semibold text-foreground">umownej
              gwarancji satysfakcji: 14 dni na zwrot 100% ceny</span> bez podania przyczyny. Wystarczy wiadomość
              na kontakt@zerodymu.pl. Zwrot następuje tą samą metodą płatności, do 14 dni od zgłoszenia.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§6. Reklamacje</h2>
            <p>
              Reklamacje dotyczące działania Serwisu lub treści kursu należy zgłaszać na kontakt@zerodymu.pl.
              Reklamacja rozpatrywana jest w terminie do 14 dni od otrzymania zgłoszenia.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§7. Prawa autorskie</h2>
            <p>
              Wszystkie materiały kursu są chronione prawem autorskim. Zakup uprawnia do korzystania z nich
              wyłącznie na własny użytek. Zabronione jest udostępnianie, kopiowanie i odsprzedaż materiałów.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§8. Zastrzeżenie zdrowotne</h2>
            <p>
              Kurs ma charakter edukacyjny i motywacyjny. Nie stanowi porady medycznej ani nie zastępuje konsultacji
              z lekarzem. W przypadku chorób współistniejących zalecamy konsultację z lekarzem przed zmianą nawyków.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">§9. Postanowienia końcowe</h2>
            <p>
              W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego
              oraz ustawy o prawach konsumenta. Konsument może skorzystać z pozasądowych sposobów rozpatrywania
              reklamacji, w tym platformy ODR Komisji Europejskiej.
            </p>
          </section>
        </div>
      </main>

      <footer className="py-10 border-t">
        <div className="container mx-auto px-4 md:px-6 text-center text-xs md:text-sm text-muted-foreground">
          © {new Date().getFullYear()} ZeroDymu ·{" "}
          <a href="mailto:kontakt@zerodymu.pl" className="hover:text-foreground transition-colors">kontakt@zerodymu.pl</a>
        </div>
      </footer>
    </div>
  );
};

export default Terms;
