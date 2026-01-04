
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export interface WallpaperImage {
  id: string;
  url: string; // Base64 or Data URL
  prompt: string;
  aspectRatio: AspectRatio;
}

export interface GenerationSettings {
  prompt: string;
  aspectRatio: AspectRatio;
  referenceImage?: string; // Base64
}
