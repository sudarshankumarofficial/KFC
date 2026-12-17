/** Turns a product name into a URL-friendly slug, e.g. "Krunch Burger" -> "krunch-burger". */
export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
