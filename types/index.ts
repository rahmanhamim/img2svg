export interface ConversionOptions {
  numberofcolors: number;
  colorsampling: number;
  colorquantcycles: number;
  ltres: number;
  qtres: number;
  pathomit: number;
  rightangleenhance: boolean;
  blurradius: number;
  blurdelta: number;
  scale: number;
  strokewidth: number;
  roundcoords: number;
  layering: number;
  linefilter: boolean;
  viewbox: boolean;
}

export interface SavedSvg {
  id: string;
  name: string;
  svg: string;
  timestamp: number;
  thumbnail: string;
}

export interface UploadState {
  file: File | null;
  originalUrl: string | null;
  error: string | null;
}

export type ConversionState = "idle" | "loading" | "success" | "error";
