export function capitalize(string: string | undefined | null): string {
  if (!string) return "";
  return string.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
}