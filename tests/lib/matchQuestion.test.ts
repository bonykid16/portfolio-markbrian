import { matchQuestion } from "@/lib/matchQuestion";

const kb = [
  { question: "Where are you based?", keywords: ["where", "based", "location", "country"] },
  { question: "What does it cost?", keywords: ["cost", "price", "pric", "how much", "rate", "budget"] },
  { question: "How fast do you reply?", keywords: ["reply", "respond", "response"] },
  { question: "How long does a project take?", keywords: ["how long", "turnaround", "deadline", "deliver", "finish"] },
];

test("finds the entry whose keywords appear in what was typed", () => {
  expect(matchQuestion("how much do you charge? what's your price", kb)?.question).toBe("What does it cost?");
});

test("ignores capital letters and punctuation", () => {
  expect(matchQuestion("WHERE ARE YOU BASED???", kb)?.question).toBe("Where are you based?");
});

test("matches the start of a word, so plurals and endings still work", () => {
  expect(matchQuestion("what are your prices", kb)?.question).toBe("What does it cost?");
  expect(matchQuestion("pricing?", kb)?.question).toBe("What does it cost?");
});

test("matches a phrase made of several words", () => {
  expect(matchQuestion("How long will it take", kb)?.question).toBe("How long does a project take?");
});

test("the entry with the most matching keywords wins", () => {
  expect(matchQuestion("what is your price and your rate", kb)?.question).toBe("What does it cost?");
  expect(matchQuestion("how long until you deliver and finish", kb)?.question).toBe("How long does a project take?");
});

test("a keyword inside another word does not count", () => {
  expect(matchQuestion("somewhere nice", kb)).toBeNull();
  expect(matchQuestion("my cost-free plan", kb)?.question).toBe("What does it cost?");
});

test("returns null when nothing matches or the text is empty", () => {
  expect(matchQuestion("do you like pizza", kb)).toBeNull();
  expect(matchQuestion("   ", kb)).toBeNull();
  expect(matchQuestion("", kb)).toBeNull();
});
