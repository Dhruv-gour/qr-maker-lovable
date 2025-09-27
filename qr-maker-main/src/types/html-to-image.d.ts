
declare module 'html-to-image' {
  export function toSvg(node: HTMLElement, options?: Options): Promise<string>;
  export function toPng(node: HTMLElement, options?: Options): Promise<string>;
  export function toJpeg(node: HTMLElement, options?: Options): Promise<string>;
  export function toBlob(node: HTMLElement, options?: Options): Promise<Blob | null>;
  export function toCanvas(node: HTMLElement, options?: Options): Promise<HTMLCanvasElement>;
  
  export interface Options {
    quality?: number;
    backgroundColor?: string;
    width?: number;
    height?: number;
    style?: Record<string, string>;
    filter?: (node: HTMLElement) => boolean;
    skipFonts?: boolean;
    fontEmbedCSS?: string;
    type?: string;
    includeQueryParams?: boolean;
    preferredFontFormat?: string;
    imagePlaceholder?: string;
    pixelRatio?: number;
    canvasWidth?: number;
    canvasHeight?: number;
  }
}
