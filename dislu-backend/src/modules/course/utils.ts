export function validate_matriculation_key(
  first_key: string | null | undefined,
  second_key: string | null | undefined
): boolean {
  return first_key === second_key;
}
