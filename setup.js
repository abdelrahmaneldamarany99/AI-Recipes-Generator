#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🍲 Recipe Generator Setup');
console.log('========================\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  console.log('✅ .env.local file already exists');
} else {
  console.log('📝 Creating .env.local file...');
  
  const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional Unsplash images
VITE_UNSPLASH_ACCESS_KEY=
`;
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file');
  console.log('⚠️  Please update the values in .env.local with your actual credentials\n');
}

// Check if Supabase CLI is installed
try {
  const { execSync } = await import('child_process');
  execSync('supabase --version', { stdio: 'ignore' });
  console.log('✅ Supabase CLI is installed');
} catch {
  console.log('❌ Supabase CLI is not installed');
  console.log('📦 Please install it with: npm install -g supabase');
  console.log('   Or visit: https://supabase.com/docs/guides/cli\n');
}

console.log('\n🚀 Next Steps:');
console.log('1. Update .env.local with your Supabase credentials');
console.log('2. Run: supabase login');
console.log('3. Run: supabase link --project-ref your-project-ref');
console.log('4. Run: npm run db:push');
console.log('5. Run: npm run functions:deploy:all');
console.log('6. Set GEMINI_API_KEY as an Edge Function secret');
console.log('7. Run: npm run dev');
console.log('\n📚 For detailed instructions, see README.md'); 