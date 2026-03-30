const db = require('./database');

function seed() {
  console.log('🌱 Seeding database...\n');

  // Seed Profile
  const profileExists = db.prepare('SELECT COUNT(*) as count FROM profile').get();
  if (profileExists.count === 0) {
    db.prepare(`INSERT INTO profile (name, title, tagline, bio, email, phone, location)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      'Alex Morgan',
      'Full Stack Developer & UI/UX Designer',
      'Crafting beautiful digital experiences with clean code and creative design',
      'I\'m a passionate full-stack developer with 5+ years of experience in building modern web applications. I specialize in creating performant, accessible, and visually stunning digital products. My approach combines technical expertise with creative design thinking to deliver solutions that not only work flawlessly but also delight users.\n\nWhen I\'m not coding, you\'ll find me exploring new technologies, contributing to open-source projects, or sharing knowledge through blog posts and community events.',
      'alex@portfolio.dev',
      '+1 (555) 123-4567',
      'San Francisco, CA'
    );
    console.log('✅ Profile seeded');
  }

  // Seed Skills
  const skillsExist = db.prepare('SELECT COUNT(*) as count FROM skills').get();
  if (skillsExist.count === 0) {
    const skills = [
      { name: 'JavaScript', category: 'Frontend', proficiency: 95, icon: 'javascript', sort_order: 1 },
      { name: 'TypeScript', category: 'Frontend', proficiency: 88, icon: 'typescript', sort_order: 2 },
      { name: 'React', category: 'Frontend', proficiency: 92, icon: 'react', sort_order: 3 },
      { name: 'Vue.js', category: 'Frontend', proficiency: 85, icon: 'vuejs', sort_order: 4 },
      { name: 'HTML/CSS', category: 'Frontend', proficiency: 98, icon: 'html5', sort_order: 5 },
      { name: 'Tailwind CSS', category: 'Frontend', proficiency: 90, icon: 'tailwindcss', sort_order: 6 },
      { name: 'Node.js', category: 'Backend', proficiency: 90, icon: 'nodejs', sort_order: 7 },
      { name: 'Python', category: 'Backend', proficiency: 82, icon: 'python', sort_order: 8 },
      { name: 'PostgreSQL', category: 'Backend', proficiency: 85, icon: 'database', sort_order: 9 },
      { name: 'MongoDB', category: 'Backend', proficiency: 80, icon: 'database', sort_order: 10 },
      { name: 'Docker', category: 'DevOps', proficiency: 78, icon: 'docker', sort_order: 11 },
      { name: 'AWS', category: 'DevOps', proficiency: 75, icon: 'cloud', sort_order: 12 },
      { name: 'Git', category: 'Tools', proficiency: 92, icon: 'git', sort_order: 13 },
      { name: 'Figma', category: 'Design', proficiency: 88, icon: 'figma', sort_order: 14 },
    ];

    const stmt = db.prepare('INSERT INTO skills (name, category, proficiency, icon, sort_order) VALUES (?, ?, ?, ?, ?)');
    for (const skill of skills) {
      stmt.run(skill.name, skill.category, skill.proficiency, skill.icon, skill.sort_order);
    }
    console.log('✅ Skills seeded');
  }

  // Seed Projects
  const projectsExist = db.prepare('SELECT COUNT(*) as count FROM projects').get();
  if (projectsExist.count === 0) {
    const projects = [
      {
        title: 'E-Commerce Platform',
        description: 'A modern e-commerce platform with real-time inventory, payment processing, and admin dashboard.',
        long_description: 'Built a full-featured e-commerce platform supporting multi-vendor operations, real-time inventory tracking, Stripe payment integration, and a comprehensive admin dashboard for analytics and order management.',
        tech_stack: 'React,Node.js,PostgreSQL,Stripe,Redis',
        category: 'Web',
        featured: 1,
        sort_order: 1
      },
      {
        title: 'Task Management App',
        description: 'Collaborative task management application with real-time updates and team features.',
        long_description: 'Developed a project management tool with drag-and-drop kanban boards, real-time collaboration via WebSockets, task assignments, deadline tracking, and automated notifications.',
        tech_stack: 'Vue.js,Express,MongoDB,Socket.io',
        category: 'Web',
        featured: 1,
        sort_order: 2
      },
      {
        title: 'AI Content Generator',
        description: 'AI-powered content generation tool using GPT models for marketing and blog content.',
        long_description: 'Created an AI-powered platform that leverages GPT models to generate marketing copy, blog posts, social media content, and SEO-optimized articles with customizable tone and style settings.',
        tech_stack: 'Next.js,Python,OpenAI,TailwindCSS',
        category: 'AI/ML',
        featured: 1,
        sort_order: 3
      },
      {
        title: 'Health & Fitness Tracker',
        description: 'Mobile-first fitness tracking app with workout plans, nutrition logging, and progress analytics.',
        long_description: 'Built a comprehensive health tracking application with custom workout plan creation, nutrition logging with macro calculations, progress charts, and social features for workout sharing.',
        tech_stack: 'React Native,Firebase,Chart.js',
        category: 'Mobile',
        featured: 0,
        sort_order: 4
      },
      {
        title: 'Real Estate Dashboard',
        description: 'Interactive dashboard for real estate analytics with map integration and market trends.',
        long_description: 'Designed and developed an interactive analytics dashboard for real estate professionals, featuring property mapping with Mapbox, market trend analysis, automated valuation models, and lead management.',
        tech_stack: 'React,D3.js,Mapbox,Express',
        category: 'Web',
        featured: 0,
        sort_order: 5
      },
      {
        title: 'Social Media Analytics',
        description: 'Multi-platform social media analytics tool with automated reporting and insights.',
        long_description: 'Created a centralized analytics platform that aggregates data from multiple social media platforms, providing automated reports, engagement insights, competitor analysis, and content scheduling.',
        tech_stack: 'Python,React,PostgreSQL,Redis',
        category: 'Data',
        featured: 0,
        sort_order: 6
      }
    ];

    const stmt = db.prepare('INSERT INTO projects (title, description, long_description, tech_stack, category, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const p of projects) {
      stmt.run(p.title, p.description, p.long_description, p.tech_stack, p.category, p.featured, p.sort_order);
    }
    console.log('✅ Projects seeded');
  }

  // Seed Experience
  const expExist = db.prepare('SELECT COUNT(*) as count FROM experience').get();
  if (expExist.count === 0) {
    const experiences = [
      {
        company: 'TechCorp Inc.',
        position: 'Senior Full Stack Developer',
        description: 'Lead development of microservices architecture, mentored junior developers, and implemented CI/CD pipelines. Reduced deployment time by 60% and improved application performance by 40%.',
        start_date: '2023-01',
        end_date: null,
        is_current: 1,
        location: 'San Francisco, CA'
      },
      {
        company: 'Digital Agency Pro',
        position: 'Full Stack Developer',
        description: 'Built custom web applications for enterprise clients, worked with React, Node.js, and cloud services. Delivered 15+ projects on time and within budget.',
        start_date: '2021-03',
        end_date: '2022-12',
        is_current: 0,
        location: 'Remote'
      },
      {
        company: 'StartupXYZ',
        position: 'Frontend Developer',
        description: 'Developed responsive user interfaces using React and Vue.js. Implemented design systems and component libraries that increased development speed by 35%.',
        start_date: '2019-06',
        end_date: '2021-02',
        is_current: 0,
        location: 'New York, NY'
      }
    ];

    const stmt = db.prepare('INSERT INTO experience (company, position, description, start_date, end_date, is_current, location, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    experiences.forEach((exp, i) => {
      stmt.run(exp.company, exp.position, exp.description, exp.start_date, exp.end_date, exp.is_current, exp.location, i + 1);
    });
    console.log('✅ Experience seeded');
  }

  // Seed Blog Posts
  const blogExist = db.prepare('SELECT COUNT(*) as count FROM blog_posts').get();
  if (blogExist.count === 0) {
    const posts = [
      {
        title: 'Building Scalable APIs with Node.js',
        slug: 'building-scalable-apis-nodejs',
        excerpt: 'Learn how to design and build APIs that can handle millions of requests with proper architecture patterns.',
        content: '# Building Scalable APIs with Node.js\n\nIn this comprehensive guide, we\'ll explore best practices for building scalable REST APIs using Node.js and Express. From proper error handling to caching strategies, we\'ll cover everything you need to know.\n\n## Key Topics\n- Rate limiting and throttling\n- Caching with Redis\n- Database query optimization\n- Load balancing strategies\n- Monitoring and logging\n\nBuilding scalable APIs requires careful planning and implementation of proven architectural patterns...',
        tags: 'Node.js,API,Backend,Architecture',
        published: 1
      },
      {
        title: 'Modern CSS Techniques You Should Know',
        slug: 'modern-css-techniques',
        excerpt: 'Explore the latest CSS features including container queries, cascade layers, and subgrid that are changing web development.',
        content: '# Modern CSS Techniques You Should Know\n\nCSS has evolved dramatically in recent years. Let\'s explore the cutting-edge features that are transforming how we style the web.\n\n## What We\'ll Cover\n- CSS Container Queries\n- Cascade Layers\n- CSS Subgrid\n- :has() selector\n- View Transitions API\n\nThese modern CSS features are supported in all major browsers and can significantly improve your development workflow...',
        tags: 'CSS,Frontend,Web Design',
        published: 1
      },
      {
        title: 'Getting Started with AI in Web Development',
        slug: 'ai-in-web-development',
        excerpt: 'Discover how artificial intelligence is transforming web development and how you can leverage AI tools in your projects.',
        content: '# Getting Started with AI in Web Development\n\nArtificial intelligence is no longer just a buzzword — it\'s becoming an integral part of web development. From code generation to user experience optimization, AI is changing how we build for the web.\n\n## Topics\n- AI-powered code assistance\n- Intelligent user interfaces\n- Automated testing with AI\n- Content personalization\n- Predictive analytics\n\nLet\'s dive into how you can start incorporating AI into your web development workflow...',
        tags: 'AI,Machine Learning,Web Development',
        published: 1
      }
    ];

    const stmt = db.prepare('INSERT INTO blog_posts (title, slug, excerpt, content, tags, published) VALUES (?, ?, ?, ?, ?, ?)');
    for (const post of posts) {
      stmt.run(post.title, post.slug, post.excerpt, post.content, post.tags, post.published);
    }
    console.log('✅ Blog posts seeded');
  }

  // Seed Testimonials
  const testExist = db.prepare('SELECT COUNT(*) as count FROM testimonials').get();
  if (testExist.count === 0) {
    const testimonials = [
      {
        name: 'Sarah Chen',
        position: 'CTO',
        company: 'TechVentures',
        content: 'Alex delivered an exceptional e-commerce platform that exceeded our expectations. The attention to detail and clean code made future maintenance a breeze. Highly recommended!',
        rating: 5,
        featured: 1
      },
      {
        name: 'Marcus Johnson',
        position: 'Product Manager',
        company: 'InnovateCo',
        content: 'Working with Alex was a fantastic experience. The project was delivered on time, the communication was excellent, and the final product was polished and professional.',
        rating: 5,
        featured: 1
      },
      {
        name: 'Emily Rodriguez',
        position: 'Founder',
        company: 'DesignFirst Studio',
        content: 'The UI/UX skills combined with technical expertise made Alex the perfect choice for our project. The result was a beautiful, performant application our users love.',
        rating: 5,
        featured: 1
      }
    ];

    const stmt = db.prepare('INSERT INTO testimonials (name, position, company, content, rating, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)');
    testimonials.forEach((t, i) => {
      stmt.run(t.name, t.position, t.company, t.content, t.rating, t.featured, i + 1);
    });
    console.log('✅ Testimonials seeded');
  }

  // Seed Services
  const svcExist = db.prepare('SELECT COUNT(*) as count FROM services').get();
  if (svcExist.count === 0) {
    const services = [
      { title: 'Web Development', description: 'Custom web applications built with modern frameworks and best practices for optimal performance and user experience.', icon: 'globe', sort_order: 1 },
      { title: 'UI/UX Design', description: 'User-centered design solutions with intuitive interfaces, wireframing, prototyping, and usability testing.', icon: 'palette', sort_order: 2 },
      { title: 'API Development', description: 'Scalable and secure REST & GraphQL APIs with comprehensive documentation and testing.', icon: 'server', sort_order: 3 },
      { title: 'Mobile Development', description: 'Cross-platform mobile applications using React Native with native-like performance and feel.', icon: 'smartphone', sort_order: 4 },
      { title: 'Cloud & DevOps', description: 'Cloud infrastructure setup, CI/CD pipelines, containerization, and deployment automation.', icon: 'cloud', sort_order: 5 },
      { title: 'Consulting', description: 'Technical consulting, code reviews, architecture planning, and technology stack advisory services.', icon: 'lightbulb', sort_order: 6 }
    ];

    const stmt = db.prepare('INSERT INTO services (title, description, icon, sort_order) VALUES (?, ?, ?, ?)');
    for (const s of services) {
      stmt.run(s.title, s.description, s.icon, s.sort_order);
    }
    console.log('✅ Services seeded');
  }

  // Seed Site Settings
  const settingsExist = db.prepare('SELECT COUNT(*) as count FROM site_settings').get();
  if (settingsExist.count === 0) {
    const settings = [
      { key: 'site_title', value: 'Alex Morgan | Portfolio' },
      { key: 'site_description', value: 'Full Stack Developer & UI/UX Designer' },
      { key: 'primary_color', value: '#6366f1' },
      { key: 'accent_color', value: '#8b5cf6' },
      { key: 'footer_text', value: '© 2026 Alex Morgan. All rights reserved.' },
    ];

    const stmt = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
    for (const s of settings) {
      stmt.run(s.key, s.value);
    }
    console.log('✅ Site settings seeded');
  }

  console.log('\n🎉 Database seeding complete!');
}

seed();
