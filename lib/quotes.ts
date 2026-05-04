// 31 quotes on discipline, consistency, and hard work — one per day of May.
// Indexed by day of month (1-31).

export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "It's not that I'm so smart, it's just that I stay with problems longer.", author: "Albert Einstein" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Suffer the pain of discipline or suffer the pain of regret.", author: "Jim Rohn" },
  { text: "Motivation gets you going, but discipline keeps you growing.", author: "John C. Maxwell" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Anonymous" },
  { text: "Through discipline comes freedom.", author: "Aristotle" },
  { text: "Small disciplines repeated with consistency every day lead to great achievements.", author: "John C. Maxwell" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Whether you think you can, or you think you can't — you're right.", author: "Henry Ford" },
  { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { text: "Success isn't always about greatness. It's about consistency.", author: "Dwayne Johnson" },
  { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
  { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Self-discipline is the magic power that makes you virtually unstoppable.", author: "Dan Kennedy" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "The difference between who you are and who you want to be is what you do.", author: "Bill Phillips" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Discipline yourself, and others won't need to.", author: "John Wooden" },
  { text: "Be stronger than your excuses.", author: "Anonymous" },
  { text: "Strive for progress, not perfection.", author: "Anonymous" },
  { text: "What we do every day matters more than what we do once in a while.", author: "Gretchen Rubin" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Hold the vision. Trust the process.", author: "Anonymous" },
];

export function quoteForDay(day: number): Quote {
  const idx = ((day - 1) % QUOTES.length + QUOTES.length) % QUOTES.length;
  return QUOTES[idx];
}
