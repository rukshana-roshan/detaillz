// Customer-facing copy for the pages inside the site (everything after the homepage opening).
// Sell the value, not the mechanism: no internal tools, prompts, providers or unpublished features here.

// The seven areas customers choose from. `page` is the main service page; `more` are the detailed pages under it.
export const EXPERTISE = [
  {
    id: 'brand', name: 'Brand Studio', page: 'branding', more: [],
    promise: 'Be recognised. Be remembered.',
    line: 'Create an identity that makes your business unforgettable.',
    copy: 'We create distinctive brand identities that communicate who you are, what you stand for and why customers should choose you.',
    tags: ['Identity', 'Branding', 'Creative direction'],
    points: ['Brand identity and logo design', 'Brand strategy and positioning', 'Visual identity and brand guidelines', 'Creative marketing materials', 'Brand refresh and rebranding'],
    img: 'img/services/branding.jpg', alt: 'Navy, white and lilac brand stationery and colour swatches laid out on stone'
  },
  {
    id: 'social', name: 'Social Media Management', page: 'social-media', more: [],
    promise: 'Stay visible. Stay relevant.',
    line: 'Turn your social presence into meaningful customer connections.',
    copy: 'Build meaningful connections with your audience through consistent, engaging and strategically planned social media content.',
    tags: ['Strategy', 'Content', 'Management'],
    points: ['Monthly content strategy and planning', 'Caption writing and post design', 'Publishing across your relevant platforms', 'Consistent look and tone of voice', 'Performance insights you can understand'],
    img: 'img/services/mobile-apps.jpg', alt: 'Hands holding a phone showing a tidy feed of image tiles'
  },
  {
    id: 'content', name: 'Creative Content Production', page: 'media-production', more: [],
    promise: 'Content that stops the scroll.',
    line: 'Visual storytelling that captures attention.',
    copy: 'We transform ideas into compelling visual experiences that capture attention and communicate your message. Every piece is designed with purpose.',
    tags: ['Graphics', 'Videos', 'Product visuals'],
    points: ['Promotional graphics', 'Product visuals', 'Carousels for social media', 'Short-form videos', 'Motion creatives'],
    img: 'img/hero/hero-branding.jpg', alt: 'Creative director arranging printed layouts on a studio table in daylight'
  },
  {
    id: 'marketing', name: 'Digital Marketing & Growth', page: 'digital-marketing', more: ['seo'],
    promise: 'Reach the right people. Make a meaningful impact.',
    line: 'Connect your brand with the right audience.',
    copy: 'We develop marketing campaigns around your business goals, combining audience insights, creative storytelling and performance-focused strategies.',
    tags: ['Campaigns', 'Advertising', 'Growth'],
    points: ['Campaign planning around your goals', 'Audience insights', 'Paid advertising management', 'Email campaigns and newsletters', 'Search visibility'],
    img: 'img/services/seo.jpg', alt: 'Bakery owner greeting a customer who found the shop on his phone'
  },
  {
    id: 'web', name: 'Web Design & Engineering', page: 'websites', more: ['ecommerce', 'mobile-apps'],
    promise: 'Beautiful experiences. Powerful functionality.',
    line: 'Digital experiences built to impress and perform.',
    copy: 'We design and develop modern digital experiences that reflect your brand and support your business objectives, from a business website to an online store or a campaign landing page.',
    tags: ['Websites', 'E-commerce', 'Development'],
    points: ['Business websites', 'E-commerce stores', 'Campaign landing pages', 'Mobile apps', 'Training so you can edit it yourself'],
    img: 'img/services/websites.jpg', alt: 'Designer and client reviewing a website together on a desktop screen and laptop'
  },
  {
    id: 'strategy', name: 'Strategy & Market Intelligence', page: 'strategy', more: ['tech-consulting'],
    promise: 'Better insights. Smarter decisions.',
    line: 'Make smarter decisions with a clearer understanding of your market.',
    copy: 'We combine market research, competitor insights and strategic planning to help your business communicate more effectively and stand apart from the competition.',
    tags: ['Research', 'Positioning', 'Planning'],
    points: ['Market research', 'Competitor insights', 'Brand positioning', 'Opportunity mapping', 'A clear written plan'],
    img: 'img/tablet.webp', alt: 'Hands reviewing market charts on a tablet over a purple desk'
  },
  {
    id: 'technology', name: 'Technology & Digital Support', page: 'technology-support', more: ['web-hosting', 'domains', 'automation', 'artificial-intelligence'],
    promise: 'Technology that works for your business.',
    line: 'Keep your digital business moving forward.',
    copy: 'Simplify your digital journey with practical technology solutions and ongoing support. We help you maintain, improve and adapt your digital presence as your needs evolve.',
    tags: ['Digital solutions', 'Maintenance', 'Support'],
    points: ['Website care and updates', 'Hosting and domains', 'Time-saving automation', 'Customer chat assistants', 'Ongoing support from real people'],
    img: 'img/services/web-hosting.jpg', alt: 'Symmetrical navy server corridor lit by white strip lights'
  }
];

