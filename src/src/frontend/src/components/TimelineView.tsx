import { ScrollArea } from "@/components/ui/scroll-area";
import { ToyCard } from "./ToyCard";
import type { Toy } from "../backend.d.ts";

interface TimelineViewProps {
  toys: Toy[];
  selectedDecade: number | null;
}

export function TimelineView({ toys, selectedDecade }: TimelineViewProps) {
  const filteredToys = selectedDecade
    ? toys.filter((toy) => {
        const toyDecade = Math.floor(Number(toy.year) / 10) * 10;
        return toyDecade === selectedDecade;
      })
    : toys;

  const sortedToys = [...filteredToys].sort((a, b) => Number(a.year) - Number(b.year));

  if (sortedToys.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <p className="text-2xl font-display">No toys found</p>
          <p className="text-muted-foreground">
            {selectedDecade
              ? `No toys from the ${selectedDecade}s in the collection yet.`
              : "The timeline is empty. Add some toys to get started!"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ScrollArea className="w-full">
        <div className="flex gap-6 p-6 pb-8 min-w-max">
          {sortedToys.map((toy, index) => (
            <ToyCard key={`${toy.name}-${toy.year}`} toy={toy} index={index} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
