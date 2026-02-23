import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DecadeFilterProps {
  selectedDecade: number | null;
  onSelectDecade: (decade: number | null) => void;
  availableDecades: number[];
}

const DECADE_INFO = {
  1980: { label: "80s", emoji: "🎮" },
  1990: { label: "90s", emoji: "🦖" },
  2000: { label: "00s", emoji: "🤖" },
  2010: { label: "10s", emoji: "🚀" },
  2020: { label: "20s", emoji: "✨" },
};

export function DecadeFilter({ selectedDecade, onSelectDecade, availableDecades }: DecadeFilterProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center items-center">
      <Button
        variant={selectedDecade === null ? "default" : "outline"}
        onClick={() => onSelectDecade(null)}
        className="font-bold border-2 shadow-retro hover:shadow-retro-lg transition-all"
      >
        All Decades
      </Button>
      {availableDecades.map((decade) => {
        const info = DECADE_INFO[decade as keyof typeof DECADE_INFO];
        if (!info) return null;
        
        return (
          <Button
            key={decade}
            variant={selectedDecade === decade ? "default" : "outline"}
            onClick={() => onSelectDecade(decade)}
            className="font-display text-lg border-2 shadow-retro hover:shadow-retro-lg transition-all"
          >
            <span className="mr-2">{info.emoji}</span>
            {info.label}
          </Button>
        );
      })}
    </div>
  );
}
