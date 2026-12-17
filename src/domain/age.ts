/** Edad aproximada de un lector a partir de su año de nacimiento. */
export function ageFromBirthYear(birthYear: number, today = new Date()): number {
  return today.getFullYear() - birthYear;
}

/** Años de nacimiento válidos para lectores de 5 a 12 años. */
export function birthYearOptions(today = new Date()): number[] {
  const year = today.getFullYear();
  return Array.from({ length: 8 }, (_, index) => year - 5 - index);
}

export function isBookForAge(book: { age_min: number; age_max: number }, age: number): boolean {
  return age >= book.age_min - 1 && age <= book.age_max + 1;
}
