import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { fileURLToPath } from 'node:url';

export function seedDatabaseIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (countRow.count > 0) {
    return false;
  }

  const passwordHash = bcrypt.hashSync('Password123!', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, company_name, title, location, bio, skills)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const employer1 = insertUser.run(
    'Sarah Chen',
    'employer@jobportal.dev',
    passwordHash,
    'employer',
    'NovaTech Labs',
    'Head of Engineering Talent',
    'San Francisco, CA',
    'Building distributed cloud and developer productivity platforms.',
    JSON.stringify(['Hiring', 'Engineering Management', 'Cloud'])
  );

  const employer2 = insertUser.run(
    'Marcus Rivera',
    'talent@pixelcraft.io',
    passwordHash,
    'employer',
    'PixelCraft Studio',
    'Design Director',
    'New York, NY',
    'Product design and frontend engineering studio crafting delightful digital experiences.',
    JSON.stringify(['Design Systems', 'Product Strategy'])
  );

  const seeker = insertUser.run(
    'Alex Patel',
    'seeker@jobportal.dev',
    passwordHash,
    'seeker',
    '',
    'Full-Stack JavaScript Developer',
    'Austin, TX',
    'Passionate software engineer with 4+ years building React, Node.js, and cloud-native web apps.',
    JSON.stringify(['JavaScript', 'React', 'Node.js', 'Express', 'SQL', 'REST APIs'])
  );

  insertUser.run(
    'Portal Admin',
    'admin@jobportal.dev',
    passwordHash,
    'admin',
    'HireFlow',
    'Platform Administrator',
    'Remote',
    'System administrator for HireFlow Job Portal.',
    JSON.stringify(['Administration'])
  );

  const e1 = Number(employer1.lastInsertRowid);
  const e2 = Number(employer2.lastInsertRowid);
  const s1 = Number(seeker.lastInsertRowid);

  const insertJob = db.prepare(`
    INSERT INTO jobs (
      employer_id, title, company, location, work_mode, job_type,
      experience_level, salary_min, salary_max, currency, category,
      skills, description, requirements, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleJobs = [
    [
      e1,
      'Senior Full-Stack JavaScript Engineer',
      'NovaTech Labs',
      'San Francisco, CA',
      'Remote',
      'Full-time',
      'Senior',
      135000,
      175000,
      'USD',
      'Engineering',
      JSON.stringify(['JavaScript', 'React', 'Node.js', 'Express', 'SQLite', 'PostgreSQL']),
      'Lead end-to-end architecture and feature delivery across our developer platform. You will collaborate closely with product designers and backend engineers to build responsive interfaces and high-throughput REST APIs.',
      '- 4+ years of production JavaScript experience across frontend and backend\n- Deep knowledge of React, Node.js, and relational database design\n- Strong communication skills and ownership mindset\n- Experience with automated testing and CI/CD pipelines',
      'open',
    ],
    [
      e1,
      'Backend Node.js Developer',
      'NovaTech Labs',
      'Seattle, WA',
      'Hybrid',
      'Full-time',
      'Mid',
      110000,
      140000,
      'USD',
      'Engineering',
      JSON.stringify(['Node.js', 'Express', 'REST APIs', 'SQL', 'Docker', 'Redis']),
      'Design and scale microservices powering real-time telemetry and workflow orchestration for thousands of enterprise customers.',
      '- 2+ years building scalable Node.js backend services\n- Solid understanding of SQL indexing, query optimization, and auth patterns\n- Familiarity with containerization and cloud deployments',
      'open',
    ],
    [
      e2,
      'Frontend React Engineer',
      'PixelCraft Studio',
      'New York, NY',
      'Remote',
      'Full-time',
      'Mid',
      105000,
      135000,
      'USD',
      'Engineering',
      JSON.stringify(['React', 'JavaScript', 'CSS', 'Vite', 'Accessibility', 'Figma']),
      'Craft fast, accessible, pixel-accurate user interfaces for modern SaaS clients. You will own component libraries and interactive dashboards.',
      '- 2+ years working with modern React and state management\n- Eye for typography, spacing, and responsive layouts\n- Experience collaborating with designers in Figma',
      'open',
    ],
    [
      e2,
      'Senior Product Designer (UI/UX)',
      'PixelCraft Studio',
      'New York, NY',
      'Hybrid',
      'Full-time',
      'Senior',
      125000,
      155000,
      'USD',
      'Design',
      JSON.stringify(['Figma', 'Design Systems', 'Prototyping', 'User Research', 'UI/UX']),
      'Shape intuitive end-to-end user journeys from discovery workshops to high-fidelity interactive prototypes and design system specifications.',
      '- Portfolio showcasing web and mobile product design\n- Experience scaling multi-brand design systems\n- Comfortable partnering directly with frontend engineers',
      'open',
    ],
    [
      e1,
      'DevOps & Cloud Infrastructure Engineer',
      'NovaTech Labs',
      'Austin, TX',
      'Remote',
      'Full-time',
      'Senior',
      140000,
      180000,
      'USD',
      'DevOps',
      JSON.stringify(['AWS', 'Terraform', 'Kubernetes', 'Linux', 'CI/CD', 'Monitoring']),
      'Automate infrastructure provisioning, strengthen security posture, and keep our multi-region Kubernetes clusters running at 99.99% uptime.',
      '- Hands-on experience with AWS or GCP and Infrastructure as Code\n- Production Kubernetes and observability experience\n- Strong scripting skills in JavaScript, Python, or Bash',
      'open',
    ],
    [
      e1,
      'Data Analyst — Growth & Product',
      'NovaTech Labs',
      'Chicago, IL',
      'Hybrid',
      'Full-time',
      'Mid',
      90000,
      115000,
      'USD',
      'Data',
      JSON.stringify(['SQL', 'Python', 'Analytics', 'A/B Testing', 'Dashboards']),
      'Turn product telemetry into clear business insights. Partner with Product Managers to measure funnel conversion, retention, and experiment outcomes.',
      '- Strong SQL skills and experience with BI visualization tools\n- Experience designing and evaluating A/B experiments\n- Ability to present complex findings clearly to stakeholders',
      'open',
    ],
    [
      e2,
      'Technical Product Manager',
      'PixelCraft Studio',
      'Boston, MA',
      'On-site',
      'Full-time',
      'Lead',
      145000,
      185000,
      'USD',
      'Product',
      JSON.stringify(['Product Strategy', 'Agile', 'Roadmapping', 'APIs', 'Stakeholder Management']),
      'Own the roadmap for our flagship collaboration platform. Translate customer feedback and market signals into high-impact quarterly releases.',
      '- 5+ years of product management in B2B SaaS\n- Technical background or deep fluency with web APIs and workflows\n- Track record of launching 0-to-1 products',
      'open',
    ],
    [
      e1,
      'Junior Web Developer Intern',
      'NovaTech Labs',
      'San Francisco, CA',
      'Remote',
      'Internship',
      'Entry',
      45000,
      60000,
      'USD',
      'Engineering',
      JSON.stringify(['JavaScript', 'HTML', 'CSS', 'React', 'Git']),
      'Join our engineering mentorship program for 6 months! Ship real production features alongside senior mentors with full-time conversion opportunities.',
      '- Solid fundamentals in JavaScript, HTML, and CSS\n- Familiarity with Git and building small React/Node projects\n- Curiosity and eagerness to learn best practices',
      'open',
    ],
    [
      e2,
      'Growth & Digital Marketing Specialist',
      'PixelCraft Studio',
      'Los Angeles, CA',
      'Remote',
      'Part-time',
      'Mid',
      65000,
      85000,
      'USD',
      'Marketing',
      JSON.stringify(['SEO', 'Content Strategy', 'Google Analytics', 'Paid Ads', 'Copywriting']),
      'Drive organic and paid acquisition across our digital studio services and SaaS templates. Optimize landing pages and lifecycle email campaigns.',
      '- 2+ years running B2B digital marketing campaigns\n- Hands-on experience with SEO, analytics, and conversion optimization\n- Crisp written communication skills',
      'open',
    ],
    [
      e1,
      'QA Automation Engineer (Contract)',
      'NovaTech Labs',
      'Denver, CO',
      'Remote',
      'Contract',
      'Mid',
      95000,
      120000,
      'USD',
      'Engineering',
      JSON.stringify(['Playwright', 'JavaScript', 'API Testing', 'CI/CD', 'QA']),
      'Build resilient end-to-end and API regression test suites in JavaScript so our teams can deploy confidently multiple times a day.',
      '- 2+ years writing automated browser and API tests in JavaScript\n- Experience integrating Playwright or Cypress in CI pipelines\n- Detail-oriented approach to edge cases and performance',
      'open',
    ],
  ];

  const jobIds = sampleJobs.map((job) => Number(insertJob.run(...job).lastInsertRowid));

  db.prepare(`
    INSERT INTO applications (job_id, seeker_id, cover_letter, status, employer_notes)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    jobIds[0],
    s1,
    'Hi NovaTech team, I have been building full-stack React and Node.js applications for 4 years and would love to bring my API and UI architecture experience to this role.',
    'shortlisted',
    'Strong JavaScript portfolio — schedule technical screen next week.'
  );

  db.prepare(`
    INSERT INTO applications (job_id, seeker_id, cover_letter, status, employer_notes)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    jobIds[2],
    s1,
    'Excited about PixelCraft Studio! I care deeply about accessible React component architecture and responsive UX.',
    'reviewing',
    ''
  );

  db.prepare(`
    INSERT INTO saved_jobs (job_id, seeker_id)
    VALUES (?, ?), (?, ?)
  `).run(jobIds[1], s1, jobIds[4], s1);

  return true;
}

const isDirectRun =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  const seeded = seedDatabaseIfEmpty();
  console.log(
    seeded
      ? 'Database seeded with demo accounts, jobs, and sample applications.'
      : 'Database already contains data; skipping seed.'
  );
}
