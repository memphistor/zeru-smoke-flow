import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Route error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background px-6 text-center">
          <h1 className="text-xl font-bold text-foreground">
            Coś poszło nie tak
          </h1>
          <p className="text-sm text-muted-foreground max-w-sm">
            Nie udało się wczytać tej sekcji. Odśwież stronę lub wróć do panelu.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => window.location.reload()}>Odśwież</Button>
            <Button
              variant="secondary"
              onClick={() => {
                window.location.href = "/dashboard";
              }}
            >
              Panel użytkownika
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
