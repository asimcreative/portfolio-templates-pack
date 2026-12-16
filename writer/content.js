/*
 * Writer portfolio content.
 * Edit this file only. Dates are ISO (YYYY-MM-DD) and are shown in the reader's
 * chosen locale; reading time is worked out from "words".
 * For a piece in another language, set lang (and dir: 'rtl' for Urdu or Arabic).
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    title: 'Sana Malik | Writer, editor and content strategist in Islamabad',
    description: 'Sana Malik is a writer, editor and content strategist in Islamabad, Pakistan. Essays, long-form features, books and copywriting in English and Urdu.',
    url: 'https://asimcreative.github.io/portfolio-templates-pack/writer/',
    storageKey: 'ptp-theme-writer',
    locale: 'en-GB',
    wordsPerMinute: 230
  },
  person: {
    name: 'Sana Malik',
    role: 'Writer, editor and content strategist',
    location: 'Islamabad, Pakistan',
    email: 'hello@example.com'
  },
  nav: [
    { label: 'Writing', href: '#writing' },
    { label: 'Books', href: '#books' },
    { label: 'Services', href: '#services' },
    { label: 'Newsletter', href: '#newsletter' },
    { label: 'Contact', href: '#contact' }
  ],
  masthead: {
    edition: 'Essays · Features · Copy',
    tagline: 'Stories about cities, families and the work we do, written to be read to the end.',
    intro: 'I write long-form features and personal essays in English and Urdu, edit non-fiction, and help brands sound like people. My work has appeared in national newspapers, literary journals and the occasional cereal box.'
  },
  writing: {
    heading: 'Selected writing',
    items: [
      {
        title: 'The last tram of Karachi',
        publication: 'A national weekly magazine',
        date: '2026-09-14',
        words: 4200,
        summary: 'Tracing the route of a tram line that closed in 1975 with the people who still remember the bell.',
        url: 'https://example.com/last-tram',
        featured: true
      },
      {
        title: 'What my grandmother’s recipe book taught me about editing',
        publication: 'A literary journal',
        date: '2026-05-02',
        words: 1800,
        summary: 'Margins full of corrections, and why the best edits are the ones you cannot see.',
        url: 'https://example.com/recipe-book'
      },
      {
        title: 'کراچی کی بارش اور ہم',
        publication: 'An Urdu daily (column)',
        date: '2025-08-20',
        words: 1100,
        summary: 'A column on the first monsoon rain in Karachi: flooded underpasses, pakoras and neighbours.',
        url: 'https://example.com/karachi-baarish',
        lang: 'ur',
        dir: 'rtl'
      },
      {
        title: 'Freelancing from Pakistan: the paperwork nobody mentions',
        publication: 'A business newsletter',
        date: '2025-03-11',
        words: 2600,
        summary: 'Payoneer, tax filing and invoices: a practical guide that became my most shared piece.',
        url: 'https://example.com/freelance-paperwork'
      }
    ]
  },
  books: {
    heading: 'Books',
    items: [
      { title: 'Rooftop Summers', year: 2024, publisher: 'An independent press, Lahore', blurb: 'Linked essays about growing up in a joint family, one summer per chapter.', color: '#9b2226' },
      { title: 'Small Print', year: 2021, publisher: 'Self-published', blurb: 'A short, practical guide to writing clear terms, policies and product copy.', color: '#005f73' }
    ]
  },
  services: {
    heading: 'Work with me',
    items: [
      { name: 'Features and essays', text: 'Reported long-form pieces and commissioned essays for magazines and brands.' },
      { name: 'Editing', text: 'Structural and line editing for non-fiction books, reports and long articles.' },
      { name: 'Content strategy', text: 'Voice, tone and content plans for websites and apps, with a style guide your team can use.' },
      { name: 'Urdu and English copy', text: 'Bilingual website and campaign copy that reads naturally in both languages.' }
    ]
  },
  publications: {
    heading: 'Published in',
    names: ['National weeklies', 'Urdu dailies', 'Literary journals', 'Travel magazines', 'Business newsletters']
  },
  newsletter: {
    heading: 'The Sunday Letter',
    text: 'One short essay and three links worth your time, every other Sunday. No spam, unsubscribe any time.',
    subject: 'Please add me to The Sunday Letter'
  },
  contact: {
    heading: 'Commissions and enquiries',
    text: 'For commissions, editing or speaking, write with a short brief and your deadline. I answer every message within three working days.',
    socials: [
      { label: 'Substack', url: 'https://substack.com/' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' }
    ]
  },
  footer: {
    note: 'Words are copyright of the author.'
  }
};
