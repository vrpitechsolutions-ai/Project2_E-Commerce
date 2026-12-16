import app from './app.js';
import { config } from './config.js';

app.listen(config.port, () => {
  console.log(`Server running on http://127.0.0.1:${config.port}`);
  console.log(`Try the API at  http://127.0.0.1:${config.port}/docs`);
});
