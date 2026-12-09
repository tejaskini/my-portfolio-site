import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './index.css';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import Login from './admin/Login.jsx';
import ProfileEditor from './admin/ProfileEditor.jsx';
import CollectionEditor from './admin/CollectionEditor.jsx';
import Messages from './admin/Messages.jsx';
import { collections } from './admin/collections.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
        </Route>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<ProfileEditor />} />
          {Object.entries(collections).map(([key, cfg]) => (
            <Route key={key} path={key} element={<CollectionEditor key={key} name={key} {...cfg} />} />
          ))}
          <Route path="messages" element={<Messages />} />
        </Route>
        <Route path="*" element={<Layout />}>
          <Route path="*" element={<p className="py-32 text-center text-zinc-500">Page not found.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);
