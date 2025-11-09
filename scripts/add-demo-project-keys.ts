import { readJSON, updateJSON } from '../lib/storage/json-db';
import { generateApiKey, hashApiKey } from '../lib/api-keys';
import type { ProjectData } from '../lib/types';

async function addDemoProjectKeys() {
  const projectId = 'accb9b7b-1b56-4d8b-af14-0d1ba6eb3b4d'; // Customer Support AI
  const systemPrompt = 'You are a helpful and friendly customer support assistant. Always be polite, clear, and concise in your responses. Help users solve their problems efficiently while maintaining a warm and professional tone.';

  // Generate API key
  const apiKey = generateApiKey();
  const hashedApiKey = await hashApiKey(apiKey);

  console.log('Adding system prompt and API key to demo project...');
  console.log('Project ID:', projectId);
  console.log('API Key:', apiKey);
  console.log('System Prompt:', systemPrompt);

  // Update the project
  const updated = updateJSON<ProjectData>(
    'projects.json',
    (data) => ({
      projects: data.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              systemPrompt,
              apiKey: hashedApiKey,
              apiKeyPlaintext: apiKey,
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }),
    { projects: [] }
  );

  console.log('\nProject updated successfully!');
  console.log('\nYou can now use this API key to make requests:');
  console.log(`Authorization: Bearer ${apiKey}`);
  console.log('\nThe system prompt will be automatically injected into all completions for this project.');
}

addDemoProjectKeys().catch(console.error);
