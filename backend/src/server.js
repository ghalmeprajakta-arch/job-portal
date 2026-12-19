import { PORT } from './config.js';
import { seedDatabaseIfEmpty } from './seed.js';
import { createApp } from './app.js';

seedDatabaseIfEmpty();

const app = createApp();

app.listen(PORT, () => {
  console.log(`HireFlow Job Portal API running at http://localhost:${PORT}`);
});
