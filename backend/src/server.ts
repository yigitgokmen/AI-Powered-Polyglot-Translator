import { app } from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`Polyglot Translator API running at http://localhost:${env.port}/api/v1`);
});