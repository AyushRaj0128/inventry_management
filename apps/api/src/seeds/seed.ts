import { connectDatabase, disconnectDatabase } from '../config/db';
import { seedDatabase } from './seedData';

async function main() {
  await connectDatabase();
  const result = await seedDatabase({ createSampleOrders: true });
  console.log(`Seeded ${result.products.length} products and ${result.orders.length} orders.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
