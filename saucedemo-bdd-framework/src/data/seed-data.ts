/**
 * Single source of truth for the seeded test data.
 * scripts/seed-data.ts writes this into Excel, SQLite and Redis so all three
 * sources return identical records.
 */
export const users = [
  { key: 'standard_user', username: 'standard_user', password: 'secret_sauce' },
  { key: 'locked_out_user', username: 'locked_out_user', password: 'secret_sauce' },
  { key: 'problem_user', username: 'problem_user', password: 'secret_sauce' },
];

export const customers = [
  { key: 'standard_shopper', first_name: 'Ayesha', last_name: 'Khan', postal_code: '38000' },
  { key: 'international_shopper', first_name: 'Lukas', last_name: 'Meyer', postal_code: '10115' },
];

export const datasets = { users, customers } as const;