export const WHY = [
  ['Everything under one roof', 'One creative partner for your branding, content, marketing and digital development needs.'],
  ['Strategy before execution', 'Every creative decision begins with understanding your business, audience and objectives.'],
  ['Designed around your brand', 'Your business is unique. Your digital presence should be too.'],
  ['Attention to every detail', 'From the smallest visual element to the bigger business objective, we approach every project with care.'],
  ['Built for meaningful growth', 'We focus on creating work that supports your business goals, not simply work that looks good.'],
  ['A collaborative partnership', 'We work with you, listen to your ideas and build solutions around your needs.']
];

export const PROCESS = [
  { name: 'Discover', text: 'We listen, understand your business and identify your goals.', you: 'Tell us where you are today and where you want to go.', get: 'A shared understanding of the goal, the audience and the budget.' },
  { name: 'Strategise', text: 'We research your market and develop a clear creative direction.', you: 'Review the direction and tell us what feels right.', get: 'A written scope, timeline and price before any work begins.' },
  { name: 'Create', text: 'We bring your ideas to life through design, content and technology.', you: 'Give feedback at each check-in, so there are no late surprises.', get: 'Designs, content or a working build you can react to.' },
  { name: 'Deliver', text: 'We refine, review and prepare your digital experiences for launch.', you: 'Approve the final version. Nothing goes live without your yes.', get: 'A finished launch, your files and a clear handover.' },
  { name: 'Evolve', text: 'We evaluate performance and identify opportunities for continued improvement.', you: 'Decide what to improve next.', get: 'Plain-language insights and practical next steps.' }
];

export const SOLUTIONS = [
  { id: 'launch', name: 'Launch', who: 'For new businesses', promise: 'Build your foundation.', items: ['Brand identity', 'Digital presence', 'Launch creatives', 'Website solutions'], fit: 'You are starting something new and want to look established from day one.', areas: ['brand', 'content', 'web'] },
  { id: 'growth', name: 'Growth', who: 'For growing brands', promise: 'Build your momentum.', items: ['Social management', 'Content creation', 'Marketing campaigns', 'Performance insights'], fit: 'You have customers and a brand, and now you need steady, consistent visibility.', areas: ['social', 'content', 'marketing'] },
  { id: 'elevate', name: 'Elevate', who: 'For ambitious brands', promise: 'Build your advantage.', items: ['Digital strategy', 'Creative direction', 'Market intelligence', 'Integrated solutions'], fit: 'You are ready to stand apart and want strategy, creative and technology working as one.', areas: ['strategy', 'marketing', 'technology'] }
];

export const FAQS = [
  ['Do you work with small businesses?', 'Yes. We offer tailored solutions for startups, small businesses and established brands.'],
  ['Can you manage our complete digital presence?', 'Yes. We can bring together branding, social media, content, marketing and website services according to your requirements.'],
  ['Do you offer customised packages?', 'Absolutely. Our solutions are tailored to your business objectives, requirements and budget.'],
  ['Can you work with our existing brand identity?', 'Yes. We can work within your existing brand guidelines or help you develop a refreshed identity.'],
  ['How much does a project cost?', 'Pricing depends on the scope, complexity and requirements of your project. Contact us for a customised proposal.'],
  ['How do we get started?', 'Simply submit a project enquiry or contact our team to discuss your requirements.']
];

export const STANDARDS = [
  ['A price before we start', 'Scope, timeline and price are agreed in writing before any work begins.'],
  ['Carefully reviewed work', 'A person checks every piece against your brand and your brief before you see it.'],
  ['Nothing goes live without you', 'You approve what is published under your name.'],
  ['You own what we build', 'Once paid in full, the final deliverables belong to you.']
];
