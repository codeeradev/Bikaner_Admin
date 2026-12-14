import { boxService, type BoxVariant, type PackagingBox, type PackagingBoxImage, type PackagingBoxPayload } from "@/api/services/boxService";
import { ManagementPageHeader } from "@/components/ManagementPageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/hooks/use-alert";
import { PERMISSIONS } from "@/lib/permissions";
import { useAuthStore } from "@/store/authStore";
import { Box, ImageIcon, ImagePlus, Loader2, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type VariantForm = {
  id?: string;
  label: string;
  weightValue: string;
  weightUnit: "g" | "kg";
  price: string;
  isActive: boolean;
};
type BoxForm = {
  name: string;
  description: string;
  images: PackagingBoxImage[];
  imageFiles: File[];
  isActive: boolean;
  variants: VariantForm[];
};

const blankVariant = (): VariantForm => ({
  label: "",
  weightValue: "",
  weightUnit: "g",
  price: "",
  isActive: true,
});
const blankForm = (): BoxForm => ({
  name: "",
  description: "",
  images: [],
  imageFiles: [],
  isActive: true,
  variants: [blankVariant()],
});
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const inputClass = "mt-1.5 h-10 bg-background";
const apiOrigin = (import.meta.env.VITE_API_BASE_URL || "https://api.bikanerbakeryy.com").replace(/\/api\/?$/, "").replace(/\/$/, "");

function boxImageUrl(value: string) {
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  return `${apiOrigin}${value.startsWith("/") ? value : `/${value}`}`;
}

function toForm(box: PackagingBox): BoxForm {
  return {
    name: box.name,
    description: box.description || "",
    images: box.images || [],
    imageFiles: [],
    isActive: box.isActive,
    variants: box.variants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      weightValue: String(variant.weightValue),
      weightUnit: variant.weightUnit,
      price: String(variant.price),
      isActive: variant.isActive,
    })),
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error && typeof error.message === "string") return error.message;
  return fallback;
}

