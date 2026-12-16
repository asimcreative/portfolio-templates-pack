/*
 * Freelancer agency portfolio content.
 * Edit this file only. Prices are listed per currency; the first currency in
 * "currencies" is shown by default and visitors can switch with the toggle.
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    title: 'Indus Studio | Freelance web design and development team in Pakistan',
    description: 'Indus Studio is a small freelance team in Karachi and Lahore building websites, online stores and web apps for businesses in Pakistan and abroad. Clear packages in PKR and USD.',
    url: 'https://asimcreative.github.io/portfolio-templates-pack/agency/',
    storageKey: 'ptp-theme-agency',
    currencies: [
      { code: 'PKR', label: 'PKR', locale: 'en-PK' },
      { code: 'USD', label: 'USD', locale: 'en-US' }
    ]
  },
  person: {
    name: 'Indus Studio',
    role: 'Freelance web design and development team',
    location: 'Karachi and Lahore, Pakistan',
    email: 'hello@example.com'
  },
  nav: [
    { label: 'Services', href: '#services' },
    { label: 'Work', href: '#work' },
    { label: 'Team', href: '#team' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' }
  ],
  hero: {
    badge: 'Remote team · Karachi and Lahore',
    headline: 'Websites and web apps that bring in business.',
    intro: 'We are four freelancers who work as one studio: design, development, content and support under one roof, with one point of contact and fixed prices.',
    ctas: [
      { label: 'Get a quote', href: '#contact', primary: true },
      { label: 'See our work', href: '#work' }
    ],
    stats: [
      { value: '120+', label: 'Projects delivered' },
      { value: '9 yrs', label: 'Working together' },
      { value: '4.9/5', label: 'Average client rating' },
      { value: '24 h', label: 'Reply time' }
    ]
  },
  services: {
    heading: 'What we do',
    intro: 'Everything a growing business needs on the web, from the first sketch to monthly care.',
    items: [
      { icon: 'design', name: 'UI and UX design', text: 'Wireframes, prototypes and polished interfaces, tested on the phones your customers use.' },
      { icon: 'code', name: 'Web development', text: 'Fast sites and web apps on Laravel, WordPress or plain HTML, built to be easy to update.' },
      { icon: 'cart', name: 'Online stores', text: 'WooCommerce and Shopify stores with cash on delivery, courier tracking and local payment options.' },
      { icon: 'chart', name: 'SEO and analytics', text: 'Technical SEO, Core Web Vitals and reports that tell you what is working.' },
      { icon: 'shield', name: 'Care plans', text: 'Updates, backups, uptime checks and small changes every month, without the agency overhead.' },
      { icon: 'rocket', name: 'Launch support', text: 'Domains, hosting, email and a smooth go-live, with training for your team.' }
    ]
  },
  work: {
    heading: 'Recent work',
    items: [
      { client: 'Sehat Pharmacy', industry: 'Healthcare retail', title: 'Online ordering for 18 branches', text: 'Prescription upload, branch stock lookup and cash on delivery across Karachi.', metric: { value: '3.2x', label: 'more online orders' }, url: 'https://example.com/sehat' },
      { client: 'Kisan Connect', industry: 'Agritech', title: 'Crop price app in Urdu', text: 'A light web app that works on slow connections and shows daily mandi rates in Urdu.', metric: { value: '45k', label: 'monthly users' }, url: 'https://example.com/kisan' },
      { client: 'Noor Textiles', industry: 'Manufacturing', title: 'B2B catalogue and quote system', text: 'A product catalogue for overseas buyers with sample requests and a quote workflow.', metric: { value: '60%', label: 'faster quotes' }, url: 'https://example.com/noor' }
    ]
  },
  team: {
    heading: 'The team',
    members: [
      { name: 'Asad Khan', role: 'Project lead and developer', initials: 'AK', color: '#3a3ae0' },
      { name: 'Hira Shah', role: 'UI and UX designer', initials: 'HS', color: '#c2255c' },
      { name: 'Usman Tariq', role: 'WordPress and WooCommerce', initials: 'UT', color: '#0b7a75' },
      { name: 'Maryam Iqbal', role: 'Content and SEO', initials: 'MI', color: '#9a5b00' }
    ]
  },
  pricing: {
    heading: 'Simple packages',
    intro: 'Fixed prices with 50% upfront and 50% on launch. Every package includes hosting setup and 30 days of free fixes.',
    plans: [
      { name: 'Starter site', prices: { PKR: 85000, USD: 350 }, period: 'one time', features: ['Up to 5 pages', 'Mobile-first design', 'Contact and WhatsApp buttons', 'Basic SEO setup'] },
      { name: 'Online store', prices: { PKR: 240000, USD: 950 }, period: 'one time', features: ['WooCommerce or Shopify', 'Cash on delivery and courier setup', 'Up to 100 products loaded', 'Training session'], featured: true },
      { name: 'Care plan', prices: { PKR: 25000, USD: 99 }, period: 'per month', features: ['Updates and backups', 'Uptime monitoring', '3 hours of changes', 'Monthly report'] }
    ]
  },
  testimonials: {
    heading: 'What clients say',
    items: [
      { quote: 'They handled design, development and even the courier integration. Orders started coming in the first week.', name: 'Faisal Mirza', title: 'Operations manager, Sehat Pharmacy' },
      { quote: 'One WhatsApp group, clear weekly updates and no surprises on the invoice. Rare and refreshing.', name: 'Zainab Hussain', title: 'Founder, Noor Textiles' }
    ]
  },
  faq: {
    heading: 'Questions we hear a lot',
    items: [
      { q: 'How long does a project take?', a: 'A starter site takes two to three weeks and an online store four to six weeks, depending on how quickly content and feedback arrive.' },
      { q: 'Do you work with clients outside Pakistan?', a: 'Yes. About half of our clients are in the Gulf, the UK and North America. We invoice in USD and overlap with your working hours.' },
      { q: 'Can I update the website myself?', a: 'Yes. Every site comes with an easy editor and a recorded walkthrough, and our care plan covers anything you would rather not do.' },
      { q: 'How do payments work?', a: 'Half upfront and half on launch, by bank transfer in Pakistan or by card and international transfer abroad.' }
    ]
  },
  contact: {
    heading: 'Tell us about your project',
    text: 'Fill in a few details and we will reply within one working day with questions or a quote.',
    services: ['New website', 'Online store', 'Web app', 'Redesign', 'Care plan', 'Not sure yet'],
    budgets: ['Under PKR 100k', 'PKR 100k to 300k', 'PKR 300k to 1M', 'Over PKR 1M', 'Prefer to discuss']
  },
  footer: {
    note: 'A freelance team, working remotely across Pakistan.'
  }
};
