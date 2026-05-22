"use client";

import { useCallback, useState } from "react";
import type { ConversionOptions, ConversionState } from "@/types";
import {
  defaultOptions,
  loadImageFromFile,
  imageToImageData,
  traceImageToSVG,
  validateFile,
} from "@/lib/tracer";
import { postProcessSvg, type SvgPostProcessOptions } from "@/lib/svgPostProcess";

type ConvertFn = (file: File, postProcessOpts?: Partial<SvgPostProcessOptions>, options?: Partial<ConversionOptions>) => Promise<string | null>;

interface UseImageConverterResult {
  svgString: string | null;
  conversionState: ConversionState;
  error: string | null;
  convert: ConvertFn;
  reset: () => void;
}

export function useImageConverter(): [
  UseImageConverterResult["svgString"],
  UseImageConverterResult["conversionState"],
  UseImageConverterResult["error"],
  UseImageConverterResult["convert"],
  UseImageConverterResult["reset"],
] {
  const [svgString, setSvgString] = useState<string | null>(null);
  const [conversionState, setConversionState] = useState<ConversionState>("idle");
  const [error, setError] = useState<string | null>(null);

  const convert = useCallback(
    async (
      file: File,
      postProcessOpts: Partial<SvgPostProcessOptions> = {},
      options?: Partial<ConversionOptions>
    ): Promise<string | null> => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setConversionState("error");
        return null;
      }

      setConversionState("loading");
      setError(null);

      try {
        const img = await loadImageFromFile(file);
        const imageData = imageToImageData(img, 800, 800);
        const mergedOptions = { ...defaultOptions, ...options };
        const rawSvg = traceImageToSVG(imageData, mergedOptions);
        const processed = postProcessSvg(rawSvg, postProcessOpts);
        setSvgString(processed);
        setConversionState("success");
        return processed;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Conversion failed";
        setError(msg);
        setConversionState("error");
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setSvgString(null);
    setConversionState("idle");
    setError(null);
  }, []);

  return [svgString, conversionState, error, convert, reset];
}
