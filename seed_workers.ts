import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const BACKEND_URL = `${supabaseUrl}/functions/v1/make-server-3e397767`;

async function seedWorker(field: string, name: string, hourlyRate = 350) {
  const userData = {
    name,
    email: `demo-${field.toLowerCase()}@hire.com`,
    password: 'demo123',
    userType: 'worker' as const,
    age: '28',
    gender: 'Male',
    contactNumber: `+63 912 34${Math.floor(Math.random()*90000 + 10000)}`,
    address: 'Quezon City, Metro Manila',
    field: field.toLowerCase(),
    hourlyRate: hourlyRate.toString(),
    isVerified: true,
  };

  try {
    const response = await fetch(`${BACKEND_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(userData),
    });

    if (response.ok) {
      console.log(`✅ Seeded ${name} (${field})`);
    } else {
      console.log(`⚠️  ${name} already exists or failed`);
    }
  } catch (error) {
    console.log(`❌ Error seeding ${name}:`, error);
  }
}

async function main() {
  console.log('🌱 Seeding demo workers...\n');

  const demoWorkers = [
    { field: 'plumber', name: 'Juan De La Cruz', rate: 400 },
    { field: 'electrician', name: 'Pedro Santos', rate: 450 },
    { field: 'carpenter', name: 'Maria Garcia', rate: 350 },
    { field: 'painter', name: 'Jose Reyes', rate: 300 },
    { field: 'mechanic', name: 'Ana Lim', rate: 500 },
    { field: 'tutor', name: 'Carlo Mendoza', rate: 250 },
    { field: 'cleaner', name: 'Luz Torres', rate: 200 },
    { field: 'gardener', name: 'Ramon Cruz', rate: 280 },
  ];

  for (const worker of demoWorkers) {
    await seedWorker(worker.field, worker.name, worker.rate);
    await new Promise(r => setTimeout(r, 500)); // Rate limit
  }

  console.log('\n🎉 Demo workers seeded! Run `npm run dev` and check WorkerList.');
}

main().catch(console.error);

