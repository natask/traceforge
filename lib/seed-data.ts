import { createUser } from './storage/users';
import { createTrace } from './storage/traces';
import { createProject } from './storage/projects';
import type { TraceMessage } from './types';

export async function seedData() {
  try {
    // Create demo user
    const demoUser = await createUser(
      'demo@traceforge.com',
      'demo123',
      'Demo User'
    );

    // Demo traces with realistic conversations
    const traces = [
      {
        title: 'Customer Support - Billing Issue',
        description: 'High-quality customer support conversation about billing',
        tags: ['customer-support', 'billing', 'resolution'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are a helpful customer support agent.',
          },
          {
            role: 'user' as const,
            content: 'I was charged twice for my subscription this month.',
          },
          {
            role: 'assistant' as const,
            content: 'I apologize for the inconvenience. Let me look into your account right away. Could you please provide your account email address?',
          },
          {
            role: 'user' as const,
            content: 'It\'s user@example.com',
          },
          {
            role: 'assistant' as const,
            content: 'Thank you. I can see there was indeed a duplicate charge on [date]. I\'ve initiated a refund for the duplicate charge, which should appear in your account within 3-5 business days. I\'ve also added a credit to your account as an apology. Is there anything else I can help you with?',
          },
        ],
        price: 15,
      },
      {
        title: 'Technical Support - API Integration',
        description: 'Detailed technical conversation about API integration',
        tags: ['technical', 'api', 'integration'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are an expert technical support engineer.',
          },
          {
            role: 'user' as const,
            content: 'I\'m getting a 401 error when trying to authenticate with your API.',
          },
          {
            role: 'assistant' as const,
            content: 'A 401 error typically indicates an authentication issue. Let me help you troubleshoot:\n\n1. Are you including the API key in the Authorization header?\n2. Is your API key active and not expired?\n3. Are you using the correct format: `Bearer YOUR_API_KEY`?\n\nCould you share the request headers you\'re sending (without the actual API key)?',
          },
          {
            role: 'user' as const,
            content: 'I\'m using `Authorization: YOUR_API_KEY` without the Bearer prefix.',
          },
          {
            role: 'assistant' as const,
            content: 'That\'s the issue! You need to include "Bearer " before your API key. The correct format is:\n\n```\nAuthorization: Bearer YOUR_API_KEY\n```\n\nThis is a common OAuth 2.0 convention. Try updating your request with this format and let me know if you still have issues.',
          },
        ],
        price: 25,
      },
      {
        title: 'Code Review Assistant',
        description: 'AI helping with code review and suggesting improvements',
        tags: ['code-review', 'programming', 'python'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are an expert code reviewer focusing on best practices and performance.',
          },
          {
            role: 'user' as const,
            content: 'Can you review this Python function?\n\n```python\ndef process_data(data):\n    result = []\n    for item in data:\n        if item > 0:\n            result.append(item * 2)\n    return result\n```',
          },
          {
            role: 'assistant' as const,
            content: 'Good start! Here are some suggestions:\n\n1. **Use list comprehension** for better performance and readability:\n```python\ndef process_data(data):\n    return [item * 2 for item in data if item > 0]\n```\n\n2. **Add type hints** for better code documentation:\n```python\nfrom typing import List\n\ndef process_data(data: List[int]) -> List[int]:\n    return [item * 2 for item in data if item > 0]\n```\n\n3. **Add a docstring** to explain what the function does:\n```python\ndef process_data(data: List[int]) -> List[int]:\n    """Double all positive integers in the input list.\n    \n    Args:\n        data: List of integers to process\n        \n    Returns:\n        List of doubled positive integers\n    """\n    return [item * 2 for item in data if item > 0]\n```',
          },
        ],
        price: 30,
      },
      {
        title: 'Product Recommendation Engine',
        description: 'Personalized product recommendations based on user preferences',
        tags: ['ecommerce', 'recommendations', 'personalization'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are a product recommendation expert for an e-commerce platform.',
          },
          {
            role: 'user' as const,
            content: 'I need a laptop for video editing. Budget is around $1500.',
          },
          {
            role: 'assistant' as const,
            content: 'For video editing at that price point, I\'d recommend focusing on:\n\n**Key specs you need:**\n- CPU: Intel i7/i9 or AMD Ryzen 7/9\n- RAM: 16GB minimum (32GB ideal)\n- GPU: Dedicated graphics (RTX 3060 or better)\n- Storage: 512GB SSD minimum\n\n**Top 3 recommendations:**\n\n1. **ASUS ROG Zephyrus G14** ($1,449)\n   - Ryzen 9, RTX 3060, 16GB RAM\n   - Excellent performance-to-price ratio\n   - Good battery life\n\n2. **MSI Creator 15** ($1,499)\n   - i7, RTX 3060, 16GB RAM\n   - Color-accurate display\n   - Purpose-built for content creation\n\n3. **Lenovo Legion 5 Pro** ($1,399)\n   - Ryzen 7, RTX 3070, 16GB RAM\n   - Best GPU in this range\n   - Excellent cooling\n\nWhich features matter most to you - portability, display quality, or raw performance?',
          },
        ],
        price: 20,
      },
      {
        title: 'Medical Symptom Checker',
        description: 'General health guidance conversation',
        tags: ['health', 'medical', 'advisory'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are a medical information assistant. Always recommend consulting healthcare professionals.',
          },
          {
            role: 'user' as const,
            content: 'I\'ve had a persistent headache for 3 days. Should I be worried?',
          },
          {
            role: 'assistant' as const,
            content: 'I\'m not a doctor, but I can provide some general information. Persistent headaches lasting 3+ days can have various causes:\n\n**Common causes:**\n- Tension headaches (stress, poor posture)\n- Dehydration\n- Lack of sleep\n- Eye strain\n- Caffeine withdrawal\n\n**When to see a doctor immediately:**\n- Sudden, severe headache\n- Headache with fever, stiff neck, or confusion\n- Headache after head injury\n- Headache with vision changes or weakness\n\n**What you can try:**\n- Stay hydrated\n- Get adequate rest\n- Reduce screen time\n- Try over-the-counter pain relievers (follow dosage)\n\n**I strongly recommend** scheduling an appointment with your doctor if the headache persists beyond a few more days or worsens. They can properly diagnose and treat the underlying cause.',
          },
        ],
        price: 18,
      },
      {
        title: 'Language Learning - Spanish Basics',
        description: 'Interactive Spanish language learning conversation',
        tags: ['education', 'language', 'spanish'],
        messages: [
          {
            role: 'system' as const,
            content: 'You are a patient and encouraging Spanish language tutor.',
          },
          {
            role: 'user' as const,
            content: 'I\'m a complete beginner. Can you teach me how to introduce myself in Spanish?',
          },
          {
            role: 'assistant' as const,
            content: '¡Por supuesto! (Of course!) Let\'s start with basic introductions:\n\n**Essential phrases:**\n\n1. **Hola** = Hello\n2. **Me llamo [name]** = My name is [name]\n3. **¿Cómo te llamas?** = What\'s your name? (informal)\n4. **Mucho gusto** = Nice to meet you\n5. **¿Cómo estás?** = How are you?\n6. **Bien, gracias** = Good, thank you\n\n**Example conversation:**\n- Person A: "Hola, me llamo Maria. ¿Cómo te llamas?"\n- Person B: "Hola Maria, me llamo Juan. Mucho gusto."\n- Person A: "¿Cómo estás?"\n- Person B: "Bien, gracias. ¿Y tú?"\n\nNow you try! Introduce yourself in Spanish.',
          },
          {
            role: 'user' as const,
            content: 'Hola, me llamo John. Mucho gusto.',
          },
          {
            role: 'assistant' as const,
            content: '¡Excelente! (Excellent!) Perfect pronunciation structure. You\'ve got the basics down. \n\nLet\'s add a bit more:\n\n**Talking about yourself:**\n- **Soy de [country]** = I\'m from [country]\n- **Tengo [number] años** = I\'m [number] years old\n- **Soy estudiante** = I\'m a student\n\n**Example:**\n"Hola, me llamo John. Soy de Estados Unidos. Tengo veinticinco años y soy estudiante."\n\nTry adding where you\'re from to your introduction!',
          },
        ],
        price: 22,
      },
    ];

    // Create traces
    const createdTraces = traces.map((trace) =>
      createTrace(
        trace.title,
        trace.description,
        trace.messages,
        trace.tags,
        demoUser.id,
        true,
        trace.price
      )
    );

    // Create demo projects
    const projects = [
      {
        name: 'Customer Support AI',
        description: 'Training data for customer support chatbot',
        imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop',
        traceIds: [createdTraces[0].id, createdTraces[1].id],
      },
      {
        name: 'Code Assistant Fine-tune',
        description: 'Dataset for programming assistant model',
        imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
        traceIds: [createdTraces[2].id],
      },
      {
        name: 'E-commerce Recommendations',
        description: 'Product recommendation training data',
        imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
        traceIds: [createdTraces[3].id],
      },
      {
        name: 'Education Platform Data',
        description: 'Language learning and tutoring conversations',
        imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop',
        traceIds: [createdTraces[5].id],
      },
    ];

    projects.forEach((project) =>
      createProject(
        project.name,
        project.description,
        project.imageUrl,
        demoUser.id
      )
    );

    console.log('✅ Seed data created successfully!');
    console.log('Demo credentials: demo@traceforge.com / demo123');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}
