import { env } from './config/env';
import app from './app';
import { startFollowUpScheduler } from './lib/followUpScheduler';

app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`ZYRON GE server listening on port ${env.port}`);
  startFollowUpScheduler();
});
