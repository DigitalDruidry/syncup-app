import { STATUS, toLocalInput } from './events';

export const DEFAULT_IMAGES = [
  { name: 'Dining', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
  { name: 'Outdoors', url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=800&q=80' },
  { name: 'Party', url: 'https://images.unsplash.com/photo-1530103862676-de3c9da59af7?auto=format&fit=crop&w=800&q=80' },
  { name: 'Coffee', url: 'https://images.unsplash.com/photo-1461023058943-716d1529c1d1?auto=format&fit=crop&w=800&q=80' },
  { name: 'Drinks', url: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80' },
];

const image = (name) => DEFAULT_IMAGES.find((i) => i.name === name).url;

export const buildSamples = () => {
  const at = (days, hour) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return toLocalInput(d);
  };

  return [
    {
      title: 'Summer Beach Trip',
      date: at(14, 9),
      location: 'Gold Coast',
      description: "Weekend getaway! Don't forget sunscreen and snacks. We're meeting at Ben's house at 9am.",
      photoUrl: image('Outdoors'),
    },
    {
      title: 'Christmas Dinner',
      date: at(4, 19),
      location: "Sarah's Place",
      description: "Potluck style. I'm making the roast! Dress code: Ugly Sweaters.",
      photoUrl: image('Dining'),
    },
    {
      title: 'Quick Coffee',
      date: at(1, 8),
      location: 'The Roasted Bean',
      description: 'Just a quick catchup before work. 8am sharp.',
      photoUrl: image('Coffee'),
    },
    {
      title: 'Sunday Brunch',
      date: at(-7, 10),
      location: 'Bluebird Cafe',
      description: 'Pancakes! Table booked for six.',
      photoUrl: image('Drinks'),
    },
    {
      title: 'Halloween Movie Night',
      date: at(-20, 19),
      location: "Mike's Basement",
      description: 'Five scary movies, one bowl of popcorn.',
      photoUrl: image('Party'),
      status: STATUS.HAPPENED,
      recap: 'Regretted it immediately. Popcorn was good though.',
    },
  ];
};
