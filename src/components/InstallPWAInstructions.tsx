import { useState } from "react";
import { Smartphone, Download, ChevronDown, ChevronUp, Globe, Compass } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface InstallPWAInstructionsProps {
  className?: string;
}

const InstallPWAInstructions = ({ className = "" }: InstallPWAInstructionsProps) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className={`border-border/50 shadow-lg ${className}`}>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-2xl font-black flex items-center gap-2">
          <Smartphone className="h-5 w-5 md:h-6 md:w-6 text-primary" />
          Zainstaluj aplikację na telefonie
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <p className="text-muted-foreground text-sm md:text-base mb-4">
          ZeroDymu możesz zainstalować jako aplikację na swoim telefonie, aby mieć szybki dostęp do panelu bez otwierania przeglądarki.
        </p>
        
        <Button 
          variant="outline" 
          className="w-full justify-between mb-4"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            {expanded ? "Ukryj instrukcje" : "Pokaż instrukcje instalacji"}
          </span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        {expanded && (
          <div className="space-y-4">
            <Tabs defaultValue="safari" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="safari" className="gap-2">
                  <Compass className="h-4 w-4" />
                  Safari
                </TabsTrigger>
                <TabsTrigger value="chrome" className="gap-2">
                  <Globe className="h-4 w-4" />
                  Chrome
                </TabsTrigger>
              </TabsList>
              
              {/* Safari Instructions */}
              <TabsContent value="safari" className="mt-4 space-y-4">
                <div className="p-4 md:p-6 bg-secondary rounded-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Compass className="h-6 w-6 text-blue-500" />
                    <h3 className="text-base md:text-lg font-bold">Safari (iOS / macOS)</h3>
                  </div>
                  <ol className="space-y-3 text-sm md:text-base">
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">1</span>
                      <span>Otwórz tę stronę w przeglądarce <strong>Safari</strong></span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">2</span>
                      <span>Kliknij ikonę <strong>Udostępnij</strong> (kwadrat ze strzałką w górę) na dole ekranu</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">3</span>
                      <span>Przewiń w dół i wybierz <strong>"Dodaj do ekranu początkowego"</strong></span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">4</span>
                      <span>Kliknij <strong>"Dodaj"</strong> w prawym górnym rogu</span>
                    </li>
                  </ol>
                  <p className="mt-4 text-xs md:text-sm text-muted-foreground">
                    ✅ Aplikacja pojawi się na ekranie głównym jak zwykła aplikacja!
                  </p>
                  <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      <strong>Uwaga:</strong> Safari to jedyna przeglądarka na iOS, która wspiera instalację PWA. Chrome na iPhone nie oferuje tej funkcji.
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* Chrome Instructions */}
              <TabsContent value="chrome" className="mt-4 space-y-4">
                <div className="p-4 md:p-6 bg-secondary rounded-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Globe className="h-6 w-6 text-green-500" />
                    <h3 className="text-base md:text-lg font-bold">Chrome (Android / Desktop)</h3>
                  </div>
                  <ol className="space-y-3 text-sm md:text-base">
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">1</span>
                      <span>Otwórz tę stronę w przeglądarce <strong>Chrome</strong></span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">2</span>
                      <span>Kliknij ikonę <strong>trzy kropki</strong> (⋮) w prawym górnym rogu</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">3</span>
                      <span>Wybierz <strong>"Zainstaluj aplikację"</strong> lub <strong>"Dodaj do ekranu głównego"</strong></span>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold">4</span>
                      <span>Potwierdź klikając <strong>"Zainstaluj"</strong></span>
                    </li>
                  </ol>
                  <p className="mt-4 text-xs md:text-sm text-muted-foreground">
                    ✅ Aplikacja zostanie dodana do ekranu głównego i szuflady aplikacji!
                  </p>
                  <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      <strong>Wskazówka:</strong> Na Androidzie Chrome może automatycznie wyświetlić banner z propozycją instalacji - wystarczy kliknąć "Zainstaluj".
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Benefits */}
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
              <h4 className="font-bold text-sm md:text-base mb-2">🎯 Korzyści z instalacji:</h4>
              <ul className="space-y-1 text-xs md:text-sm text-muted-foreground">
                <li>• Szybki dostęp bez otwierania przeglądarki</li>
                <li>• Pełnoekranowe działanie jak natywna aplikacja</li>
                <li>• Ikona na ekranie głównym</li>
                <li>• Działa offline po załadowaniu</li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InstallPWAInstructions;
