import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const Privacy = () => {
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
        <h1 className="text-3xl md:text-5xl font-black mb-6 tracking-tight">Polityka prywatności</h1>
        <p className="text-sm text-muted-foreground mb-10">Ostatnia aktualizacja: {new Date().getFullYear()}</p>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">1. Administrator danych</h2>
            <p>
              Administratorem danych osobowych jest <strong className="text-foreground">Filip Pira</strong>, prowadzący działalność gospodarczą pod nazwą ZeroDymu, z siedzibą pod adresem:{" "}
              <strong className="text-foreground">ul. Pietrusińskiego 37/39, 91-009 Łódź</strong>, NIP:{" "}
              <strong className="text-foreground">7262644280</strong>.
            </p>
            <p className="mt-2">
              Kontakt w sprawach danych osobowych:{" "}
              <a href="mailto:kontakt@zerodymu.pl" className="text-primary font-medium">kontakt@zerodymu.pl</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">2. Jakie dane zbieramy</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>adres e-mail (założenie konta, zakup kursu, pobranie darmowego ebooka),</li>
              <li>dane o postępach w kursie i wpisy w trackerze (wprowadzane dobrowolnie),</li>
              <li>dane transakcyjne przetwarzane przez operatora płatności Stripe (nie przechowujemy danych kart),</li>
              <li>anonimowe dane analityczne o korzystaniu ze strony.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">3. Cel i podstawa prawna</h2>
            <p>
              Dane przetwarzamy w celu realizacji umowy (art. 6 ust. 1 lit. b RODO), wypełnienia obowiązków
              podatkowo-księgowych (lit. c) oraz w prawnie uzasadnionym interesie administratora — analityka
              i bezpieczeństwo serwisu (lit. f). Wysyłka materiałów marketingowych odbywa się wyłącznie na
              podstawie zgody (lit. a), którą można w każdej chwili cofnąć.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">4. Odbiorcy danych</h2>
            <p>
              Dane mogą być przekazywane podmiotom przetwarzającym: dostawcy hostingu i bazy danych, operatorowi
              płatności Stripe, dostawcy poczty transakcyjnej (Resend) oraz narzędziom analitycznym. Podmioty te
              przetwarzają dane wyłącznie na nasze polecenie.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">5. Okres przechowywania</h2>
            <p>
              Dane konta przechowujemy przez czas posiadania konta. Dane transakcyjne — przez okres wymagany
              przepisami podatkowymi (5 lat). Dane z zapisu na ebook — do momentu cofnięcia zgody.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">6. Twoje prawa</h2>
            <p>
              Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia
              danych, sprzeciwu oraz cofnięcia zgody. Przysługuje Ci też skarga do Prezesa Urzędu Ochrony Danych
              Osobowych. Aby skorzystać z praw, napisz na kontakt@zerodymu.pl.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">7. Pliki cookies</h2>
            <p>
              Serwis korzysta z plików cookies i pamięci przeglądarki (localStorage) w celu utrzymania sesji
              logowania, zapamiętania motywu (jasny/ciemny) oraz w celach analitycznych. Możesz zarządzać
              cookies w ustawieniach przeglądarki; wyłączenie cookies może uniemożliwić logowanie.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">8. Bezpieczeństwo</h2>
            <p>
              Połączenie z serwisem jest szyfrowane (SSL/TLS), a dostęp do danych chroniony politykami dostępu
              na poziomie bazy danych. Płatności obsługuje certyfikowany operator zgodny z PCI DSS.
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

export default Privacy;
