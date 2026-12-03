export const periods = {
  quarter: 'Quarterly',
  half_year: 'Half-year',
  annual: 'Annual',
  multi_year: 'Multi-year',
} as const;
export type Period = keyof typeof periods;
