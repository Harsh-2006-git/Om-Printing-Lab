export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  href: string;
  image: string;
  description: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'wooden',
    name: 'Wooden Frames',
    slug: 'wooden',
    href: '/collections?category=wooden',
    image: '/images/framenest/prod-wooden.jpg',
    description: 'Handcrafted solid oak & walnut frames',
  },
  {
    id: 'acrylic',
    name: 'Acrylic Frames',
    slug: 'minimalist',
    href: '/collections?category=minimalist',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
    description: 'Crystal-clear modern floating frames',
  },
  {
    id: 'collage',
    name: 'Collage Frames',
    slug: 'collage',
    href: '/collections?category=collage',
    image: '/images/framenest/prod-collage.jpg',
    description: 'Multi-photo storytelling wall layouts',
  },
  {
    id: 'couple',
    name: 'Couple Frames',
    slug: 'couple',
    href: '/collections?category=couple',
    image: '/images/framenest/prod-couple.jpg',
    description: 'Romantic frames for special memories',
  },
  {
    id: 'family',
    name: 'Family Frames',
    slug: 'family',
    href: '/collections?category=family',
    image: '/images/category-photo-frame.jpg',
    description: 'Warm frames for family portraits',
  },
  {
    id: 'wall',
    name: 'Wall Frames',
    slug: 'gallery-wall',
    href: '/collections?category=gallery-wall',
    image: '/images/framenest/prod-black.jpg',
    description: 'Ready-to-hang gallery wall sets',
  },
  {
    id: 'tabletop',
    name: 'Tabletop Frames',
    slug: 'tabletop',
    href: '/collections?category=wooden',
    image: '/images/category-photo-prints.jpg',
    description: 'Minimal desk & shelf photo frames',
  },
  {
    id: 'personalized',
    name: 'Personalized Frames',
    slug: 'personalized',
    href: '/custom-frames',
    image: '/images/category-gifts.jpg',
    description: 'Custom engraved & gifted frames',
  },
];
