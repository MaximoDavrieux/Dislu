import bcrypt from "bcrypt";

const salt_rounds = 12;
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(salt_rounds);
  const hashed = await bcrypt.hash(password, salt);
  return hashed;
}

export async function checkPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
