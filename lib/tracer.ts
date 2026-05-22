"use client";

import ImageTracer from "imagetracerjs";
import type { ImageTracerInstance } from "imagetracerjs";
import type { ConversionOptions } from "@/types";

export const defaultOptions: ConversionOptions = {
  numberofcolors: 16,
  colorsampling: 2,
  colorquantcycles: 3,
  ltres: 1,
  qtres: 1,
  pathomit: 12,
  rightangleenhance: true,
  blurradius: 0,
  blurdelta: 20,
  scale: 1,
  strokewidth: 0,
  roundcoords: 1,
  layering: 0,
  linefilter: false,
  viewbox: true,
};

function getTracer(): ImageTracerInstance {
  return ImageTracer as unknown as ImageTracerInstance;
}

export function traceImageToSVG(
  imageData: ImageData,
  options: ConversionOptions
): string {
  return getTracer().imagedataToSVG(imageData, options);
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function imageToImageData(
  img: HTMLImageElement,
  maxWidth: number = 800,
  maxHeight: number = 800
): ImageData {
  let width = img.naturalWidth;
  let height = img.naturalHeight;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

export function applyBlur(
  imageData: ImageData,
  radius: number
): ImageData {
  if (radius <= 0) return imageData;

  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext("2d")!;
  ctx.putImageData(imageData, 0, 0);

  ctx.filter = `blur(${radius}px)`;
  ctx.drawImage(canvas, 0, 0);
  ctx.filter = "none";

  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_FILE_SIZE = 4 * 1024 * 1024;

export function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Invalid file type. Please upload a PNG, JPG, GIF, or WebP image.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File is too large. Maximum size is 4 MB.";
  }
  return null;
}
