import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Toy } from "../backend.d.ts";
import { ImageIcon, Pencil, Trash2 } from "lucide-react";
import { useIsAdmin, useDeleteToy } from "../hooks/useQueries";
import { useState } from "react";
import { EditToyDialog } from "./EditToyDialog";
import { toast } from "sonner";

interface ToyCardProps {
  toy: Toy;
  index: number;
}

export function ToyCard({ toy, index }: ToyCardProps) {
  const decade = Math.floor(Number(toy.year) / 10) * 10;
  const decadeClass = getDecadeGradientClass(decade);
  const imageUrl = toy.image?.getDirectURL();
  const { data: isAdmin } = useIsAdmin();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const deleteToyMutation = useDeleteToy();

  const handleDelete = async () => {
    try {
      await deleteToyMutation.mutateAsync(toy.id);
      toast.success(`${toy.name} has been deleted`);
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error("Failed to delete toy. Please try again.");
      console.error(error);
    }
  };

  return (
    <>
      <Card
        className="min-w-[280px] max-w-[320px] shadow-retro hover:shadow-retro-lg hover:scale-105 transition-all duration-300 border-2 overflow-hidden group relative"
        style={{
          animationDelay: `${index * 100}ms`,
        }}
      >
        {/* Admin Actions */}
        {isAdmin && (
          <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 shadow-lg border-2"
              onClick={() => setEditDialogOpen(true)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="destructive"
              className="h-8 w-8 shadow-lg border-2"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className={`h-2 ${decadeClass}`} />
        
        {/* Image Section */}
        {imageUrl ? (
          <div className="relative w-full h-48 overflow-hidden bg-muted">
            <img
              src={imageUrl}
              alt={toy.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className={`absolute bottom-0 left-0 right-0 h-1 ${decadeClass}`} />
          </div>
        ) : (
          <div className="relative w-full h-48 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <ImageIcon className="h-16 w-16 text-muted-foreground/30" />
            <div className={`absolute bottom-0 left-0 right-0 h-1 ${decadeClass}`} />
          </div>
        )}

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="font-display text-xl leading-tight">
              {toy.name}
            </CardTitle>
            <Badge
              variant="outline"
              className="shrink-0 font-bold border-2 group-hover:scale-110 transition-transform"
            >
              {toy.year.toString()}
            </Badge>
          </div>
          <CardDescription className="font-semibold text-base">
            {toy.manufacturer}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm">
            <span className="font-bold text-primary">Series:</span>{" "}
            <span className="text-muted-foreground">{toy.series}</span>
          </div>
          <p className="text-sm text-foreground leading-relaxed">{toy.description}</p>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <EditToyDialog
        toy={toy}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{toy.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function getDecadeGradientClass(decade: number): string {
  if (decade >= 1980 && decade < 1990) return "decade-gradient-80s";
  if (decade >= 1990 && decade < 2000) return "decade-gradient-90s";
  if (decade >= 2000 && decade < 2010) return "decade-gradient-00s";
  if (decade >= 2010 && decade < 2020) return "decade-gradient-10s";
  if (decade >= 2020) return "decade-gradient-20s";
  return "bg-primary";
}
