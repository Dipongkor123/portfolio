const express = require('express');
const session = require('express-session');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Read .env file manually (no dotenv dependency)
try {
  const envFile = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
  envFile.split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val.length) {
      process.env[key.trim()] = val.join('=').trim();
    }
  });
} catch (e) { /* .env not found, use defaults */ }

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'portfolio-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database
const db = require('./db/database');

// Auth middleware
function isAuthenticated(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.redirect('/admin/login');
}

// Public API routes (read-only endpoints)
const apiRoutes = require('./routes/api');

// Public facing API calls (no auth needed for GET and messages POST)
app.get('/api/profile', (req, res, next) => next());
app.get('/api/skills', (req, res, next) => next());
app.get('/api/projects', (req, res, next) => next());
app.get('/api/projects/:id', (req, res, next) => next());
app.get('/api/experience', (req, res, next) => next());
app.get('/api/blog', (req, res, next) => next());
app.get('/api/blog/:slug', (req, res, next) => next());
app.get('/api/testimonials', (req, res, next) => next());
app.get('/api/services', (req, res, next) => next());
app.get('/api/settings', (req, res, next) => next());
app.post('/api/messages', (req, res, next) => next());

// Protected API routes (require auth for all other operations)
app.use('/api', (req, res, next) => {
  // GET requests and message POST are public (already handled above)
  if (req.method === 'GET' || (req.method === 'POST' && req.path === '/messages')) {
    return next();
  }
  return isAuthenticated(req, res, next);
});
app.use('/api', apiRoutes);

// File upload endpoint
app.post('/api/upload', isAuthenticated, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({ success: true, url: '/uploads/' + req.file.filename });
});

// ==================== PAGE ROUTES ====================

// Homepage
app.get('/', (req, res) => {
  try {
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};
    const skills = db.prepare('SELECT * FROM skills ORDER BY sort_order ASC').all();
    const projects = db.prepare('SELECT * FROM projects WHERE featured = 1 ORDER BY sort_order ASC LIMIT 6').all();
    const experience = db.prepare('SELECT * FROM experience ORDER BY sort_order ASC').all();
    const blogPosts = db.prepare('SELECT * FROM blog_posts WHERE published = 1 ORDER BY created_at DESC LIMIT 3').all();
    const testimonials = db.prepare('SELECT * FROM testimonials WHERE featured = 1 ORDER BY sort_order ASC').all();
    const services = db.prepare('SELECT * FROM services ORDER BY sort_order ASC').all();
    const settings = {};
    db.prepare('SELECT * FROM site_settings').all().forEach(s => { settings[s.key] = s.value; });

    res.render('index', { profile, skills, projects, experience, blogPosts, testimonials, services, settings });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// Blog listing
app.get('/blog', (req, res) => {
  try {
    const posts = db.prepare('SELECT * FROM blog_posts WHERE published = 1 ORDER BY created_at DESC').all();
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};
    const settings = {};
    db.prepare('SELECT * FROM site_settings').all().forEach(s => { settings[s.key] = s.value; });
    res.render('blog', { posts, profile, settings });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// Blog post detail
app.get('/blog/:slug', (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM blog_posts WHERE slug = ? AND published = 1').get(req.params.slug);
    if (!post) return res.status(404).render('404');
    db.prepare('UPDATE blog_posts SET views = views + 1 WHERE slug=?').run(req.params.slug);
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};
    const settings = {};
    db.prepare('SELECT * FROM site_settings').all().forEach(s => { settings[s.key] = s.value; });
    res.render('blog-post', { post, profile, settings });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// Projects page
app.get('/projects', (req, res) => {
  try {
    const projects = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC').all();
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};
    const settings = {};
    db.prepare('SELECT * FROM site_settings').all().forEach(s => { settings[s.key] = s.value; });
    res.render('projects', { projects, profile, settings });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// ==================== ADMIN ROUTES ====================

// Admin login
app.get('/admin/login', (req, res) => {
  if (req.session && req.session.isAdmin) return res.redirect('/admin');
  res.render('admin/login', { error: null });
});

app.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (username === adminUser && password === adminPass) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: 'Invalid credentials' });
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// Admin dashboard
app.get('/admin', isAuthenticated, (req, res) => {
  try {
    const stats = {
      projects: db.prepare('SELECT COUNT(*) as count FROM projects').get().count,
      skills: db.prepare('SELECT COUNT(*) as count FROM skills').get().count,
      posts: db.prepare('SELECT COUNT(*) as count FROM blog_posts').get().count,
      messages: db.prepare('SELECT COUNT(*) as count FROM messages').get().count,
      unreadMessages: db.prepare('SELECT COUNT(*) as count FROM messages WHERE is_read = 0').get().count,
      totalViews: db.prepare('SELECT COALESCE(SUM(views), 0) as total FROM blog_posts').get().total,
    };
    const recentMessages = db.prepare('SELECT * FROM messages ORDER BY created_at DESC LIMIT 5').all();
    const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};
    res.render('admin/dashboard', { stats, recentMessages, profile });
  } catch (err) {
    res.status(500).send('Server error: ' + err.message);
  }
});

// Admin management pages
const adminSections = ['projects', 'skills', 'blog', 'experience', 'testimonials', 'services', 'messages', 'profile', 'settings'];
adminSections.forEach(section => {
  app.get(`/admin/${section}`, isAuthenticated, (req, res) => {
    try {
      let data = {};
      const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || {};

      switch (section) {
        case 'projects':
          data.items = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC').all();
          break;
        case 'skills':
          data.items = db.prepare('SELECT * FROM skills ORDER BY sort_order ASC').all();
          break;
        case 'blog':
          data.items = db.prepare('SELECT * FROM blog_posts ORDER BY created_at DESC').all();
          break;
        case 'experience':
          data.items = db.prepare('SELECT * FROM experience ORDER BY sort_order ASC').all();
          break;
        case 'testimonials':
          data.items = db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC').all();
          break;
        case 'services':
          data.items = db.prepare('SELECT * FROM services ORDER BY sort_order ASC').all();
          break;
        case 'messages':
          data.items = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
          break;
        case 'profile':
          data.profile = profile;
          break;
        case 'settings':
          const settings = {};
          db.prepare('SELECT * FROM site_settings').all().forEach(s => { settings[s.key] = s.value; });
          data.settings = settings;
          break;
      }
      res.render(`admin/${section}`, { ...data, profile, section });
    } catch (err) {
      res.status(500).send('Server error: ' + err.message);
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('404');
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio server running at http://localhost:${PORT}`);
  console.log(`📊 Admin panel at http://localhost:${PORT}/admin`);
  console.log(`\n   Admin credentials: admin / admin123\n`);
});
