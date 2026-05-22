export interface SvgPostProcessOptions {
  strokeColor: string;
  strokeWidth: number;
  styleMode: "fill" | "stroke" | "both";
  backgroundColor: string;
  removeBackground: boolean;
  removeBorder: boolean;
  invertColors: boolean;
  backgroundTolerance: number;
  bgTarget: "dominant" | "white" | "black";
  simplifyLevel: number;
}

const defaultPostProcess: SvgPostProcessOptions = {
  strokeColor: "#000000",
  strokeWidth: 1.5,
  styleMode: "stroke",
  backgroundColor: "transparent",
  removeBackground: true,
  removeBorder: true,
  invertColors: false,
  backgroundTolerance: 30,
  bgTarget: "white",
  simplifyLevel: 1,
};

type RGBA = [number, number, number, number];

function svgColorToRGBA(color: string): RGBA {
  const c = color.toLowerCase().trim();
  if (c.startsWith("#")) {
    const hex = c.slice(1);
    if (hex.length === 3) {
      const [r, g, b] = hex.split("").map((h) => parseInt(h + h, 16));
      return [r, g, b, 255];
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return [r, g, b, 255];
  }
  const rgbMatch = c.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (rgbMatch) {
    return [parseInt(rgbMatch[1]), parseInt(rgbMatch[2]), parseInt(rgbMatch[3]), 255];
  }
  if (c === "none" || c === "transparent") return [0, 0, 0, 0];
  return [255, 255, 255, 255];
}

function colorDistance(a: string, b: string): number {
  const [r1, g1, b1] = svgColorToRGBA(a);
  const [r2, g2, b2] = svgColorToRGBA(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function isNearColor(testColor: string, targetColor: string, tolerance: number): boolean {
  return colorDistance(testColor, targetColor) <= tolerance;
}

function invertColorValue(color: string): string {
  const [r, g, b] = svgColorToRGBA(color);
  const invR = (255 - r).toString(16).padStart(2, "0");
  const invG = (255 - g).toString(16).padStart(2, "0");
  const invB = (255 - b).toString(16).padStart(2, "0");
  return `#${invR}${invG}${invB}`;
}

function detectBackgroundColor(svgString: string): string {
  const fillColors = new Map<string, number>();
  const re = /fill="([^"]+)"/gi;
  let m;
  while ((m = re.exec(svgString)) !== null) {
    const c = m[1].toLowerCase();
    if (c !== "none" && c !== "transparent") {
      fillColors.set(c, (fillColors.get(c) || 0) + 1);
    }
  }
  let dominant = "#ffffff";
  let maxCount = 0;
  for (const [color, count] of fillColors) {
    if (count > maxCount) { maxCount = count; dominant = color; }
  }
  return dominant;
}

function getViewBox(svgString: string): { w: number; h: number } | null {
  const vbMatch = svgString.match(/viewBox="([^"]*)"/i);
  if (vbMatch) {
    const parts = vbMatch[1].trim().split(/\s+/);
    if (parts.length >= 4) return { w: parseFloat(parts[2]), h: parseFloat(parts[3]) };
  }
  return null;
}

function isBorderPath(d: string, viewW: number, viewH: number): boolean {
  const coords = d.match(/[0-9]+(\.[0-9]+)?/g);
  if (!coords) return false;
  const nums = coords.map(Number);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    const x = nums[i], y = nums[i + 1];
    if (!isNaN(x) && !isNaN(y)) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  if (maxX === -Infinity) return false;
  const spanX = maxX - minX, spanY = maxY - minY;
  const tl = minX <= 2, tr = maxX >= viewW - 2, tt = minY <= 2, tb = maxY >= viewH - 2;
  const fw = spanX > viewW * 0.85, fh = spanY > viewH * 0.85;
  return (tl && tr && fw) || (tt && tb && fh) || (fw && fh);
}

function isTinyPath(d: string): boolean {
  const coords = d.match(/[0-9]+(\.[0-9]+)?/g);
  if (!coords || coords.length < 4) return true;
  const nums = coords.map(Number);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    const x = nums[i], y = nums[i + 1];
    if (!isNaN(x) && !isNaN(y)) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  if (maxX === -Infinity) return true;
  return (maxX - minX) * (maxY - minY) < 4;
}

function perpendicularDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (len * len)));
  return Math.sqrt((px - (x1 + t * dx)) ** 2 + (py - (y1 + t * dy)) ** 2);
}

function rdpSimplify(points: [number, number][], epsilon: number): [number, number][] {
  if (points.length <= 2) return points;
  let maxDist = 0, maxIdx = 0;
  const first = points[0], last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDist(points[i][0], points[i][1], first[0], first[1], last[0], last[1]);
    if (d > maxDist) { maxDist = d; maxIdx = i; }
  }
  if (maxDist <= epsilon) return [first, last];
  const left = rdpSimplify(points.slice(0, maxIdx + 1), epsilon);
  const right = rdpSimplify(points.slice(maxIdx), epsilon);
  return left.slice(0, -1).concat(right);
}

function simplifyPathD(d: string, level: number): string {
  if (level <= 0) return d;
  const epsilon = level * 0.5;
  const numbers = d.match(/[0-9]+(\.[0-9]+)?/g);
  if (!numbers || numbers.length < 6) return d;
  const pairs: [number, number][] = [];
  for (let i = 0; i < numbers.length; i += 2) {
    const x = parseFloat(numbers[i]), y = parseFloat(numbers[i + 1]);
    if (!isNaN(x) && !isNaN(y)) pairs.push([x, y]);
  }
  if (pairs.length < 3) return d;
  const simplified = rdpSimplify(pairs, epsilon);
  if (simplified.length < 2) return d;
  let result = `M ${simplified[0][0]} ${simplified[0][1]}`;
  for (let i = 1; i < simplified.length; i++) {
    result += ` L ${simplified[i][0]} ${simplified[i][1]}`;
  }
  return result + " Z ";
}