export function PackagingManagementPage() {
  const alert = useAlert();
  const canCreate = useAuthStore((state) => state.hasPermission(PERMISSIONS.BOXES_CREATE));
  const canEdit = useAuthStore((state) => state.hasPermission(PERMISSIONS.BOXES_EDIT));
  const canDelete = useAuthStore((state) => state.hasPermission(PERMISSIONS.BOXES_DELETE));
  const [boxes, setBoxes] = useState<PackagingBox[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PackagingBox | null>(null);
  const [deleting, setDeleting] = useState<PackagingBox | null>(null);
  const [form, setForm] = useState<BoxForm>(blankForm);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [filePreviews, setFilePreviews] = useState<string[]>([]);

  useEffect(() => {
    const previews = form.imageFiles.map((file) => URL.createObjectURL(file));
    setFilePreviews(previews);
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [form.imageFiles]);

  const loadBoxes = useCallback(async () => {
    setLoading(true);
    try {
      setBoxes(await boxService.list());
    } catch (error) {
      alert.error(getErrorMessage(error, "Could not load packaging boxes."));
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    void loadBoxes();
  }, [loadBoxes]);

  const openCreate = () => {
    setEditing(null);
    setForm(blankForm());
    setImageUrlInput("");
    setDialogOpen(true);
  };

  const openEdit = (box: PackagingBox) => {
    setEditing(box);
    setForm(toForm(box));
    setImageUrlInput("");
    setDialogOpen(true);
  };

  const addImageFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const additions = Array.from(files);
    if (form.images.length + form.imageFiles.length + additions.length > 8) {
      alert.error("A box can have at most 8 images.");
      return;
    }
    setForm((current) => ({ ...current, imageFiles: [...current.imageFiles, ...additions] }));
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !(url.startsWith("/") && !url.startsWith("//"))) {
      alert.error("Enter an http(s) image URL or a site path beginning with /.");
      return;
    }
    if (form.images.length + form.imageFiles.length >= 8) {
      alert.error("A box can have at most 8 images.");
      return;
    }
    setForm((current) => ({
      ...current,
      images: [...current.images, { url, alt: `${current.name || "Bakery box"} image` }],
    }));
    setImageUrlInput("");
  };

  const setVariant = (index: number, patch: Partial<VariantForm>) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...patch } : variant,
      ),
    }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) return alert.error("Enter a box name.");
    if (!form.variants.length) return alert.error("Add at least one size/weight variant.");
    if (form.images.length + form.imageFiles.length > 8) return alert.error("A box can have at most 8 images.");
    const variants: BoxVariant[] = [];
    for (const [index, variant] of form.variants.entries()) {
      const weightValue = Number(variant.weightValue);
      const price = Number(variant.price);
      if (!variant.label.trim() || !Number.isFinite(weightValue) || weightValue <= 0 || !Number.isFinite(price) || price < 0) {
        return alert.error(`Check the label, weight, and price for variant ${index + 1}.`);
      }
      variants.push({
        ...(variant.id ? { id: variant.id } : {}),
        label: variant.label.trim(),
        weightValue,
        weightUnit: variant.weightUnit,
        price,
        isActive: variant.isActive,
      });
    }

    const payload: PackagingBoxPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      images: form.images,
      isActive: form.isActive,
      variants,
    };
    setSaving(true);
    try {
      if (editing) await boxService.update(editing.id, payload, form.imageFiles);
      else await boxService.create(payload, form.imageFiles);
      setDialogOpen(false);
      alert.success(editing ? "Packaging box updated." : "Packaging box created.");
      await loadBoxes();
    } catch (error) {
      alert.error(getErrorMessage(error, "Could not save packaging box."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await boxService.remove(deleting.id);
      alert.success("Packaging box deleted.");
      setDeleting(null);
      await loadBoxes();
    } catch (error) {
      alert.error(getErrorMessage(error, "Could not delete packaging box."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ManagementPageHeader
        title="Packaging Management"
        description="Manage standalone bakery boxes, their size/weight variants, and customer prices. Boxes are not linked to individual products."
        icon={Box}
      >
        <Button variant="outline" onClick={() => void loadBoxes()} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
        {canCreate && <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Box</Button>}
      </ManagementPageHeader>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center text-muted-foreground"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading packaging boxes…</div>
      ) : boxes.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <Box className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <h2 className="font-semibold">No boxes added yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add box types and their size/weight prices. Customers can choose a box after selecting products.</p>
          {canCreate && <Button className="mt-5" onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add your first box</Button>}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boxes.map((box) => (
            <article key={box.id} className="rounded-2xl border bg-card p-5 shadow-sm">
              {box.images?.[0] ? (
                <img src={boxImageUrl(box.images[0].url)} alt={box.images[0].alt || box.name} className="mb-4 h-36 w-full rounded-xl border object-cover" />
              ) : (
                <div className="mb-4 flex h-36 items-center justify-center rounded-xl border bg-muted/30 text-muted-foreground"><ImageIcon className="h-8 w-8" /></div>
              )}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{box.name}</h2>
                  <p className="mt-1 min-h-10 text-sm text-muted-foreground">{box.description || "Standalone packaging option"}</p>
                </div>
                <Badge variant={box.isActive ? "default" : "secondary"}>{box.isActive ? "Active" : "Inactive"}</Badge>
              </div>
              <div className="mt-4 space-y-2">
                {box.variants.map((variant) => (
                  <div key={variant.id || variant.label} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2.5">
                    <div>
                      <span className="font-medium">{variant.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{variant.weightValue} {variant.weightUnit}</span>
                      {!variant.isActive && <span className="ml-2 text-xs text-muted-foreground">Inactive</span>}
                    </div>
                    <strong>{currency.format(variant.price)}</strong>
                  </div>
                ))}
              </div>
              {(canEdit || canDelete) && <div className="mt-5 flex justify-end gap-2 border-t pt-4">
                {canEdit && <Button size="sm" variant="outline" onClick={() => openEdit(box)}><Pencil className="mr-2 h-4 w-4" /> Edit</Button>}
                {canDelete && <Button size="sm" variant="destructive" onClick={() => setDeleting(box)}><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>}
              </div>}
            </article>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Packaging Box" : "Add Packaging Box"}</DialogTitle>
            <DialogDescription>Define a box type and one or more size/weight variants with separate prices.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => void submit(event)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label htmlFor="box-name">Box name</Label><Input id="box-name" className={inputClass} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Premium Gift Box" /></div>
              <div className="flex items-center gap-3 rounded-xl border px-3 py-2.5 sm:mt-6">
                <input id="box-active" type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} />
                <Label htmlFor="box-active">Available to customers</Label>
              </div>
            </div>
            <div><Label htmlFor="box-description">Description</Label><textarea id="box-description" className="mt-1.5 min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Optional details shown to customers" /></div>

            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex items-center justify-between gap-3">
                <div><h3 className="font-semibold">Box images</h3><p className="text-xs text-muted-foreground">Upload up to 8 photos or add public image links. The first image is the main image.</p></div>
                <ImagePlus className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label htmlFor="box-image-files">Upload photos</Label><Input id="box-image-files" className="mt-1.5" type="file" accept="image/*" multiple onChange={(event) => { addImageFiles(event.target.files); event.currentTarget.value = ""; }} /></div>
                <div>
                  <Label htmlFor="box-image-url">Image URL</Label>
                  <div className="mt-1.5 flex gap-2"><Input id="box-image-url" value={imageUrlInput} onChange={(event) => setImageUrlInput(event.target.value)} placeholder="https://... or /assets/..." /><Button type="button" variant="outline" onClick={addImageUrl} disabled={!imageUrlInput.trim()}>Add link</Button></div>
                </div>
              </div>
              {(form.images.length > 0 || form.imageFiles.length > 0) ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.images.map((image, index) => (
                    <div key={`${image.url}-${index}`} className="relative overflow-hidden rounded-lg border bg-muted/20">
                      <img src={boxImageUrl(image.url)} alt={image.alt || form.name || "Box image"} className="h-24 w-full object-cover" />
                      <p className="truncate px-2 py-1 text-xs text-muted-foreground">{index === 0 ? "Main image" : image.alt || `Image ${index + 1}`}</p>
                      <button type="button" className="absolute right-1 top-1 rounded-full bg-background/90 p-1 shadow" aria-label={`Remove image ${index + 1}`} onClick={() => setForm((current) => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }))}><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                  {form.imageFiles.map((file, index) => (
                    <div key={`${file.name}-${file.lastModified}-${index}`} className="relative overflow-hidden rounded-lg border bg-muted/20">
                      {filePreviews[index] && <img src={filePreviews[index]} alt={file.name} className="h-24 w-full object-cover" />}
                      <p className="truncate px-2 py-1 text-xs text-muted-foreground">{form.images.length + index === 0 ? "Main image" : file.name}</p>
                      <button type="button" className="absolute right-1 top-1 rounded-full bg-background/90 p-1 shadow" aria-label={`Remove uploaded image ${index + 1}`} onClick={() => setForm((current) => ({ ...current, imageFiles: current.imageFiles.filter((_, fileIndex) => fileIndex !== index) }))}><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-muted/30 px-3 py-4 text-center text-sm text-muted-foreground">No box photos added yet.</p>
              )}
            </section>

            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Size / weight variants</h3><p className="text-xs text-muted-foreground">Each variant has its own customer price.</p></div><Button type="button" size="sm" variant="outline" onClick={() => setForm((current) => ({ ...current, variants: [...current.variants, blankVariant()] }))}><Plus className="mr-1 h-4 w-4" /> Add variant</Button></div>
              {form.variants.map((variant, index) => (
                <div key={variant.id || index} className="grid gap-3 rounded-lg bg-muted/30 p-3 sm:grid-cols-[1.2fr_1fr_0.8fr_1fr_auto] sm:items-end">
                  <div><Label>Label</Label><Input className={inputClass} value={variant.label} onChange={(event) => setVariant(index, { label: event.target.value })} placeholder="500 g" /></div>
                  <div><Label>Weight</Label><Input className={inputClass} type="number" min="0.001" step="any" value={variant.weightValue} onChange={(event) => setVariant(index, { weightValue: event.target.value })} placeholder="500" /></div>
                  <div><Label>Unit</Label><select className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={variant.weightUnit} onChange={(event) => setVariant(index, { weightUnit: event.target.value as "g" | "kg" })}><option value="g">g</option><option value="kg">kg</option></select></div>
                  <div><Label>Price (₹)</Label><Input className={inputClass} type="number" min="0" step="0.01" value={variant.price} onChange={(event) => setVariant(index, { price: event.target.value })} placeholder="25" /></div>
                  <div className="flex items-center gap-2 pb-2"><input type="checkbox" aria-label={`Variant ${index + 1} active`} checked={variant.isActive} onChange={(event) => setVariant(index, { isActive: event.target.checked })} />{form.variants.length > 1 && <Button type="button" size="icon" variant="ghost" aria-label={`Remove variant ${index + 1}`} onClick={() => setForm((current) => ({ ...current, variants: current.variants.filter((_, variantIndex) => variantIndex !== index) }))}><Trash2 className="h-4 w-4" /></Button>}</div>
                </div>
              ))}
            </section>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{editing ? "Save Changes" : "Create Box"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !saving && !open && setDeleting(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Delete packaging box?</DialogTitle><DialogDescription>“{deleting?.name}” will be removed from the customer box list. Existing orders keep their saved box and price details.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setDeleting(null)} disabled={saving}>Cancel</Button><Button variant="destructive" onClick={() => void confirmDelete()} disabled={saving}>{saving ? "Deleting…" : "Delete Box"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
