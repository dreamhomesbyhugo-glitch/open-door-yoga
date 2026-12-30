// Classes and timetable. Add, remove or move a session here and the timetable,
// the 3D body's suggestions and the booking form all update.

export type ZoneId = "neck" | "shoulders" | "lower-back" | "hips" | "all";
export type ClassId = "desk-back-rescue" | "neck-shoulder-reset" | "first-steps" | "slow-stretch";
export type Day = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";

export type YogaClass = {
  id: ClassId;
  name: string;
  goodFor: string;
  description: string;
  before: { image: string; alt: string };
  after: { image: string; alt: string };
};

export type Session = { id: string; day: Day; time: string; minutes: number; classId: ClassId };

export const DAYS: Day[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const CLASSES: YogaClass[] = [
  {
    id: "desk-back-rescue",
    name: "Desk Back Rescue",
    goodFor: "Stiff lower backs",
    description: "Slow, supported moves that loosen the part of you the office chair has been holding hostage.",
    before: { image: "/images/back-before.jpg", alt: "a man in his forties, stooped and wincing, with a hand on his sore lower back, which glows red" },
    after: { image: "/images/back-after.jpg", alt: "the same man smiling and circling his hips, his lower back glowing green" },
  },
  {
    id: "neck-shoulder-reset",
    name: "Neck & Shoulder Reset",
    goodFor: "Screen necks, tight shoulders",
    description: "Mostly seated. Undoes the forward lean you get from a laptop, one easy stretch at a time.",
    before: { image: "/images/neck-before.jpg", alt: "a woman sitting on a cushion, holding her stiff neck, which glows red" },
    after: { image: "/images/neck-after.jpg", alt: "the same woman smiling and tilting her head easily, her neck glowing green" },
  },
  {
    id: "slow-stretch",
    name: "Slow Stretch",
    goodFor: "Tight hips, tired heads",
    description: "Long, quiet holds on cushions and blankets. The closest thing to a nap that still counts as exercise.",
    before: { image: "/images/slow-before.jpg", alt: "a woman kneeling on a mat, wincing with a hand on her tight hip, which glows red" },
    after: { image: "/images/slow-after.jpg", alt: "the same woman smiling in an open lunge, her hip glowing green" },
  },
  {
    id: "first-steps",
    name: "First Steps",
    goodFor: "Complete beginners",
    description: "The basics, explained in plain English. If you can stand up and lie down, you can do this class.",
    before: { image: "/images/first-before.jpg", alt: "a young man slumped and rubbing his shoulder, his shoulders and waist glowing red" },
    after: { image: "/images/first-after.jpg", alt: "the same man smiling and stretching both arms up, his shoulders and waist glowing green" },
  },
];

export const SESSIONS: Session[] = [
  { id: "mon-1215", day: "Monday", time: "12:15", minutes: 45, classId: "desk-back-rescue" },
  { id: "mon-1800", day: "Monday", time: "18:00", minutes: 60, classId: "first-steps" },
  { id: "tue-1215", day: "Tuesday", time: "12:15", minutes: 45, classId: "neck-shoulder-reset" },
  { id: "tue-1800", day: "Tuesday", time: "18:00", minutes: 60, classId: "slow-stretch" },
  { id: "wed-1215", day: "Wednesday", time: "12:15", minutes: 45, classId: "desk-back-rescue" },
  { id: "wed-1800", day: "Wednesday", time: "18:00", minutes: 60, classId: "first-steps" },
  { id: "thu-1215", day: "Thursday", time: "12:15", minutes: 45, classId: "neck-shoulder-reset" },
  { id: "thu-1800", day: "Thursday", time: "18:00", minutes: 60, classId: "desk-back-rescue" },
  { id: "fri-1215", day: "Friday", time: "12:15", minutes: 45, classId: "slow-stretch" },
  { id: "sat-1000", day: "Saturday", time: "10:00", minutes: 60, classId: "first-steps" },
];

// The parts of the 3D body a visitor can choose, and the class each one leads to.
export const ZONES: { id: ZoneId; label: string; classId: ClassId; match: string; ache: string; help: string }[] = [
  { id: "neck", label: "Neck", classId: "neck-shoulder-reset", match: "a stiff neck", ache: "Hours of looking down at a screen.", help: "Slow, seated neck stretches give it room again." },
  { id: "shoulders", label: "Shoulders", classId: "neck-shoulder-reset", match: "tight shoulders", ache: "Up by your ears before lunch.", help: "Reaching up and opening out brings them back down." },
  { id: "lower-back", label: "Lower back", classId: "desk-back-rescue", match: "a sore lower back", ache: "The classic desk ache.", help: "Gentle, supported bends loosen it, with nothing forced." },
  { id: "hips", label: "Hips", classId: "slow-stretch", match: "tight hips", ache: "Folded into a chair all day.", help: "Long, easy lunges undo the sitting." },
  { id: "all", label: "Everywhere", classId: "first-steps", match: "aches everywhere", ache: "A bit of everything, honestly.", help: "Start with the basics and stretch from head to toe." },
];

export const classById = (id: string) => CLASSES.find((c) => c.id === id);
export const sessionById = (id: string) => SESSIONS.find((s) => s.id === id);
export const sessionsFor = (id: string) => SESSIONS.filter((s) => s.classId === id);