export function postProcessSvg(svgString: string, options: Partial<SvgPostProcessOptions> = {}): string {
  const opts = { ...defaultPostProcess, ...options };
  let result = svgString;
  const viewBox = getViewBox(result);

  if (opts.simplifyLevel > 0) {
    result = result.replace(/d="([^"]*)"/gi, (_m, pd) => `d="${simplifyPathD(pd, opts.simplifyLevel)}"`);
  }

  if (opts.removeBackground) {
    let bgColor: string;
    if (opts.bgTarget === "white") bgColor = "#ffffff";
    else if (opts.bgTarget === "black") bgColor = "#000000";
    else bgColor = detectBackgroundColor(result);
    result = result.replace(/<(path|polygon|rect|circle|ellipse|line|polyline)([^>]*?)\s*\/?\s*>/gi,
      (match, _tag, attrs) => {
        const fm = attrs.match(/fill="([^"]+)"/i);
        if (fm && fm[1] !== "none" && fm[1] !== "transparent" && isNearColor(fm[1].toLowerCase(), bgColor, opts.backgroundTolerance)) return "";
        return match;
      }
    );
  }

  if (opts.removeBorder && viewBox) {
    result = result.replace(/<(path|polygon|rect|circle|ellipse|line|polyline)([^>]*?)\s*\/?\s*>/gi,
      (match, _tag, attrs) => {
        const dm = attrs.match(/d="([^"]*)"/i);
        if (dm && isBorderPath(dm[1], viewBox.w, viewBox.h)) return "";
        return match;
      }
    );
  }

  function applyStyleMode(mode: string): string {
    return result.replace(/<(path|polygon|rect|circle|ellipse|line|polyline)([^>]*?)\s*\/?\s*>/gi,
      (match, tag, attrs) => {
        const dm = attrs.match(/d="([^"]*)"/i);
        if (dm && isTinyPath(dm[1])) return "";
        const sc = match.trimEnd().endsWith("/>");

        if (mode === "fill") {
          attrs = attrs.replace(/\s*stroke="[^"]*"/gi, "").replace(/\s*stroke-width="[^"]*"/gi, "");
          attrs = attrs.replace(/\s*stroke-linecap="[^"]*"/gi, "").replace(/\s*stroke-linejoin="[^"]*"/gi, "");
          attrs = attrs.replace(/\s*opacity="[^"]*"/gi, "");
          return `<${tag}${attrs}${sc ? " /" : ""}>`;
        }
        if (mode === "stroke") {
          attrs = attrs.replace(/\s*fill="[^"]*"/gi, ' fill="none"');
          if (!attrs.includes("fill=")) attrs += ' fill="none"';
          if (attrs.includes("stroke=")) attrs = attrs.replace(/stroke="[^"]*"/i, `stroke="${opts.strokeColor}"`);
          else attrs += ` stroke="${opts.strokeColor}"`;
          if (attrs.includes("stroke-width=")) attrs = attrs.replace(/stroke-width="[^"]*"/i, `stroke-width="${opts.strokeWidth}"`);
          else attrs += ` stroke-width="${opts.strokeWidth}"`;
          attrs = attrs.replace(/\s*opacity="[^"]*"/gi, " opacity=\"1\"");
          return `<${tag}${attrs}${sc ? " /" : ""}>`;
        }
        if (attrs.includes("stroke=")) attrs = attrs.replace(/stroke="[^"]*"/i, `stroke="${opts.strokeColor}"`);
        else attrs += ` stroke="${opts.strokeColor}"`;
        if (attrs.includes("stroke-width=")) attrs = attrs.replace(/stroke-width="[^"]*"/i, `stroke-width="${opts.strokeWidth}"`);
        else attrs += ` stroke-width="${opts.strokeWidth}"`;
        return `<${tag}${attrs}${sc ? " /" : ""}>`;
      }
    );
  }

  if (opts.styleMode !== "fill") result = applyStyleMode(opts.styleMode);
  else result = applyStyleMode("fill");

  if (opts.invertColors) {
    result = result.replace(/fill="([^"]+)"/gi, (_m, fc) => fc === "none" || fc === "transparent" ? `fill="${fc}"` : `fill="${invertColorValue(fc)}"`);
    result = result.replace(/stroke="([^"]+)"/gi, (_m, sc) => sc === "none" || sc === "transparent" ? `stroke="${sc}"` : `stroke="${invertColorValue(sc)}"`);
  }

  if (opts.backgroundColor && opts.backgroundColor !== "transparent") {
    result = result.replace(/<svg([^>]*)>/i, `<svg$1><rect width="100%" height="100%" fill="${opts.backgroundColor}" />`);
  }

  return result;
}

export function svgToDataUrl(svgString: string): string {
  const blob = new Blob([svgString], { type: "image/svg+xml" });
  return URL.createObjectURL(blob);
}

export function generateThumbnailSvg(svgString: string): string {
  return svgToDataUrl(svgString.replace(/<svg([^>]*)>/i, '<svg$1 width="200" height="200">'));
}

export function generateSvgDataUrl(svgString: string): string {
  return svgToDataUrl(svgString);
}
