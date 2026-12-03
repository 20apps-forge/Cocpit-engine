/**
 * Substitute `{{var}}` placeholders in a template string.
 *
 * @param template - Raw template string.
 * @param vars - Map of placeholder names to replacement values.
 * @returns Rendered string.
 */
export function renderTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => vars[key] ?? "");
}
