import { del, get, upload } from "../apiClient";
import { ENDPOINTS } from "../endpoints";

export interface PackagingBoxImage {
  url: string;
  alt: string;
}

export interface BoxVariant {
  id?: string;
  label: string;
  weightValue: number;
  weightUnit: "g" | "kg";
  price: number;
  isActive: boolean;
}

export interface PackagingBox {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: PackagingBoxImage[];
  variants: BoxVariant[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PackagingBoxPayload = Omit<PackagingBox, "id" | "slug" | "createdAt" | "updatedAt">;

type BoxListResponse = { success: boolean; message?: string; data: PackagingBox[] };
type BoxResponse = { success: boolean; message?: string; data: PackagingBox };
type DeleteResponse = { success: boolean; message?: string };

function ensureSuccess<T extends { success: boolean; message?: string }>(
  response: T,
  fallback: string,
): T {
  if (!response.success) throw new Error(response.message || fallback);
  return response;
}

function buildFormData(payload: PackagingBoxPayload, files: File[]): FormData {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("description", payload.description || "");
  formData.append("isActive", String(payload.isActive));
  formData.append("variants", JSON.stringify(payload.variants));
  formData.append("imageUrls", JSON.stringify(payload.images || []));
  files.forEach((file) => formData.append("images", file));
  return formData;
}

export const boxService = {
  async list(): Promise<PackagingBox[]> {
    const response = ensureSuccess(
      await get<BoxListResponse>(ENDPOINTS.GET_BOXES),
      "Could not load packaging boxes",
    );
    return response.data;
  },
  async create(payload: PackagingBoxPayload, files: File[] = []): Promise<PackagingBox> {
    const response = ensureSuccess(
      await upload<BoxResponse>(ENDPOINTS.CREATE_BOX, buildFormData(payload, files)),
      "Could not create packaging box",
    );
    return response.data;
  },
  async update(id: string, payload: PackagingBoxPayload, files: File[] = []): Promise<PackagingBox> {
    const response = ensureSuccess(
      await upload<BoxResponse>(ENDPOINTS.UPDATE_BOX(id), buildFormData(payload, files), undefined, "PUT"),
      "Could not update packaging box",
    );
    return response.data;
  },
  async remove(id: string): Promise<void> {
    ensureSuccess(
      await del<DeleteResponse>(ENDPOINTS.DELETE_BOX(id)),
      "Could not delete packaging box",
    );
  },
};
