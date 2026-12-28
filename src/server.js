require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_DIR = path.join(__dirname, 'frontend');
const NODE_MODULES_DIR = path.join(__dirname, '..', 'node_modules');

app.use(express.static(FRONTEND_DIR));
app.use('/vendor/alpinejs', express.static(path.join(NODE_MODULES_DIR, 'alpinejs', 'dist')));
app.use('/vendor/lucide', express.static(path.join(NODE_MODULES_DIR, 'lucide', 'dist', 'umd')));
app.use('/vendor/fonts', express.static(path.join(NODE_MODULES_DIR, '@fontsource', 'nunito-sans')));

// SPA fallback: any non-file route serves index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Frontend server running at http://localhost:${PORT}`);
});
