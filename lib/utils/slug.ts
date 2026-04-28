export function slugify(input: string): string {
  const s = input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return s.length > 0 ? s : "project";
}

export function uniqueSlug(base: string, suffix?: string) {
  const slug = slugify(base);
  if (!suffix) return slug;
  return `${slug}-${suffix}`;
}
