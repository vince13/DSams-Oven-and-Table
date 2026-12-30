const PLACEHOLDER_COMPENSATION =
  /^(awaiting (approval|confirmation)|pending( approval| confirmation)?|to be confirmed|tbc|n\/?a|none)$/i;

/** Public careers pages must not show internal approval placeholders. */
export function publicCompensationLabel(value?: string | null): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed || PLACEHOLDER_COMPENSATION.test(trimmed)) {
    return "Confirmed during recruitment";
  }
  return trimmed;
}
