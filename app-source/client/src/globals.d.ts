declare module "*.css";
declare module "*.jpg";
declare module "*.webp";
declare module "*.png";

interface ImportMeta {
  glob(
    pattern: string,
    options?: { eager?: boolean; query?: string; import?: string },
  ): Record<string, unknown>;
}
