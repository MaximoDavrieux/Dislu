export type Attributes = Record<
  string,
  string | number | boolean | null | undefined | Date
>;

export type Id = string;


export enum ContentType {
  JPEG = "image/jpeg",
  PNG = "image/png",
  IMAGE = "image/*",
  GIF = "image/gif",
  WEBP = "image/webp",
  PDF = "application/pdf",
  JSON = "application/json",
  OCTET = "application/octet-stream",
}

export const PublicFile = {
  YES: true,
  NO: false,
} as const;

export type PublicFile = typeof PublicFile[keyof typeof PublicFile]


