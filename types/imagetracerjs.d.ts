declare module "imagetracerjs" {
  interface ImageTracerOptions {
    corsenabled?: boolean;
    ltres?: number;
    qtres?: number;
    pathomit?: number;
    rightangleenhance?: boolean;
    colorsampling?: number;
    numberofcolors?: number;
    mincolorratio?: number;
    colorquantcycles?: number;
    layering?: number;
    strokewidth?: number;
    linefilter?: boolean;
    scale?: number;
    roundcoords?: number;
    viewbox?: boolean;
    desc?: boolean;
    blurradius?: number;
    blurdelta?: number;
    lcpr?: number;
    qcpr?: number;
    layercontainerid?: string;
    pal?: { r: number; g: number; b: number; a: number }[];
  }

  interface TracedLayer {
    path: string;
    color: string;
  }

  interface Tracedata {
    layers: TracedLayer[];
    palette: { r: number; g: number; b: number; a: number }[];
    width: number;
    height: number;
  }

  export interface ImageTracerInstance {
    versionnumber: string;
    optionpresets: Record<string, ImageTracerOptions>;

    imageToSVG(
      url: string,
      callback: (svgstr: string) => void,
      options?: ImageTracerOptions
    ): void;

    imagedataToSVG(
      imgd: ImageData,
      options?: ImageTracerOptions
    ): string;

    imageToTracedata(
      url: string,
      callback: (tracedata: Tracedata) => void,
      options?: ImageTracerOptions
    ): void;

    imagedataToTracedata(
      imgd: ImageData,
      options?: ImageTracerOptions
    ): Tracedata;

    getsvgstring(
      tracedata: Tracedata,
      options?: ImageTracerOptions
    ): string;

    checkoptions(options?: ImageTracerOptions): ImageTracerOptions;

    loadImage(
      url: string,
      callback: (canvas: HTMLCanvasElement) => void,
      options?: ImageTracerOptions
    ): void;

    getImgdata(canvas: HTMLCanvasElement): ImageData;

    appendSVGString(svgstr: string, containerid: string): void;
  }

  const ImageTracer: ImageTracerInstance;
  export default ImageTracer;
}
