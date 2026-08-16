import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function start() {
  await connectDatabase();
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`StockFlow API listening on port ${env.PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start API');
  console.error(error);
  process.exit(1);
});
