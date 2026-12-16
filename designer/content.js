/*
 * Designer portfolio content.
 * Edit this file only: every word, colour and list on the page comes from here.
 * Project covers are drawn from the "cover" settings, so you need no images to start.
 * To use real images later, add  image: 'images/my-project.webp'  to a project.
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    title: 'Ayesha Raza | Product and brand designer in Karachi',
    description: 'Ayesha Raza is a product and brand designer in Karachi, Pakistan. Selected work in mobile apps, design systems and identities for fintech, retail and food brands.',
    url: 'https://asimcreative.github.io/portfolio-templates-pack/designer/',
    storageKey: 'ptp-theme-designer'
  },
  person: {
    name: 'Ayesha Raza',
    role: 'Product and brand designer',
    location: 'Karachi, Pakistan',
    email: 'hello@example.com',
    availability: 'Open to freelance and full-time roles'
  },
  nav: [
    { label: 'Work', href: '#work' },
    { label: 'Services', href: '#services' },
    { label: 'Process', href: '#process' },
    { label: 'Say hi', href: '#contact' }
  ],
  hero: {
    hello: 'Salaam! I’m Ayesha.',
    headline: 'I design friendly products people actually finish using.',
    intro: 'Seven years of turning messy requirements into clear apps, design systems and brands for teams in Karachi, Dubai and London.',
    cta: { label: 'See selected work', href: '#work' }
  },
  work: {
    heading: 'Selected work',
    items: [
      {
        title: 'Paisa Wallet',
        client: 'Fintech startup',
        year: 2026,
        summary: 'Redesigned onboarding and bill payments for a mobile wallet with 2 million users. Sign-up completion went from 41% to 68%.',
        tags: ['Mobile app', 'UX research', 'Design system'],
        cover: { style: 'circles', colors: ['#ffd166', '#ef476f', '#2b2d42'] },
        url: 'https://example.com/paisa-wallet'
      },
      {
        title: 'Chai Khana',
        client: 'Tea café chain',
        year: 2025,
        summary: 'Brand identity, menu boards and packaging for 9 cafés, built around a hand-drawn kettle mark and truck-art borders.',
        tags: ['Branding', 'Packaging', 'Signage'],
        cover: { style: 'arch', colors: ['#f4a261', '#264653', '#e9c46a'] },
        url: 'https://example.com/chai-khana'
      },
      {
        title: 'Kapra Market',
        client: 'Fashion marketplace',
        year: 2025,
        summary: 'Shopping app with size help in Urdu and English, cash on delivery tracking and a seller dashboard.',
        tags: ['E-commerce', 'Bilingual UI', 'Prototyping'],
        cover: { style: 'stripes', colors: ['#8ecae6', '#023047', '#fb8500'] },
        url: 'https://example.com/kapra-market'
      },
      {
        title: 'Shifa Health',
        client: 'Telemedicine service',
        year: 2024,
        summary: 'Accessible video consultation flow for older patients: bigger targets, plain language and an audio-only mode for weak signals.',
        tags: ['Accessibility', 'Healthcare', 'Usability tests'],
        cover: { style: 'grid', colors: ['#b8f2e6', '#2a9d8f', '#1d3557'] },
        url: 'https://example.com/shifa-health'
      }
    ]
  },
  services: {
    heading: 'What I can help with',
    items: [
      { name: 'Product design', text: 'Flows, wireframes and polished UI for web and mobile apps, tested with real users.' },
      { name: 'Design systems', text: 'Tokens, components and docs your developers will enjoy, in Figma and in code.' },
      { name: 'Brand identity', text: 'Logo, colour, type and the guidelines that keep them consistent everywhere.' },
      { name: 'UX audits', text: 'A clear, prioritised list of what is costing you conversions and how to fix it.' }
    ]
  },
  process: {
    heading: 'How we work together',
    steps: [
      { name: 'Listen', text: 'A call to understand your users, goals and constraints. No jargon.' },
      { name: 'Sketch', text: 'Rough options quickly, so we pick a direction before polishing anything.' },
      { name: 'Design', text: 'High-fidelity screens and prototypes, reviewed every week.' },
      { name: 'Hand over', text: 'Specs, assets and a walkthrough for your developers, plus two weeks of support.' }
    ]
  },
  clients: {
    heading: 'Teams I’ve worked with',
    names: ['Paisa', 'Chai Khana', 'Kapra', 'Shifa', 'Bazaar Mart', 'Roshni Bank', 'Safar Tours']
  },
  testimonials: {
    heading: 'Kind words',
    items: [
      { quote: 'Ayesha found the three screens where we were losing people and fixed them in a week. Our support tickets halved.', name: 'Omar Siddiqui', title: 'Product lead, Paisa Wallet' },
      { quote: 'The brand feels like us, only better. Customers take photos of the cups.', name: 'Mehwish Ali', title: 'Founder, Chai Khana' }
    ]
  },
  contact: {
    heading: 'Got a project? Let’s talk.',
    text: 'Share a few lines about the problem, your timeline and budget. I reply within two working days.',
    socials: [
      { label: 'Dribbble', url: 'https://dribbble.com/' },
      { label: 'Behance', url: 'https://www.behance.net/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' }
    ]
  },
  footer: {
    note: 'Designed in Karachi.'
  }
};
