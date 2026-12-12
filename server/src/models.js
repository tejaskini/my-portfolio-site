import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const opts = { timestamps: true };
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function withSlug(schema) {
  schema.pre('validate', function () {
    if (!this.slug && this.title) this.slug = slugify(this.title);
  });
  return schema;
}

export const Profile = model('Profile', new Schema({
  name: { type: String, default: 'Your Name' },
  headline: { type: String, default: 'Full-Stack Developer' },
  bio: { type: String, default: '' },
  photoUrl: String,
  resumeUrl: String,
  email: String,
  phone: String,
  location: String,
  availability: { type: String, enum: ['open', 'casual', 'available', 'busy', 'hidden'], default: 'open' },
  socials: { github: String, linkedin: String, twitter: String, website: String },
}, opts));

export const Project = model('Project', withSlug(new Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  summary: String,
  description: String, // markdown "explain" write-up
  coverImage: String,
  techStack: [String],
  liveUrl: String,
  sourceUrl: String,
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, opts)));

export const Experience = model('Experience', new Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  location: String,
  startDate: { type: Date, required: true },
  endDate: Date, // empty = Present
  description: String,
  order: { type: Number, default: 0 },
}, opts));

export const Skill = model('Skill', new Schema({
  name: { type: String, required: true },
  category: { type: String, default: 'Other' },
  level: { type: Number, min: 1, max: 5, default: 3 },
  order: { type: Number, default: 0 },
}, opts));

export const Certificate = model('Certificate', new Schema({
  title: { type: String, required: true },
  category: { type: String, required: true, trim: true },
  issuer: { type: String, required: true },
  issueDate: Date,
  fileUrl: String,
  credentialUrl: String,
  description: String,
  order: { type: Number, default: 0 },
}, opts));

const blogSchema = withSlug(new Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  excerpt: String,
  content: String,
  coverImage: String,
  tags: [String],
  published: { type: Boolean, default: false },
  publishedAt: Date,
}, opts));
// Stamp publishedAt the first time a post goes live.
blogSchema.pre('save', function () {
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
});
blogSchema.pre('findOneAndUpdate', function () {
  const u = this.getUpdate();
  if (u.published && !u.publishedAt) u.publishedAt = new Date();
});
export const Blog = model('Blog', blogSchema);

export const Message = model('Message', new Schema({
  name: { type: String, required: true, maxlength: 200 },
  email: { type: String, required: true, maxlength: 200, match: /^\S+@\S+\.\S+$/ },
  body: { type: String, required: true, maxlength: 5000 },
  read: { type: Boolean, default: false },
}, opts));
