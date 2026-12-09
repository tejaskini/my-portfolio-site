import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAdmin, isAdmin } from './auth.js';

// Generic CRUD router. `publicFilter` limits what anonymous visitors see.
export default function crud(Model, { sort = { order: 1, createdAt: -1 }, publicFilter = {} } = {}) {
  const r = Router();
  const filter = (req) => (isAdmin(req) ? {} : publicFilter);

  r.get('/', async (req, res) => res.json(await Model.find(filter(req)).sort(sort)));

  r.get('/:key', async (req, res) => {
    const { key } = req.params;
    const byKey = mongoose.isValidObjectId(key) ? { _id: key } : { slug: key };
    const doc = await Model.findOne({ ...byKey, ...filter(req) });
    doc ? res.json(doc) : res.status(404).json({ error: 'Not found' });
  });

  r.post('/', requireAdmin, async (req, res) => res.status(201).json(await Model.create(req.body)));

  r.route('/:id').all(requireAdmin).put(update).patch(update);
  async function update(req, res) {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    doc ? res.json(doc) : res.status(404).json({ error: 'Not found' });
  }

  r.delete('/:id', requireAdmin, async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.status(204).end();
  });

  return r;
}
