import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { pathToFileURL } from 'node:url';
import auth, { initAdmin, requireAdmin } from './auth.js';
import crud from './crud.js';
import upload, { UPLOAD_DIR } from './upload.js';
import { Profile, Project, Experience, Skill, Certificate, Blog, Message } from './models.js';

export function createApp() {
  initAdmin();
  const app = express();
  app.set('trust proxy', 1); // behind nginx
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
  const allowedOrigins = new Set([
    process.env.CLIENT_ORIGIN,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean));
  app.use(cors({
    origin: (origin, callback) => callback(null, Boolean(origin && allowedOrigins.has(origin))),
    credentials: true,
  }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', auth);
  app.use('/api/upload', upload);

  app.get('/api/profile', async (req, res) => res.json(await Profile.findOne() ?? {}));
  app.put('/api/profile', requireAdmin, async (req, res) => {
    const { _id, ...data } = req.body;
    res.json(await Profile.findOneAndUpdate({}, data, { new: true, upsert: true, runValidators: true }));
  });

  app.use('/api/projects', crud(Project));
  app.use('/api/experience', crud(Experience, { sort: { order: 1, startDate: -1 } }));
  app.use('/api/skills', crud(Skill, { sort: { category: 1, order: 1 } }));
  app.use('/api/certificates', crud(Certificate, { sort: { order: 1, issueDate: -1, createdAt: -1 } }));
  app.use('/api/blogs', crud(Blog, { sort: { publishedAt: -1, createdAt: -1 }, publicFilter: { published: true } }));

  app.post('/api/messages', rateLimit({ windowMs: 60 * 60e3, limit: 5 }), async (req, res) => {
    const { name, email, body } = req.body ?? {};
    await Message.create({ name, email, body });
    res.status(201).json({ ok: true });
  });
  app.use('/api/messages', requireAdmin, crud(Message, { sort: { createdAt: -1 } }));

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: err.message });
    if (err.code === 11000) return res.status(409).json({ error: 'Duplicate slug' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err.name === 'MulterError') return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  });
  return app;
}

// First boot only: give the site something to show until you edit it in /admin.
export async function seed() {
  if (await Profile.exists({})) return;
  await Profile.create({
    name: 'Your Name',
    headline: 'Full-Stack Developer',
    bio: 'I build modern web apps with **React**, **Node.js** and **MongoDB**. Edit this in `/admin`.',
    email: 'you@example.com',
    location: 'Earth',
    socials: { github: 'https://github.com/', linkedin: 'https://linkedin.com/' },
  });
  await Project.create({
    title: 'Portfolio Platform',
    summary: 'This site — React + Express + MongoDB, Dockerized, with an admin CMS.',
    description: '## Problem\nI wanted a portfolio I can update without redeploying.\n\n## Solution\nA React SPA backed by an Express API and MongoDB, with an admin panel.\n\n## Stack\n- React + Vite + Tailwind\n- Express 5 + Mongoose\n- Docker Compose',
    techStack: ['React', 'Node.js', 'MongoDB', 'Docker'],
    liveUrl: 'https://example.com',
    sourceUrl: 'https://github.com/',
    featured: true,
  });
  await Experience.create({
    company: 'Acme Corp', role: 'Software Engineer', location: 'Remote',
    startDate: new Date('2023-01-01'), description: '- Built things\n- Shipped things',
  });
  await Skill.insertMany([
    { name: 'React', category: 'Frontend', level: 5 },
    { name: 'Tailwind CSS', category: 'Frontend', level: 4 },
    { name: 'Node.js', category: 'Backend', level: 5 },
    { name: 'MongoDB', category: 'Backend', level: 4 },
    { name: 'Docker', category: 'Tools', level: 4 },
  ]);
  await Blog.create({
    title: 'Hello World',
    excerpt: 'First post on my new portfolio.',
    content: '# Hello World\n\nWrite posts in **Markdown** from the admin panel.\n\n```js\nconsole.log("hi");\n```',
    tags: ['meta'],
    published: true,
  });
  console.log('Seeded sample content');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createApp();
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio');
  await seed();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API on :${port}`));
}
