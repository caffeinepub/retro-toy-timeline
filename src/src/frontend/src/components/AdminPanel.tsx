import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCreateToy } from "../hooks/useQueries";
import { toast } from "sonner";
import { Loader2, Plus, Upload, X } from "lucide-react";
import { ExternalBlob } from "../backend.js";

export function AdminPanel() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [series, setSeries] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const createToyMutation = useCreateToy();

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

      // Upload image if selected
      if (selectedFile) {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
          (percentage) => {
            setUploadProgress(percentage);
          }
        );
      }

      await createToyMutation.mutateAsync({
        name,
        year: BigInt(yearNum),
        manufacturer,
        series,
        description,
        image: imageBlob,
      });

      toast.success(`${name} added to the timeline!`);
      setOpen(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to add toy. Please try again.");
      console.error(error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const resetForm = () => {
    setName("");
    setYear("");
    setManufacturer("");
    setSeries("");
    setDescription("");
    clearImage();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="font-display text-lg shadow-retro hover:shadow-retro-lg border-2"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Toy
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add New Toy</DialogTitle>
          <DialogDescription>
            Add a new toy to the retro timeline. Upload an image to showcase the toy!
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="font-semibold">
              Toy Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Transformers Optimus Prime"
              className="border-2"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year" className="font-semibold">
                Year
              </Label>
              <Input
                id="year"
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
              <Label htmlFor="manufacturer" className="font-semibold">
                Manufacturer
              </Label>
              <Input
                id="manufacturer"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="e.g., Hasbro"
                className="border-2"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="series" className="font-semibold">
              Series / Line
            </Label>
            <Input
              id="series"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="e.g., Generation 1"
              className="border-2"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the toy..."
              rows={4}
              className="border-2 resize-none"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image" className="font-semibold">
              Toy Image (Optional)
            </Label>
            {!imagePreview ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Label
                  htmlFor="image"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload an image (max 10MB)
                  </span>
                </Label>
              </div>
            ) : (
              <div className="relative border-2 rounded-lg overflow-hidden">
                <img
                  src={imagePreview}
                  alt="Preview"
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
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
              className="border-2"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createToyMutation.isPending || isUploading}
              className="font-bold border-2 shadow-retro"
            >
              {(createToyMutation.isPending || isUploading) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isUploading
                ? "Uploading..."
                : createToyMutation.isPending
                ? "Adding..."
                : "Add Toy"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
