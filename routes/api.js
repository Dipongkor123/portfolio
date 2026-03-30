const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db/database');

// ==================== PROFILE ====================
router.get('/profile', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(profile || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/profile', (req, res) => {
  try {
    const { name, title, tagline, bio, email, phone, location, avatar, resume_url, github, linkedin, twitter, website } = req.body;
    db.prepare(`UPDATE profile SET name=?, title=?, tagline=?, bio=?, email=?, phone=?, location=?, avatar=?, resume_url=?, github=?, linkedin=?, twitter=?, website=? WHERE id=1`)
      .run(name, title, tagline, bio, email, phone, location, avatar, resume_url, github, linkedin, twitter, website);
    res.json({ success: true, message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE avatar – removes file from disk (if uploaded) and clears avatar field
router.delete('/profile/avatar', (req, res) => {
  try {
    const profile = db.prepare('SELECT avatar FROM profile WHERE id = 1').get();
    if (profile && profile.avatar && profile.avatar.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', 'public', profile.avatar);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    db.prepare("UPDATE profile SET avatar = '' WHERE id = 1").run();
    res.json({ success: true, message: 'Avatar removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== SKILLS ====================
router.get('/skills', (req, res) => {
  try {
    const skills = db.prepare('SELECT * FROM skills ORDER BY sort_order ASC').all();
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/skills', (req, res) => {
  try {
    const { name, category, proficiency, icon, sort_order } = req.body;
    const result = db.prepare('INSERT INTO skills (name, category, proficiency, icon, sort_order) VALUES (?, ?, ?, ?, ?)')
      .run(name, category || 'General', proficiency || 80, icon || 'code', sort_order || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/skills/:id', (req, res) => {
  try {
    const { name, category, proficiency, icon, sort_order } = req.body;
    db.prepare('UPDATE skills SET name=?, category=?, proficiency=?, icon=?, sort_order=? WHERE id=?')
      .run(name, category, proficiency, icon, sort_order, req.params.id);
    res.json({ success: true, message: 'Skill updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/skills/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM skills WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Skill deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== PROJECTS ====================
router.get('/projects', (req, res) => {
  try {
    const { category, featured } = req.query;
    let query = 'SELECT * FROM projects';
    const conditions = [];
    const params = [];

    if (category && category !== 'All') {
      conditions.push('category = ?');
      params.push(category);
    }
    if (featured !== undefined) {
      conditions.push('featured = ?');
      params.push(featured);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY sort_order ASC';

    const projects = db.prepare(query).all(...params);
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/projects/:id', (req, res) => {
  try {
    const project = db.prepare('SELECT * FROM projects WHERE id=?').get(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/projects', (req, res) => {
  try {
    const { title, description, long_description, image, tech_stack, live_url, github_url, category, featured, sort_order } = req.body;
    const result = db.prepare('INSERT INTO projects (title, description, long_description, image, tech_stack, live_url, github_url, category, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(title, description, long_description, image || '/images/project-placeholder.png', tech_stack, live_url, github_url, category || 'Web', featured || 0, sort_order || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/projects/:id', (req, res) => {
  try {
    const { title, description, long_description, image, tech_stack, live_url, github_url, category, featured, sort_order } = req.body;
    db.prepare('UPDATE projects SET title=?, description=?, long_description=?, image=?, tech_stack=?, live_url=?, github_url=?, category=?, featured=?, sort_order=? WHERE id=?')
      .run(title, description, long_description, image, tech_stack, live_url, github_url, category, featured, sort_order, req.params.id);
    res.json({ success: true, message: 'Project updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/projects/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM projects WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== EXPERIENCE ====================
router.get('/experience', (req, res) => {
  try {
    const experience = db.prepare('SELECT * FROM experience ORDER BY sort_order ASC').all();
    res.json(experience);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/experience', (req, res) => {
  try {
    const { company, position, description, start_date, end_date, is_current, location, company_url, sort_order } = req.body;
    const result = db.prepare('INSERT INTO experience (company, position, description, start_date, end_date, is_current, location, company_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(company, position, description, start_date, end_date, is_current || 0, location, company_url, sort_order || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/experience/:id', (req, res) => {
  try {
    const { company, position, description, start_date, end_date, is_current, location, company_url, sort_order } = req.body;
    db.prepare('UPDATE experience SET company=?, position=?, description=?, start_date=?, end_date=?, is_current=?, location=?, company_url=?, sort_order=? WHERE id=?')
      .run(company, position, description, start_date, end_date, is_current, location, company_url, sort_order, req.params.id);
    res.json({ success: true, message: 'Experience updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/experience/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM experience WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Experience deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== BLOG POSTS ====================
router.get('/blog', (req, res) => {
  try {
    const { published } = req.query;
    let query = 'SELECT * FROM blog_posts';
    if (published !== undefined) query += ' WHERE published = ' + (published === '1' ? 1 : 0);
    query += ' ORDER BY created_at DESC';
    const posts = db.prepare(query).all();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/blog/:slug', (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM blog_posts WHERE slug=?').get(req.params.slug);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    // Increment view count
    db.prepare('UPDATE blog_posts SET views = views + 1 WHERE slug=?').run(req.params.slug);
    res.json({ ...post, views: post.views + 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/blog', (req, res) => {
  try {
    const { title, slug, excerpt, content, cover_image, tags, published } = req.body;
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const result = db.prepare('INSERT INTO blog_posts (title, slug, excerpt, content, cover_image, tags, published) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(title, finalSlug, excerpt, content, cover_image || '/images/blog-placeholder.png', tags, published || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/blog/:id', (req, res) => {
  try {
    const { title, slug, excerpt, content, cover_image, tags, published } = req.body;
    db.prepare('UPDATE blog_posts SET title=?, slug=?, excerpt=?, content=?, cover_image=?, tags=?, published=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .run(title, slug, excerpt, content, cover_image, tags, published, req.params.id);
    res.json({ success: true, message: 'Blog post updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/blog/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM blog_posts WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Blog post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== MESSAGES ====================
router.get('/messages', (req, res) => {
  try {
    const messages = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/messages', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    const result = db.prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
      .run(name, email, subject, message);
    res.json({ success: true, id: result.lastInsertRowid, message: 'Thank you! Your message has been sent.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/messages/:id/read', (req, res) => {
  try {
    db.prepare('UPDATE messages SET is_read = 1 WHERE id=?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/messages/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM messages WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== TESTIMONIALS ====================
router.get('/testimonials', (req, res) => {
  try {
    const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC').all();
    res.json(testimonials);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/testimonials', (req, res) => {
  try {
    const { name, position, company, content, avatar, rating, featured, sort_order } = req.body;
    const result = db.prepare('INSERT INTO testimonials (name, position, company, content, avatar, rating, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(name, position, company, content, avatar || '/images/testimonial-placeholder.png', rating || 5, featured || 0, sort_order || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/testimonials/:id', (req, res) => {
  try {
    const { name, position, company, content, avatar, rating, featured, sort_order } = req.body;
    db.prepare('UPDATE testimonials SET name=?, position=?, company=?, content=?, avatar=?, rating=?, featured=?, sort_order=? WHERE id=?')
      .run(name, position, company, content, avatar, rating, featured, sort_order, req.params.id);
    res.json({ success: true, message: 'Testimonial updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/testimonials/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM testimonials WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Testimonial deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== SERVICES ====================
router.get('/services', (req, res) => {
  try {
    const services = db.prepare('SELECT * FROM services ORDER BY sort_order ASC').all();
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/services', (req, res) => {
  try {
    const { title, description, icon, sort_order } = req.body;
    const result = db.prepare('INSERT INTO services (title, description, icon, sort_order) VALUES (?, ?, ?, ?)')
      .run(title, description, icon || 'globe', sort_order || 0);
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/services/:id', (req, res) => {
  try {
    const { title, description, icon, sort_order } = req.body;
    db.prepare('UPDATE services SET title=?, description=?, icon=?, sort_order=? WHERE id=?')
      .run(title, description, icon, sort_order, req.params.id);
    res.json({ success: true, message: 'Service updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/services/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM services WHERE id=?').run(req.params.id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== SETTINGS ====================
router.get('/settings', (req, res) => {
  try {
    const settings = db.prepare('SELECT * FROM site_settings').all();
    const settingsObj = {};
    settings.forEach(s => { settingsObj[s.key] = s.value; });
    res.json(settingsObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/settings', (req, res) => {
  try {
    const stmt = db.prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)');
    const updateMany = db.transaction((settings) => {
      for (const [key, value] of Object.entries(settings)) {
        stmt.run(key, value);
      }
    });
    updateMany(req.body);
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== DASHBOARD STATS ====================
router.get('/stats', (req, res) => {
  try {
    const projects = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
    const skills = db.prepare('SELECT COUNT(*) as count FROM skills').get().count;
    const posts = db.prepare('SELECT COUNT(*) as count FROM blog_posts').get().count;
    const messages = db.prepare('SELECT COUNT(*) as count FROM messages').get().count;
    const unreadMessages = db.prepare('SELECT COUNT(*) as count FROM messages WHERE is_read = 0').get().count;
    const totalViews = db.prepare('SELECT COALESCE(SUM(views), 0) as total FROM blog_posts').get().total;

    res.json({ projects, skills, posts, messages, unreadMessages, totalViews });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
