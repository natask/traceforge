import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { generateApiKey, hashApiKey, maskApiKey } from '@/lib/api-keys';
import fs from 'fs/promises';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

async function loadUsers() {
  const data = await fs.readFile(USERS_FILE, 'utf-8');
  return JSON.parse(data);
}

async function saveUsers(data: any) {
  await fs.writeFile(USERS_FILE, JSON.stringify(data, null, 2));
}

// GET - Retrieve current API key
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const usersData = await loadUsers();
    const user = usersData.users.find((u: any) => u.email === session.user.email);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Return plaintext key if exists
    if (user.apiKey && user.apiKeyPlaintext) {
      return NextResponse.json({
        apiKeyPlaintext: user.apiKeyPlaintext,
        apiKeyMasked: maskApiKey(user.apiKeyPlaintext),
        createdAt: user.apiKeyCreatedAt,
      });
    }

    return NextResponse.json({
      apiKeyPlaintext: null,
    });
  } catch (error) {
    console.error('Error retrieving API key:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve API key' },
      { status: 500 }
    );
  }
}

