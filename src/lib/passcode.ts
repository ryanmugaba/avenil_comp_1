import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export const hashPasscode = (passcode: string): Promise<string> =>
  bcrypt.hash(passcode, SALT_ROUNDS);

// Bcrypt hashes always start with '$2' — compare with bcrypt for new records,
// fall back to direct string equality for any pre-hash records in Firestore.
export const verifyPasscode = (entered: string, stored: string): Promise<boolean> => {
  if (stored.startsWith('$2')) {
    return bcrypt.compare(entered, stored);
  }
  return Promise.resolve(entered === stored);
};
