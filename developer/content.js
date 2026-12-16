/*
 * Developer portfolio content.
 * Edit this file only: every word, link and list on the page comes from here.
 * Plain data, no build step. Keep the property names, change the values.
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    title: 'Hamza Qureshi | Laravel and Vue developer in Lahore',
    description: 'Hamza Qureshi is a full-stack Laravel and Vue developer in Lahore, Pakistan, building fast web apps, APIs and dashboards for startups and agencies.',
    url: 'https://asimcreative.github.io/portfolio-templates-pack/developer/',
    storageKey: 'ptp-theme-developer'
  },
  person: {
    name: 'Hamza Qureshi',
    handle: 'hamza.dev',
    role: 'Full-stack developer',
    location: 'Lahore, Pakistan',
    timezone: 'PKT (UTC+5)',
    email: 'hello@example.com',
    available: true,
    availability: 'Booking projects from February 2027'
  },
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Contact', href: '#contact' }
  ],
  hero: {
    eyebrow: '~/hamza $ whoami',
    headline: 'I build fast, boring-in-a-good-way web apps.',
    intro: 'Laravel APIs, Vue and Livewire front ends, and the deploy scripts that keep them running. Eight years of shipping products for startups in Pakistan, the Gulf and the UK.',
    ctas: [
      { label: 'See my work', href: '#projects', primary: true },
      { label: 'Start a project', href: '#contact' }
    ],
    terminal: [
      { cmd: 'php artisan about --only=me', out: 'Laravel 12, PHP 8.4, MySQL, Redis' },
      { cmd: 'git log --author=hamza | wc -l', out: '14,302 commits' },
      { cmd: 'uptime --clients', out: '42 projects, 0 missed deadlines' }
    ]
  },
  about: {
    heading: 'About',
    paragraphs: [
      'I started with WordPress sites for shops on Hall Road and moved into Laravel when the shops needed stock systems, not just pages. Today I lead small builds end to end: data model, API, admin panel, front end and the server it runs on.',
      'I care about readable code, honest estimates and software that still makes sense to the next developer. Most of my clients come back for the second project.'
    ],
    facts: [
      { label: 'Experience', value: '8 years' },
      { label: 'Projects shipped', value: '42' },
      { label: 'Open source packages', value: '6' },
      { label: 'Time zone', value: 'PKT (UTC+5)' }
    ]
  },
  skills: {
    heading: 'Stack',
    groups: [
      { name: 'Back end', items: ['PHP 8', 'Laravel', 'REST and GraphQL APIs', 'Queues and jobs', 'MySQL', 'Redis'] },
      { name: 'Front end', items: ['Vue 3', 'Livewire', 'Alpine.js', 'Tailwind CSS', 'TypeScript'] },
      { name: 'Ops', items: ['Linux servers', 'Nginx', 'Docker', 'GitHub Actions', 'Backups and monitoring'] }
    ]
  },
  projects: {
    heading: 'Selected projects',
    intro: 'A few things I have built recently. Client names are changed where contracts ask for it.',
    items: [
      {
        name: 'Bazaar POS',
        year: 2026,
        summary: 'Point of sale and stock app for a chain of 14 clothing stores, with offline billing that syncs when the connection returns.',
        stack: ['Laravel', 'Vue 3', 'IndexedDB', 'MySQL'],
        result: 'Checkout time down from 3 minutes to 40 seconds',
        links: [{ label: 'Case study', url: 'https://example.com/bazaar-pos' }]
      },
      {
        name: 'Rozgar Jobs API',
        year: 2025,
        summary: 'Public API and admin panel for a job board serving 200k monthly visitors, with Urdu and English listings and SMS alerts.',
        stack: ['Laravel', 'Sanctum', 'Meilisearch', 'Redis'],
        result: 'p95 response time under 120 ms',
        links: [{ label: 'API docs', url: 'https://example.com/rozgar-api' }]
      },
      {
        name: 'laravel-cnic-rules',
        year: 2024,
        summary: 'Open source validation rules for Pakistani CNIC, mobile and NTN numbers. Used in more than 300 projects.',
        stack: ['PHP', 'Laravel', 'PHPUnit'],
        result: '1.2k stars, 60k installs',
        links: [{ label: 'Source', url: 'https://example.com/laravel-cnic-rules' }]
      },
      {
        name: 'Clinic Queue',
        year: 2024,
        summary: 'Token and appointment system for a group of clinics in Lahore, with a TV display and WhatsApp reminders.',
        stack: ['Livewire', 'Alpine.js', 'Laravel Reverb'],
        result: 'Waiting room crowding cut by half',
        links: [{ label: 'Demo video', url: 'https://example.com/clinic-queue' }]
      }
    ]
  },
  experience: {
    heading: 'Experience',
    items: [
      { role: 'Freelance full-stack developer', company: 'Self-employed', period: '2022 to now', points: ['Build and maintain Laravel products for 11 regular clients.', 'Set up CI, backups and monitoring for every project I hand over.'] },
      { role: 'Senior backend developer', company: 'Fictional Labs, Lahore', period: '2019 to 2022', points: ['Led a team of four on a logistics platform handling 30k parcels a day.', 'Moved the monolith to queues and cut server costs by 35%.'] },
      { role: 'Web developer', company: 'Pixel Bazaar, Lahore', period: '2017 to 2019', points: ['Built 60+ WordPress and WooCommerce stores.', 'Wrote the agency’s first Laravel starter kit.'] }
    ]
  },
  contact: {
    heading: 'Let’s build something',
    text: 'Tell me what you are making, your timeline and your budget range. I reply within one working day.',
    socials: [
      { label: 'GitHub', url: 'https://github.com/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' }
    ]
  },
  footer: {
    note: 'Built with plain HTML, CSS and a little JavaScript.'
  }
};
