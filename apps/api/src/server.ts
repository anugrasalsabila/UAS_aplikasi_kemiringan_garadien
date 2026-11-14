import { buildApp } from './app';

const port = Number(process.env.PORT ?? 3000);
const app = buildApp(process.env.CORS_ORIGIN);

app
  .listen({ port, host: '0.0.0.0' })
  .then(() => console.log(`API berjalan di http://localhost:${port}/v1/health`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
