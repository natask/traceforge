import { readJSON, writeJSON, updateJSON } from './json-db';
import type { User, UserData } from '../types';
import bcrypt from 'bcryptjs';
import { generateApiKey, hashApiKey } from '../api-keys';

const USERS_FILE = 'users.json';

export function getUsers(): User[] {
  const data = readJSON<UserData>(USERS_FILE, { users: [] });
  return data.users;
}

export function getUserByEmail(email: string): User | undefined {
  const users = getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string): User | undefined {
  const users = getUsers();
  return users.find(u => u.id === id);
}

export async function createUser(email: string, password: string, name: string): Promise<User> {
  const existingUser = getUserByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Generate API key automatically
  const apiKeyPlaintext = generateApiKey();
  const apiKey = await hashApiKey(apiKeyPlaintext);

  const newUser: User = {
    id: crypto.randomUUID(),
    email,
    name,
    passwordHash,
    apiKey,
    apiKeyPlaintext,
    apiKeyCreatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  updateJSON<UserData>(
    USERS_FILE,
    (data) => ({
      users: [...data.users, newUser],
    }),
    { users: [] }
  );

  return newUser;
}

export async function verifyPassword(email: string, password: string): Promise<User | null> {
  const user = getUserByEmail(email);
  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.passwordHash);
  return isValid ? user : null;
}
