import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t-4 border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground font-medium flex items-center justify-center gap-2 flex-wrap">
            <span>© 2026. Built with</span>
            <Heart className="h-4 w-4 text-primary fill-primary animate-float" />
            <span>using</span>
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-secondary font-bold transition-colors underline decoration-2 underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
