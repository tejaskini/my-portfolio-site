// Field config per collection. `list: true` = shown as a column in the table.
export const collections = {
  projects: {
    title: 'Projects',
    fields: [
      { name: 'title', label: 'Title', required: true, list: true },
      { name: 'summary', label: 'Short summary', type: 'textarea' },
      { name: 'techStack', label: 'Tech stack', type: 'tags', list: true },
      { name: 'liveUrl', label: 'Live demo URL', type: 'url' },
      { name: 'sourceUrl', label: 'Source code URL', type: 'url' },
      { name: 'coverImage', label: 'Cover image', type: 'file' },
      { name: 'slug', label: 'Slug (auto from title if empty)' },
      { name: 'order', label: 'Order', type: 'number', list: true },
      { name: 'featured', label: 'Featured', type: 'checkbox' },
      { name: 'description', label: 'Explain — full write-up', type: 'markdown' },
    ],
  },
  experience: {
    title: 'Experience',
    fields: [
      { name: 'role', label: 'Role', required: true, list: true },
      { name: 'company', label: 'Company', required: true, list: true },
      { name: 'location', label: 'Location' },
      { name: 'startDate', label: 'Start date', type: 'date', required: true, list: true },
      { name: 'endDate', label: 'End date (empty = Present)', type: 'date' },
      { name: 'order', label: 'Order', type: 'number' },
      { name: 'description', label: 'Description', type: 'markdown' },
    ],
  },
  skills: {
    title: 'Skills',
    fields: [
      { name: 'name', label: 'Skill', required: true, list: true },
      { name: 'category', label: 'Category (e.g. Frontend, Backend, Tools)', list: true },
      { name: 'level', label: 'Level (1–5)', type: 'number', min: 1, max: 5, list: true },
      { name: 'order', label: 'Order', type: 'number' },
    ],
  },
  certificates: {
    title: 'Certificates',
    fields: [
      { name: 'title', label: 'Title', required: true, list: true },
      { name: 'category', label: 'Type / category (enter any value)', required: true, list: true },
      { name: 'issuer', label: 'School, company, or provider', required: true, list: true },
      { name: 'issueDate', label: 'Date', type: 'date', list: true },
      { name: 'fileUrl', label: 'Certificate file (PDF or image)', type: 'file', accept: 'image/*,application/pdf' },
      { name: 'credentialUrl', label: 'Certificate or verification URL', type: 'url' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  blogs: {
    title: 'Blog',
    fields: [
      { name: 'title', label: 'Title', required: true, list: true },
      { name: 'slug', label: 'Slug (auto from title if empty)' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
      { name: 'tags', label: 'Tags', type: 'tags' },
      { name: 'coverImage', label: 'Cover image', type: 'file' },
      { name: 'published', label: 'Published', type: 'checkbox', list: true },
      { name: 'content', label: 'Content', type: 'markdown' },
    ],
  },
};
