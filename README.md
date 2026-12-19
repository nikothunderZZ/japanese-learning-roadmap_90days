# Roadmap Bahasa Jepang 90 Hari

Website roadmap pembelajaran bahasa Jepang 90 hari menuju pemahaman yang tidak asing.

## Tech Stack

- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **LocalStorage** - Data persistence

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment ke Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login ke Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

Atau push ke GitHub dan connect ke Vercel dashboard untuk auto-deployment.

## Features

- ✅ 90 hari roadmap pembelajaran terstruktur
- ✅ Tracking progress harian
- ✅ Streak counter & statistics
- ✅ Animasi 3D interaktif (Gunung Fuji, matahari, awan, laut)
- ✅ LocalStorage untuk menyimpan progress
- ✅ Desktop-optimized
- ✅ Materi pembelajaran: Hiragana, Katakana, Kanji, Chunk, Listening, Reading
- ✅ Integrasi dengan YouTube, Google Search, dan ChatGPT prompts

## Structure

```
src/
├── components/     # React components
├── context/        # Theme context
├── hooks/          # Custom React hooks
├── season/         # Sistem musim & animasi partikel
├── types/          # TypeScript type definitions
└── utils/          # Utility functions
```

## Note

Data pembelajaran dan struktur roadmap 90 hari sudah diresearch dan tidak direkomendasikan untuk diubah.
