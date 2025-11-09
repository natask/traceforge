/**
 * Test script for OpenAI-compatible API endpoints
 *
 * This script tests:
 * 1. GET /api/v1/models - List available models
 * 2. POST /api/v1/chat/completions - Create chat completion with system prompt
 */

const API_BASE = 'http://localhost:3000';
const API_KEY = 'tf_UlbZ4x6_VLZ_hk9mIEE2ytu96GhbSJMd'; // From the demo project

async function testModelsEndpoint() {
  console.log('\n📋 Testing GET /api/v1/models');
  console.log('=' .repeat(60));

  try {
    const response = await fetch(`${API_BASE}/api/v1/models`);
    const data = await response.json();

    if (response.ok) {
      console.log('✅ Success!');
      console.log('Available models:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ Failed:', data);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

async function testChatCompletions() {
  console.log('\n💬 Testing POST /api/v1/chat/completions');
  console.log('=' .repeat(60));

  const requestBody = {
    model: 'Customer Support AI',
    messages: [
      {
        role: 'user',
        content: 'Hi, I forgot my password. How can I reset it?',
      },
    ],
    temperature: 0.7,
    max_tokens: 150,
  };

  console.log('Request:', JSON.stringify(requestBody, null, 2));
  console.log('\nSending request with API key:', API_KEY);

  try {
    const response = await fetch(`${API_BASE}/api/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (response.ok) {
      console.log('\n✅ Success!');
      console.log('Response:', JSON.stringify(data, null, 2));
      console.log('\n📝 Assistant reply:', data.choices[0].message.content);
      console.log('\n📊 Usage:', data.usage);
    } else {
      console.log('❌ Failed:', data);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

async function testInvalidApiKey() {
  console.log('\n🔒 Testing invalid API key');
  console.log('=' .repeat(60));

  try {
    const response = await fetch(`${API_BASE}/api/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer invalid_key',
      },
      body: JSON.stringify({
        model: 'Customer Support AI',
        messages: [{ role: 'user', content: 'Test' }],
      }),
    });

    const data = await response.json();

    if (response.status === 403) {
      console.log('✅ Correctly rejected invalid API key');
      console.log('Response:', data);
    } else {
      console.log('❌ Unexpected response:', data);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

async function runTests() {
  console.log('\n🚀 Starting OpenAI API Tests');
  console.log('=' .repeat(60));
  console.log('Base URL:', API_BASE);
  console.log('API Key:', API_KEY);

  await testModelsEndpoint();
  await testChatCompletions();
  await testInvalidApiKey();

  console.log('\n✅ All tests complete!');
}

runTests().catch(console.error);
