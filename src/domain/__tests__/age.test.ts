import { ageFromBirthYear, birthYearOptions, isBookForAge } from '../age';

const today = new Date(2026, 11, 17);

describe('age', () => {
  it('computes the age from the birth year', () => {
    expect(ageFromBirthYear(2018, today)).toBe(8);
  });

  it('offers birth years for readers from 5 to 12', () => {
    expect(birthYearOptions(today)).toEqual([2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014]);
  });

  it('accepts books one year around the recommended range', () => {
    const book = { age_min: 8, age_max: 10 };
    expect(isBookForAge(book, 7)).toBe(true);
    expect(isBookForAge(book, 11)).toBe(true);
    expect(isBookForAge(book, 5)).toBe(false);
  });
});
