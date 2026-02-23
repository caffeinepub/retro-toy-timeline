import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUpdateToy } from "../hooks/useQueries";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";
import { ExternalBlob } from "../backend.js";
import type { Toy } from "../backend.d.ts";

interface EditToyDialogProps {
  toy: Toy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditToyDialog({ toy, open, onOpenChange }: EditToyDialogProps) {
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [series, setSeries] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [clearExistingImage, setClearExistingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const updateToyMutation = useUpdateToy();

  // Pre-populate form with existing toy data
  useEffect(() => {
    if (open) {
      setName(toy.name);
      setYear(toy.year.toString());
      setManufacturer(toy.manufacturer);
      setSeries(toy.series);
      setDescription(toy.description);
      setExistingImageUrl(toy.image?.getDirectURL() || null);
      setSelectedFile(null);
      setImagePreview(null);
      setClearExistingImage(false);
      setUploadProgress(0);
    }
  }, [toy, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be smaller than 10MB");
      return;
    }

    setSelectedFile(file);

    // Generate preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setUploadProgress(0);
  };

  const handleClearExistingImage = () => {
    setClearExistingImage(true);
    setExistingImageUrl(null);
  };

  const handleReplaceImage = () => {
    document.getElementById("edit-image-input")?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !year || !manufacturer || !series || !description) {
      toast.error("All fields are required");
      return;
    }

    const yearNum = parseInt(year, 10);
    if (isNaN(yearNum) || yearNum < 1980 || yearNum > 2030) {
      toast.error("Please enter a valid year between 1980 and 2030");
      return;
    }

    try {
      setIsUploading(true);
      let imageBlob: ExternalBlob | null = null;

      // Determine image state
      if (selectedFile) {
        // New image uploaded
        const arrayBuffer = await selectedFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
          (percentage) => {
            setUploadProgress(percentage);
          }
        );
      } else if (!clearExistingImage && existingImageUrl) {
        // Keep existing image (don't send anything, backend keeps it)
        imageBlob = toy.image || null;
      } else {
        // Clear image (send null)
        imageBlob = null;
      }

      await updateToyMutation.mutateAsync({
        id: toy.id,
        name,
        year: BigInt(yearNum),
        manufacturer,
        series,
        description,
        image: imageBlob,
      });

      toast.success(`${name} has been updated!`);
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to update toy. Please try again.");
      console.error(error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Edit Toy</DialogTitle>
          <DialogDescription>
            Update the details for this toy. Changes will be saved immediately.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name" className="font-semibold">
              Toy Name
            </Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Transformers Optimus Prime"
              className="border-2"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-year" className="font-semibold">
                Year
              </Label>
              <Input
                id="edit-year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="1984"
                min="1980"
                max="2030"
                className="border-2"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-manufacturer" className="font-semibold">
                Manufacturer
              </Label>
              <Input
                id="edit-manufacturer"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="e.g., Hasbro"
                className="border-2"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-series" className="font-semibold">
              Series / Line
            </Label>
            <Input
              id="edit-series"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="e.g., Generation 1"
              className="border-2"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description" className="font-semibold">
              Description
            </Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the toy..."
              rows={4}
              className="border-2 resize-none"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="font-semibold">Toy Image</Label>
            
            {/* New image preview */}
            {imagePreview ? (
              <div className="relative border-2 rounded-lg overflow-hidden">
                <img
                  src={imagePreview}
                  alt="New preview"
                  className="w-full h-48 object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={clearImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : existingImageUrl && !clearExistingImage ? (
              /* Existing image display */
              <div className="space-y-2">
                <div className="relative border-2 rounded-lg overflow-hidden">
                  <img
                    src={existingImageUrl}
                    alt="Current image"
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-2"
                    onClick={handleReplaceImage}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Replace Image
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleClearExistingImage}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              /* No image - upload zone */
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                <Input
                  id="edit-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Label
                  htmlFor="edit-image-input"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload an image (max 10MB)
                  </span>
                </Label>
              </div>
            )}
            
            {isUploading && uploadProgress > 0 && (
              <div className="space-y-1">
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-center text-muted-foreground">
                  Uploading: {uploadProgress}%
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-2"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateToyMutation.isPending || isUploading}
              className="font-bold border-2 shadow-retro"
            >
              {(updateToyMutation.isPending || isUploading) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isUploading
                ? "Uploading..."
                : updateToyMutation.isPending
                ? "Updating..."
                : "Update Toy"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
