import { useState, useMemo } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { DecadeFilter } from "./components/DecadeFilter";
import { TimelineView } from "./components/TimelineView";
import { useGetToys } from "./hooks/useQueries";
import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";

function App() {
  const [selectedDecade, setSelectedDecade] = useState<number | null>(null);
  const { data: toys, isLoading, error } = useGetToys();

  const availableDecades = useMemo(() => {
    if (!toys) return [];
    const decades = new Set<number>();
    toys.forEach((toy) => {
      const decade = Math.floor(Number(toy.year) / 10) * 10;
      decades.add(decade);
    });
    return Array.from(decades).sort();
  }, [toys]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-4 py-8">
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl bg-gradient-to-r from-primary via-accent to-secondary text-gradient animate-slide-in">
            Explore the Timeline
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
            Discover iconic toys from the 1980s onwards. Filter by decade and explore
            the evolution of play.
          </p>
        </section>

        {/* Decade Filter */}
        <section className="py-4">
          <DecadeFilter
            selectedDecade={selectedDecade}
            onSelectDecade={setSelectedDecade}
            availableDecades={availableDecades}
          />
        </section>

        {/* Timeline */}
        <section className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <p className="text-lg font-display text-muted-foreground">
                  Loading toys...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center space-y-3">
                <p className="text-2xl font-display text-destructive">Error</p>
                <p className="text-muted-foreground">
                  Failed to load toys. Please try again later.
                </p>
              </div>
            </div>
          ) : (
            <TimelineView toys={toys || []} selectedDecade={selectedDecade} />
          )}
        </section>
      </main>

      <Footer />
      <Toaster />
    </div>
  );
}

export default App;
