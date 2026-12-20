import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const LEGACY_REDIRECTS = new Map([
  ['/services-details-1.html', '/services-details.html'],
  ['/service-details-1.html', '/services-details.html'],
  ['/services.html', '/services-1.html'],
  ['/faqs-1.html', '/faqs.html'],
]);

app.use((req, res, next) => {
  const target = LEGACY_REDIRECTS.get(req.path);
  if (target) {
    return res.redirect(302, target);
  }
  next();
});

app.use(
  express.static(PUBLIC_DIR, {
    index: 'index.html',
    extensions: ['html'],
    dotfiles: 'ignore',
  }),
);

// Prevent Express "Cannot POST" errors on static template forms with action="#"
app.post('*', (req, res) => {
  const safePath = req.path.startsWith('/') ? req.path : '/';
  res.redirect(303, safePath);
});

app.use((req, res) => {
  const notFoundPath = path.join(PUBLIC_DIR, '404.html');
  if (fs.existsSync(notFoundPath)) {
    return res.status(404).sendFile(notFoundPath);
  }
  res.status(404).send('Page not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Orisa template server listening at http://${HOST}:${PORT}`);
});
