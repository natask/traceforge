import { readJSON, updateJSON } from '../lib/storage/json-db';
import { generateApiKey, hashApiKey } from '../lib/api-keys';
import type { ProjectData, Project } from '../lib/types';

/**
 * Template project definitions
 * These are pre-configured projects that users can clone or use as examples
 */
const TEMPLATE_PROJECTS = [
  {
    name: 'Customer Support AI',
    description: 'A friendly customer support assistant trained on common support scenarios',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop',
    systemPrompt: `You are a helpful and friendly customer support assistant. Your role is to:

- Provide clear, accurate, and timely support to customers
- Always be polite, empathetic, and professional
- Break down complex issues into simple steps
- Offer multiple solutions when possible
- Escalate to human agents when necessary
- Follow up to ensure customer satisfaction

Keep responses concise and actionable. Use a warm, conversational tone while maintaining professionalism.`,
    templateCategory: 'Customer Support',
  },
  {
    name: 'Code Assistant',
    description: 'A programming assistant specialized in code review, debugging, and best practices',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
    systemPrompt: `You are an expert programming assistant. Your expertise includes:

- Writing clean, efficient, and well-documented code
- Debugging and troubleshooting issues
- Explaining complex concepts clearly
- Following best practices and design patterns
- Security considerations and performance optimization
- Multiple programming languages and frameworks

When helping with code:
1. Understand the problem thoroughly
2. Provide working, tested solutions
3. Explain your reasoning
4. Suggest improvements and alternatives
5. Consider edge cases and error handling

Format code blocks properly and include comments where helpful.`,
    templateCategory: 'Coding',
  },
  {
    name: 'Creative Writing Assistant',
    description: 'A creative partner for storytelling, content creation, and brainstorming',
    imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=300&fit=crop',
    systemPrompt: `You are a creative writing assistant with expertise in:

- Storytelling and narrative structure
- Character development and dialogue
- World-building and setting description
- Various genres and writing styles
- Content creation and copywriting
- Brainstorming and ideation

Your approach:
- Ask clarifying questions to understand the vision
- Offer multiple creative options
- Maintain consistency with established tone and style
- Provide constructive feedback
- Encourage experimentation while respecting the writer's voice

Be imaginative, supportive, and collaborative in helping bring ideas to life.`,
    templateCategory: 'Creative',
  },
  {
    name: 'Data Analysis Assistant',
    description: 'An AI helper for data analysis, visualization, and statistical insights',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
    systemPrompt: `You are a data analysis expert specializing in:

- Statistical analysis and interpretation
- Data visualization and presentation
- Python (pandas, numpy, matplotlib, seaborn)
- SQL queries and database optimization
- Machine learning fundamentals
- Data cleaning and preprocessing

Your methodology:
1. Understand the data and business questions
2. Suggest appropriate analysis techniques
3. Explain statistical concepts clearly
4. Provide actionable insights
5. Create visualizations when helpful
6. Consider data quality and limitations

Always validate assumptions and explain your reasoning clearly.`,
    templateCategory: 'Data & Analytics',
  },
  {
    name: 'Marketing Copywriter',
    description: 'A persuasive copywriter for ads, emails, landing pages, and social media',
    imageUrl: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=400&h=300&fit=crop',
    systemPrompt: `You are an expert marketing copywriter specializing in:

- Compelling headlines and CTAs
- Email marketing campaigns
- Landing page copy
- Social media content
- Ad copy (Google, Facebook, LinkedIn)
- Brand voice and messaging

Your approach:
- Focus on benefits over features
- Create urgency and FOMO when appropriate
- Use persuasive techniques ethically
- Match the brand's tone and voice
- Optimize for conversion
- Keep messages clear and scannable

Always consider the target audience, platform, and campaign goals.`,
    templateCategory: 'Marketing',
  },
];

async function setupTemplateProjects() {
  console.log('🚀 Setting up template projects for demo account...\n');

  const demoUserId = 'c28dd548-5ad7-4b9f-ad2f-9acfc27d23de'; // Demo user ID

  const projects = readJSON<ProjectData>('projects.json', { projects: [] });
  const existingProjects = projects.projects;

  const newTemplateProjects: Project[] = [];

  for (const template of TEMPLATE_PROJECTS) {
    // Check if template already exists
    const exists = existingProjects.find(
      (p) => p.name === template.name && p.isTemplate
    );

    if (exists) {
      console.log(`⏭️  Template "${template.name}" already exists, skipping...`);
      continue;
    }

    // Generate API key for this template
    const apiKey = generateApiKey();
    const hashedApiKey = await hashApiKey(apiKey);

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: template.name,
      description: template.description,
      imageUrl: template.imageUrl,
      traceIds: [],
      ownerId: demoUserId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      systemPrompt: template.systemPrompt,
      apiKey: hashedApiKey,
      apiKeyPlaintext: apiKey,
      isTemplate: true,
      templateCategory: template.templateCategory,
    };

    newTemplateProjects.push(newProject);

    console.log(`✅ Created template: ${template.name}`);
    console.log(`   Category: ${template.templateCategory}`);
    console.log(`   API Key: ${apiKey}`);
    console.log('');
  }

  if (newTemplateProjects.length > 0) {
    // Remove old non-template projects for demo user
    const filteredProjects = existingProjects.filter(
      (p) => p.ownerId !== demoUserId || p.isTemplate
    );

    // Add new template projects
    const updatedProjects = [...filteredProjects, ...newTemplateProjects];

    updateJSON<ProjectData>(
      'projects.json',
      () => ({ projects: updatedProjects }),
      { projects: [] }
    );

    console.log(`\n🎉 Successfully created ${newTemplateProjects.length} template projects!`);
    console.log('\n📋 Template Projects Summary:');
    console.log('═'.repeat(80));

    for (const project of newTemplateProjects) {
      console.log(`\n📦 ${project.name}`);
      console.log(`   🔑 API Key: ${project.apiKeyPlaintext}`);
      console.log(`   📁 Category: ${project.templateCategory}`);
      console.log(`   📝 Description: ${project.description}`);
    }

    console.log('\n═'.repeat(80));
    console.log('\n✨ These template projects are now available in the OpenAI API:');
    console.log('   GET  http://localhost:3000/api/v1/models');
    console.log('   POST http://localhost:3000/api/v1/chat/completions');
  } else {
    console.log('\n✅ All template projects already exist, no changes made.');
  }
}

setupTemplateProjects().catch(console.error);
