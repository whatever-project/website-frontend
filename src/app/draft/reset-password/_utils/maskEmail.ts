/**
 * Display-only masking of an e-mail address: the first 2 characters of the part before "@" stay, the rest are stars (at least one);
 * the domain is kept. "wanderer@example.com" -> "wa******@example.com", "ab@x.io" -> "ab*@x.io", "a@x.io" -> "a*@x.io".
 * Draft-local (the account draft has its own, different `maskEmail`); not a security measure.
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@")
  if (at < 1) return email
  const name = email.slice(0, at)
  const domain = email.slice(at)
  const keep = name.slice(0, 2)
  return `${keep}${"*".repeat(Math.max(1, name.length - keep.length))}${domain}`
}
