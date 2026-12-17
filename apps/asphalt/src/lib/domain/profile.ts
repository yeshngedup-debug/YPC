/* ------------------------------------------------------------------
   Profile media + screening. There is no server in this build, so a
   photo is resized to a compact data URL and a CV is stored as a data
   URL (or a link) in localStorage. Keep both small — the quota is
   roughly 5 MB for the whole browser origin.
   ------------------------------------------------------------------ */

export interface Certificate {
  id: string;
  title: string;
  issuer?: string;
  year?: string;
  link?: string;
}

export interface CvDoc {
  name: string;
  /** file size in bytes, when it came from an upload */
  size?: number;
  /** data URL for an uploaded file */
  data?: string;
  /** or a link to a CV hosted somewhere else */
  link?: string;
  at: string;
}

/** Photos are downscaled to this edge before they are stored. */
const PHOTO_EDGE = 480;
/** A CV is stored whole, so cap it well below the localStorage quota. */
export const MAX_CV_BYTES = 1.5 * 1024 * 1024;

let seq = 0;
export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${seq++}-${Math.random().toString(36).slice(2, 6)}`;

export const hasCv = (cv?: CvDoc | null) => Boolean(cv && (cv.data || cv.link));

/** Read an image, square-ish crop it and return a JPEG data URL. */
export function fileToPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Pick an image file — PNG, JPG or WebP."));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, PHOTO_EDGE / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("This browser could not read that image."));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That image did not load. Try another file."));
    };
    img.src = url;
  });
}

/** Read a CV file as a data URL, rejecting anything over the cap. */
export function fileToCv(file: File): Promise<CvDoc> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_CV_BYTES) {
      reject(
        new Error("Keep the CV under 1.5 MB. This demo stores it in your browser, so a link is better for big files."),
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        size: file.size,
        data: String(reader.result),
        at: new Date().toISOString(),
      });
    reader.onerror = () => reject(new Error("That file could not be read. Try another."));
    reader.readAsDataURL(file);
  });
}

export const kb = (bytes?: number) =>
  bytes ? `${Math.max(1, Math.round(bytes / 1024))} KB` : "";

/** What a screening pass actually needs on the profile. */
export const screeningReady = (p: { photo?: string; cv?: CvDoc | null }) =>
  Boolean(p.photo && hasCv(p.cv));

export const shortDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";
