export interface Testimonial {
  id: string;
  name: string;
  city: string;
  rating: number;
  review: string;
  date: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'priya-tiwari',
    name: 'Priya Tiwari',
    city: 'Jabalpur, MP',
    rating: 5,
    review:
      'Ordered a walnut wooden frame for our parents’ anniversary. The grain finish feels genuinely solid, printing colors are sharp, and it arrived wrapped safely with zero damage.',
    date: 'Dec 2026',
  },
  {
    id: 'rahul-dubey',
    name: 'Rahul Dubey',
    city: 'Katni, MP',
    rating: 5,
    review:
      'Got a custom couple frame designed right from my phone. Previewing the mat border and size before paying made it effortless. Really quick response on WhatsApp too!',
    date: 'Dec 2026',
  },
  {
    id: 'anjali-singh',
    name: 'Anjali Singh',
    city: 'Umaria, MP',
    rating: 5,
    review:
      'We have ordered both wedding portraits and tabletop frames from Om Photo Studio. Consistent craftsmanship every time and fair pricing compared to online marketplaces.',
    date: 'Nov 2026',
  },
  {
    id: 'vikram-joshi',
    name: 'Vikram Joshi',
    city: 'Indore, MP',
    rating: 5,
    review:
      'The collage wall frame completely transformed our living room wall. Corners are cleanly joined, glass has minimal glare, and hanging hooks were already fitted.',
    date: 'Nov 2026',
  },
  {
    id: 'megha-gupta',
    name: 'Megha Gupta',
    city: 'Bhopal, MP',
    rating: 5,
    review:
      'Bought the LED backlit frame as a birthday gift. Warm glow looks gorgeous at night and packaging felt ready to gift straight out of the box.',
    date: 'Oct 2026',
  },
];
