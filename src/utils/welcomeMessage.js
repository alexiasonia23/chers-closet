// src/utils/welcomeMessage.js
// Dynamic welcome messages for the home screen.
// Cher's voice, Sophia's wardrobe.

const getSeasonalMessages = () => {
  const month = new Date().getMonth(); // 0 = January

  if (month >= 2 && month <= 4) {
    // Spring: March, April, May
    return [
      "Spring has sprung and so has your wardrobe. Your dresses have been waiting patiently.",
      "Floral season is officially open. You're very prepared.",
      "It's giving farmers market. It's giving garden party. It's giving you, actually.",
    ];
  } else if (month >= 5 && month <= 7) {
    // Summer: June, July, August
    return [
      "Sun's out. Your dresses have been waiting patiently all winter.",
      "Vacation mode is a state of mind. A very well-dressed state of mind.",
      "It's too hot for excuses. Let's build something breezy.",
    ];
  } else if (month >= 8 && month <= 10) {
    // Fall: September, October, November
    return [
      "Fall is here and you have 24 coats. This is your moment.",
      "Layering season. Your favorite sport.",
      "The leaves are changing. Your outfits don't have to.",
    ];
  } else {
    // Winter: December, January, February
    return [
      "It's cold outside. Good thing your coat collection is a personality.",
      "Winter dressing is an art form. Luckily, you're an artist.",
      "Shearling weather. You have 6 of them. Truly no notes.",
    ];
  }
};

const getDayOfWeekMessage = () => {
  const day = new Date().getDay(); // 0 = Sunday
  const messages = {
    0: "It's Sunday. Farmers market? Brunch? Both? Your closet says yes to all of it.",
    1: "It's Monday. Dress like you're the main character. Because you are.",
    2: "Tuesday. Underrated day for a great outfit.",
    3: "It's Wednesday. Hump day calls for your best trousers.",
    4: "Thursday. Almost there. Make it count.",
    5: "It's Friday. You already know.",
    6: "Saturday. The whole day is yours. Dress accordingly.",
  };
  return messages[day];
};

const getClosetDataMessages = (items) => {
  const messages = [];
  const total = items.filter((i) => !i.workout && !i.maternity && !i.archived).length;
  const blackItems = items.filter((i) => i.colors?.includes("black") && !i.archived).length;
  const thriftedItems = items.filter((i) => i.tags?.includes("thrifted") && !i.archived).length;
  const shoes = items.filter((i) => i.category === "shoes" && !i.archived).length;
  const dresses = items.filter((i) => i.category === "dress" && !i.archived).length;
  const jumpsuits = items.filter((i) => i.category === "jumpsuit" && !i.archived).length;

  if (total > 0) {
    messages.push(`You have ${total} items in here. Zero excuses to ever say you have nothing to wear.`);
  }
  if (blackItems > 20) {
    messages.push(`${blackItems} black items and counting. A classic. An institution. A lifestyle.`);
  }
  if (thriftedItems > 10) {
    messages.push(`${thriftedItems} thrifted pieces and counting. Sustainable and stylish. The dream.`);
  }
  if (shoes > 0) {
    messages.push(`Your shoe collection has ${shoes} pairs doing the hardest work in this closet. Respect.`);
  }
  if (dresses > 0 && jumpsuits > 0) {
    messages.push(`${dresses} dresses, ${jumpsuits} jumpsuits, and a whole lot of potential. Let's get to work.`);
  }

  return messages;
};

const GENERIC_MESSAGES = [
  "Okay, so here's the sitch. \"I have nothing to wear\" is not an option in here.",
  "Welcome back. Your wardrobe missed you.",
  "Let's build something fabulous. As if you'd build anything else.",
  "You know what they say. You can never be overdressed or overeducated.",
  "Your closet called. It's ready when you are.",
  "New outfit, who dis.",
  "The most important decision of the day starts here.",
  "Good taste is not a privilege. It's a practice. And you practice daily.",
  "Today's agenda: look incredible. You're already halfway there.",
  "As Cher once said: I don't want to be a traitor to my generation. So let's dress accordingly.",
];

const getTripMessage = (trips) => {
  if (!trips || trips.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingTrip = trips
    .filter((trip) => {
      const start = new Date(trip.startDate);
      const diffDays = Math.ceil((start - today) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 14;
    })
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];

  if (!upcomingTrip) return null;

  const daysUntil = Math.ceil(
    (new Date(upcomingTrip.startDate) - today) / (1000 * 60 * 60 * 24)
  );

  const tripMessages = [
    `You have ${upcomingTrip.destination} in ${daysUntil} day${daysUntil === 1 ? "" : "s"}. Have you packed yet?`,
    `${upcomingTrip.destination} is ${daysUntil} day${daysUntil === 1 ? "" : "s"} away. Your suitcase is judging you.`,
    `Leaving for ${upcomingTrip.destination} soon. Let's make sure you're ready.`,
  ];

  return tripMessages[Math.floor(Math.random() * tripMessages.length)];
};

const getDeclutterMessage = (items) => {
  const declutterCount = items.filter((i) => i.declutter && !i.archived).length;
  if (declutterCount === 0) return null;

  const messages = [
    `Heads up — you have ${declutterCount} item${declutterCount === 1 ? "" : "s"} flagged for decluttering. Whenever you're ready.`,
    `${declutterCount} piece${declutterCount === 1 ? "" : "s"} waiting for a decision. No rush. But also, no rush.`,
  ];

  return messages[Math.floor(Math.random() * messages.length)];
};

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Returns a dynamic welcome message based on trips, declutter status,
 * season, day of week, and closet data.
 *
 * Usage:
 *   import { getWelcomeMessage } from '../utils/welcomeMessage';
 *   const message = getWelcomeMessage(items, trips);
 */
export const getWelcomeMessage = (items = [], trips = []) => {
  // 1. Upcoming trip within 14 days — always takes priority
  const tripMessage = getTripMessage(trips);
  if (tripMessage) return tripMessage;

  // 2. Declutter nudge — 20% chance if declutter items exist
  const declutterMessage = getDeclutterMessage(items);
  if (declutterMessage && Math.random() < 0.2) return declutterMessage;

  // 3. Build a pool from seasonal + day-of-week + closet data + generic
  const pool = [
    ...getSeasonalMessages(),
    getDayOfWeekMessage(),
    ...getClosetDataMessages(items),
    ...GENERIC_MESSAGES,
  ].filter(Boolean);

  return pickRandom(pool);
};
