import type { Question, TimCode } from "./types";

const opt = (
  id: string,
  label: string,
  elements: Record<string, number> = {},
  dichotomies: Record<string, number> = {},
): Question["options"][number] => ({
  id,
  label,
  evidence: {
    elements: elements as Question["options"][number]["evidence"]["elements"],
    dichotomies: dichotomies as Question["options"][number]["evidence"]["dichotomies"],
  },
});

const disc = (pairs: [TimCode, TimCode][]): Pick<Question, "discriminates"> => ({
  discriminates: pairs,
});

export const QUESTIONS: Question[] = [
  {
    id: "c01",
    kind: "situational",
    prompt: "A project plan you were following is suddenly no longer practical. What do you do first?",
    options: [
      opt("c01a", "Look for a completely different angle — maybe the goal itself can be reframed.", { Ne: 0.85 }, { N: 0.4, p: 0.2 }),
      opt("c01b", "Check what resources, time, and steps still produce a usable result.", { Te: 0.85 }, { T: 0.35, j: 0.2 }),
      opt("c01c", "Hold the line on what was already set in motion and push through the obstacle in front of you.", { Se: 0.8 }, { S: 0.3, E: 0.15 }),
      opt("c01d", "Replay how similar breakdowns unfolded before and wait for the timing to make sense.", { Ni: 0.85 }, { N: 0.35, I: 0.15 }),
    ],
  },
  {
    id: "c02",
    kind: "situational",
    prompt: "Someone close to you is clearly distressed. How do you approach them?",
    options: [
      opt("c02a", "Match and move the emotional weather in the room so they are not stranded in it.", { Fe: 0.9 }, { F: 0.4, E: 0.2 }),
      opt("c02b", "Sit with what this means for your actual bond — whether they feel safe with you.", { Fi: 0.9 }, { F: 0.4, I: 0.2 }),
      opt("c02c", "Offer a concrete fix: water, a quieter space, a next step that reduces strain.", { Si: 0.7, Te: 0.3 }, { S: 0.25 }),
      opt("c02d", "Help them name the structure of the problem so the feeling has somewhere to go.", { Ti: 0.7 }, { T: 0.3 }),
    ],
  },
  {
    id: "c03",
    kind: "situational",
    prompt: "You walk into an unfamiliar social gathering. What do you notice first?",
    options: [
      opt("c03a", "Who has presence — who occupies space, who defers, where the energy is clustered.", { Se: 0.85 }, { S: 0.3, E: 0.25 }),
      opt("c03b", "The physical comfort of the place: noise, crowding, whether you can settle.", { Si: 0.85 }, { S: 0.35, I: 0.2 }),
      opt("c03c", "The emotional tone: is this warm, brittle, performative, actually glad?", { Fe: 0.8 }, { F: 0.3, E: 0.2 }),
      opt("c03d", "Unusual pairings and possible conversations that aren't happening yet.", { Ne: 0.8 }, { N: 0.3, p: 0.15 }),
    ],
  },
  {
    id: "c04",
    kind: "situational",
    prompt: "You must make an important decision with incomplete information.",
    options: [
      opt("c04a", "Act on the leverage you can see now; waiting will not make the field clearer.", { Se: 0.8 }, { S: 0.25, p: 0.2 }),
      opt("c04b", "Sketch several hypotheses and keep the one that stays internally consistent.", { Ti: 0.75, Ne: 0.4 }, { T: 0.3, N: 0.2 }),
      opt("c04c", "Ask which option is actually implementable with the facts you have.", { Te: 0.85 }, { T: 0.35, j: 0.2 }),
      opt("c04d", "Sense which trajectory is already implied, even if you cannot prove it yet.", { Ni: 0.85 }, { N: 0.35, I: 0.15 }),
    ],
  },
  {
    id: "c05",
    kind: "situational",
    prompt: "Someone challenges an idea you strongly believe in.",
    options: [
      opt("c05a", "Test whether their critique breaks the internal logic. If it does, the idea should move.", { Ti: 0.9 }, { T: 0.4, I: 0.1 }),
      opt("c05b", "Notice whether they are attacking you or the work, and what that does to the relationship.", { Fi: 0.85 }, { F: 0.35, I: 0.2 }),
      opt("c05c", "Treat it as a public moment: how the exchange looks and feels to everyone watching.", { Fe: 0.8 }, { F: 0.3, E: 0.25 }),
      opt("c05d", "Ask what new possibility their challenge opens that you had not listed.", { Ne: 0.8 }, { N: 0.3, p: 0.15 }),
    ],
  },
  {
    id: "c06",
    kind: "preference",
    prompt: "When you explain something you understand well, you tend to...",
    options: [
      opt("c06a", "Start from the principle and show why the pieces must fit that way.", { Ti: 0.85 }, { T: 0.35, j: 0.15 }),
      opt("c06b", "Start from what works in practice — steps, tools, outcomes.", { Te: 0.85 }, { T: 0.35, E: 0.15 }),
      opt("c06c", "Start from how it feels for the people involved.", { Fe: 0.6, Fi: 0.4 }, { F: 0.4 }),
      opt("c06d", "Start from an image of where this is all heading.", { Ni: 0.75 }, { N: 0.3 }),
    ],
  },
  {
    id: "c07",
    kind: "situational",
    prompt: "A weekend is suddenly free. What pulls you?",
    options: [
      opt("c07a", "Restore the body and the rooms you live in until they feel right again.", { Si: 0.9 }, { S: 0.35, I: 0.15 }),
      opt("c07b", "Go toward contact, events, or a situation you can affect in person.", { Se: 0.7, Fe: 0.3 }, { E: 0.3, S: 0.2 }),
      opt("c07c", "Follow a thread of ideas, people, or projects that suddenly look promising.", { Ne: 0.8 }, { N: 0.3, p: 0.2 }),
      opt("c07d", "Use the block of time to advance a process that should have been further along.", { Te: 0.75 }, { T: 0.25, j: 0.2 }),
    ],
  },
  {
    id: "c08",
    kind: "preference",
    prompt: "You trust a conclusion more when it is...",
    options: [
      opt("c08a", "Coherent — the terms are defined and nothing contradicts.", { Ti: 0.9 }, { T: 0.4, j: 0.15 }),
      opt("c08b", "Effective — it survives contact with the world.", { Te: 0.9 }, { T: 0.4, E: 0.1 }),
      opt("c08c", "Humane — it sits right with the people it touches.", { Fi: 0.7, Fe: 0.3 }, { F: 0.4 }),
      opt("c08d", "Ripe — it matches the moment rather than an abstract rule.", { Ni: 0.6, Si: 0.3 }, { p: 0.2 }),
    ],
  },
  {
    id: "c09",
    kind: "situational",
    prompt: "A group discussion is going in circles. You are most likely to...",
    options: [
      opt("c09a", "Name the mood that is actually running the conversation.", { Fe: 0.85 }, { F: 0.3, E: 0.25 }),
      opt("c09b", "Impose a decision criterion: what would count as done?", { Te: 0.85 }, { T: 0.3, j: 0.25 }),
      opt("c09c", "Point out that two people are using the same word for different structures.", { Ti: 0.8 }, { T: 0.3, I: 0.15 }),
      opt("c09d", "Suggest an analogy or reframe that makes a new path visible.", { Ne: 0.85 }, { N: 0.3, p: 0.2 }),
    ],
  },
  {
    id: "c10",
    kind: "situational",
    prompt: "You are asked to take charge of a physical, time-sensitive situation (a move, a crowd, a crisis on site).",
    options: [
      opt("c10a", "Step in. The field needs someone who will occupy it.", { Se: 0.95 }, { S: 0.35, E: 0.3, p: 0.15 }),
      opt("c10b", "Organize roles, supplies, and a sequence so it does not keep breaking.", { Te: 0.8, Si: 0.3 }, { T: 0.25, j: 0.2 }),
      opt("c10c", "Keep people calm and connected while someone more forceful handles the object.", { Fe: 0.7, Si: 0.3 }, { F: 0.25 }),
      opt("c10d", "You can do it, but you feel oddly spent using will as the main tool.", { Ni: 0.4, Fi: 0.3 }, { I: 0.25 }),
    ],
  },
  {
    id: "c11",
    kind: "preference",
    prompt: "Friendship, for you, is mainly...",
    options: [
      opt("c11a", "A personal distance that is chosen and kept — not a public performance of closeness.", { Fi: 0.9 }, { F: 0.35, I: 0.2, j: 0.1 }),
      opt("c11b", "A shared atmosphere you generate together when you meet.", { Fe: 0.9 }, { F: 0.35, E: 0.2 }),
      opt("c11c", "Doing useful things in parallel without needing to narrate the bond.", { Te: 0.5, Si: 0.4 }, { T: 0.2 }),
      opt("c11d", "An unfolding story of who you both are becoming.", { Ni: 0.5, Ne: 0.4 }, { N: 0.3 }),
    ],
  },
  {
    id: "c12",
    kind: "situational",
    prompt: "You have been indoors working for too long. The discomfort you notice first is...",
    options: [
      opt("c12a", "The body and the room: stiffness, stale air, ugly light, skipped meals.", { Si: 0.9 }, { S: 0.4 }),
      opt("c12b", "A loss of contact with events — the world moved and you were not in it.", { Se: 0.75 }, { S: 0.25, E: 0.2 }),
      opt("c12c", "Ideas looping without a new opening.", { Ne: 0.7 }, { N: 0.25 }),
      opt("c12d", "A feeling that the timeline of the work has gone sour.", { Ni: 0.75 }, { N: 0.25 }),
    ],
  },
  {
    id: "c13",
    kind: "situational",
    prompt: "You are teaching or onboarding someone. You emphasize...",
    options: [
      opt("c13a", "The map of concepts so they can derive the rest.", { Ti: 0.8 }, { T: 0.3, j: 0.15 }),
      opt("c13b", "The workflow that actually ships — what to click, what to ignore.", { Te: 0.8 }, { T: 0.3, E: 0.1 }),
      opt("c13c", "How to read people in this environment so they do not step on bonds.", { Fi: 0.75 }, { F: 0.3 }),
      opt("c13d", "How to keep the group in good spirits while they learn.", { Fe: 0.75 }, { F: 0.3, E: 0.15 }),
    ],
  },
  {
    id: "c14",
    kind: "preference",
    prompt: "A 'good life' in the near term looks like...",
    options: [
      opt("c14a", "A sustainable rhythm: health, craft, a place that behaves.", { Si: 0.85, Te: 0.25 }, { S: 0.35 }),
      opt("c14b", "A field you can influence — projects, people, territory.", { Se: 0.8, Te: 0.2 }, { S: 0.25, E: 0.25 }),
      opt("c14c", "Room to explore people and ideas that are not yet finished.", { Ne: 0.8, Fi: 0.3 }, { N: 0.3, p: 0.2 }),
      opt("c14d", "A sense that your story is pointed somewhere that matters.", { Ni: 0.8, Fe: 0.2 }, { N: 0.3 }),
    ],
  },
  {
    id: "c15",
    kind: "situational",
    prompt: "Two friends ask you to take sides in a personal conflict.",
    options: [
      opt("c15a", "You already know, privately, where your loyalty sits, even if you speak carefully.", { Fi: 0.9 }, { F: 0.4, I: 0.2 }),
      opt("c15b", "You try to restore a livable mood between them in the shared space.", { Fe: 0.85, Si: 0.2 }, { F: 0.35, E: 0.2 }),
      opt("c15c", "You separate facts and process from the personal heat.", { Te: 0.6, Ti: 0.4 }, { T: 0.4 }),
      opt("c15d", "You look for a reading of the situation that neither of them has considered.", { Ne: 0.75 }, { N: 0.3 }),
    ],
  },
  {
    id: "c16",
    kind: "preference",
    prompt: "When you are 'in your element', time feels like...",
    options: [
      opt("c16a", "A medium you can see along — implications stacking forward or back.", { Ni: 0.9 }, { N: 0.4, I: 0.15, p: 0.15 }),
      opt("c16b", "A series of openings. The next interesting door matters more than the hour.", { Ne: 0.9 }, { N: 0.4, p: 0.25, E: 0.1 }),
      opt("c16c", "A schedule of work and recovery that should stay intact.", { Te: 0.5, Si: 0.5 }, { j: 0.3, S: 0.2 }),
      opt("c16d", "Whatever the situation in front of you demands right now.", { Se: 0.8 }, { S: 0.3, p: 0.2 }),
    ],
  },
  {
    id: "c17",
    kind: "situational",
    prompt: "You inherit a messy shared living space for a month.",
    options: [
      opt("c17a", "Restore sensory order: smell, light, food, sleep, surfaces.", { Si: 0.9 }, { S: 0.4, I: 0.1 }),
      opt("c17b", "Set rules and a division of labor so the mess cannot return.", { Te: 0.7, Ti: 0.3 }, { T: 0.3, j: 0.25 }),
      opt("c17c", "Make it a place people want to be — invitations, atmosphere, company.", { Fe: 0.8 }, { F: 0.3, E: 0.25 }),
      opt("c17d", "You can live through it; the interesting part is who else is in the story.", { Ni: 0.45, Fi: 0.4 }, { N: 0.2, F: 0.2 }),
    ],
  },
  {
    id: "c18",
    kind: "preference",
    prompt: "Criticism lands hardest when it says you...",
    options: [
      opt("c18a", "Misread a person who trusted you, or treated a bond cheaply.", { Fi: 0.5 }, { F: 0.2 }),
      opt("c18b", "Were incompetent with facts, tools, or delivery.", { Te: 0.4 }, { T: 0.15 }),
      opt("c18c", "Were weak, passive, or failed to hold space when it counted.", { Se: 0.35 }, { S: 0.1 }),
      opt("c18d", "Made the group feel worse — killed the mood, embarrassed people.", { Fe: 0.45 }, { F: 0.2 }),
    ],
  },
  {
    id: "c19",
    kind: "situational",
    prompt: "You are asked to improvise a talk with no slides and no brief.",
    options: [
      opt("c19a", "Find a thread of meaning and speak as if the room is in a scene.", { Ni: 0.6, Fe: 0.5 }, { N: 0.25, E: 0.2, F: 0.2 }),
      opt("c19b", "Spin examples and adjacent ideas until a useful shape appears.", { Ne: 0.85 }, { N: 0.3, p: 0.25, E: 0.15 }),
      opt("c19c", "List what you know that is checkable and useful to them today.", { Te: 0.8 }, { T: 0.3, j: 0.15 }),
      opt("c19d", "Decline or keep it short; unstructured display is not how you prefer to think.", { Ti: 0.5, Si: 0.3 }, { I: 0.3, j: 0.15 }),
    ],
  },
  {
    id: "c20",
    kind: "preference",
    prompt: "You would rather be known as someone who...",
    options: [
      opt("c20a", "Sees what others miss in people and possibilities.", { Ne: 0.7, Fi: 0.4 }, { N: 0.3, F: 0.2 }),
      opt("c20b", "Keeps a standard and a spine when things get real.", { Se: 0.6, Ti: 0.4 }, { S: 0.2, T: 0.2 }),
      opt("c20c", "Makes systems and days actually run.", { Te: 0.7, Si: 0.4 }, { T: 0.25, S: 0.2, j: 0.15 }),
      opt("c20d", "Can name the feeling in the room and where the story is going.", { Fe: 0.6, Ni: 0.5 }, { F: 0.25, N: 0.2 }),
    ],
  },
  {
    id: "d01",
    kind: "discriminator",
    prompt: "A friend is stuck in a bad pattern. Your instinct is to...",
    ...disc([["ILE", "IEE"], ["LII", "EII"]]),
    options: [
      opt("d01a", "Offer a new conceptual frame — maybe the problem is typed wrong.", { Ne: 0.5, Ti: 0.6 }),
      opt("d01b", "Speak to who they are and who they could be, personally, not as a system.", { Ne: 0.5, Fi: 0.7 }),
    ],
  },
  {
    id: "d02",
    kind: "discriminator",
    prompt: "When you read for pleasure, you most enjoy...",
    ...disc([["ILI", "LII"], ["IEI", "EII"]]),
    options: [
      opt("d02a", "Watching how a process or fate plays out, including the grim parts.", { Ni: 0.8 }, { p: 0.3 }),
      opt("d02b", "A clean argument or a constructed world that keeps its rules.", { Ti: 0.8 }, { j: 0.3 }),
    ],
  },
  {
    id: "d03",
    kind: "discriminator",
    prompt: "In a disagreement about 'how we do things here', you defend...",
    ...disc([["LSI", "LII"], ["SLE", "ILE"]]),
    options: [
      opt("d03a", "The rule as something that must hold in this territory, now.", { Ti: 0.4, Se: 0.7 }),
      opt("d03b", "The model as something that must stay consistent, even if it is inconvenient here.", { Ti: 0.7, Ne: 0.4 }),
    ],
  },
  {
    id: "d04",
    kind: "discriminator",
    prompt: "You are more offended by...",
    ...disc([["ESI", "EII"], ["SEE", "IEE"]]),
    options: [
      opt("d04a", "Someone treating your people as if they had no force or status.", { Fi: 0.4, Se: 0.6 }),
      opt("d04b", "Someone closing off a person's potential with a cheap judgment.", { Fi: 0.4, Ne: 0.6 }),
    ],
  },
  {
    id: "d05",
    kind: "discriminator",
    prompt: "At work you would rather...",
    ...disc([["LIE", "LSE"], ["ILI", "SLI"]]),
    options: [
      opt("d05a", "Chase a future payoff even if the current setup is uncomfortable.", { Te: 0.5, Ni: 0.7 }),
      opt("d05b", "Make the current operation sound, staffed, and physically sane.", { Te: 0.5, Si: 0.7 }),
    ],
  },
  {
    id: "d06",
    kind: "discriminator",
    prompt: "When the group mood drops, you...",
    ...disc([["EIE", "ESE"], ["IEI", "SEI"]]),
    options: [
      opt("d06a", "Reach for meaning — this feeling is about something larger in time.", { Fe: 0.5, Ni: 0.7 }),
      opt("d06b", "Reach for caretaking — food, tone, a change of scene, less strain.", { Fe: 0.5, Si: 0.7 }),
    ],
  },
  {
    id: "d07",
    kind: "discriminator",
    prompt: "Your first tool in a chaotic room is...",
    ...disc([["SLE", "SEE"], ["LSI", "ESI"]]),
    options: [
      opt("d07a", "A structure: who is doing what, according to what rule.", { Se: 0.4, Ti: 0.7 }),
      opt("d07b", "A personal claim: who is with me, who is not, what I will not allow.", { Se: 0.4, Fi: 0.7 }),
    ],
  },
  {
    id: "d08",
    kind: "discriminator",
    prompt: "You recharge more by...",
    ...disc([["ILE", "LII"], ["SLE", "LSI"], ["SEE", "ESI"], ["IEE", "EII"], ["ESE", "SEI"], ["EIE", "IEI"], ["LIE", "ILI"], ["LSE", "SLI"]]),
    options: [
      opt("d08a", "Contact — more input, more people, more of the field.", {}, { E: 0.85 }),
      opt("d08b", "Withdrawal — fewer signals until your own process returns.", {}, { I: 0.85 }),
    ],
  },
  {
    id: "d09",
    kind: "discriminator",
    prompt: "You would rather be slightly...",
    ...disc([["ILE", "SEI"], ["SLE", "IEI"], ["SEE", "ILI"], ["IEE", "SLI"], ["ESE", "LII"], ["EIE", "LSI"], ["LIE", "ESI"], ["LSE", "EII"]]),
    options: [
      opt("d09a", "Too expansive, too soon, with too many threads.", {}, { E: 0.4, p: 0.5 }),
      opt("d09b", "Too contained, too careful about inner state.", {}, { I: 0.4, p: 0.3 }),
    ],
  },
  {
    id: "d10",
    kind: "discriminator",
    prompt: "Plans are...",
    ...disc([["LII", "ILE"], ["LSI", "SLE"], ["ESI", "SEE"], ["EII", "IEE"], ["ESE", "SEI"], ["EIE", "IEI"], ["LIE", "ILI"], ["LSE", "SLI"]]),
    options: [
      opt("d10a", "A commitment. Changing them requires a reason that survives scrutiny.", {}, { j: 0.8 }),
      opt("d10b", "A sketch. Reality will edit them and that is expected.", {}, { p: 0.8 }),
    ],
  },
  {
    id: "d11",
    kind: "discriminator",
    prompt: "You evaluate a new acquaintance first as...",
    ...disc([["IEE", "ILE"], ["EII", "LII"]]),
    options: [
      opt("d11a", "A constellation of motives, wounds, and possible selves.", { Fi: 0.7, Ne: 0.4 }),
      opt("d11b", "A mind with a way of structuring problems.", { Ti: 0.7, Ne: 0.4 }),
    ],
  },
  {
    id: "d12",
    kind: "discriminator",
    prompt: "Waste bothers you most as...",
    ...disc([["ILI", "IEI"], ["LIE", "EIE"]]),
    options: [
      opt("d12a", "Inefficiency — motion that cannot pay.", { Te: 0.8, Ni: 0.3 }),
      opt("d12a2", "A dead feeling — the emotional plot went wrong.", { Fe: 0.8, Ni: 0.3 }),
    ],
  },
  {
    id: "d13",
    kind: "discriminator",
    prompt: "You are more fluent at...",
    ...disc([["SEI", "SLI"], ["ESE", "LSE"]]),
    options: [
      opt("d13a", "Tuning mood and hospitality so people soften.", { Si: 0.4, Fe: 0.7 }),
      opt("d13b", "Tuning method and materials so work feels clean.", { Si: 0.4, Te: 0.7 }),
    ],
  },
  {
    id: "d14",
    kind: "discriminator",
    prompt: "If you must wait, you prefer to wait for...",
    ...disc([["IEI", "ILI"], ["EIE", "LIE"]]),
    options: [
      opt("d14a", "The emotional or historical moment to turn.", { Ni: 0.5, Fe: 0.6 }),
      opt("d14b", "The numbers and the trendline to justify a move.", { Ni: 0.5, Te: 0.6 }),
    ],
  },
  {
    id: "d15",
    kind: "discriminator",
    prompt: "Your 'no' is usually...",
    ...disc([["ESI", "LSI"], ["SEE", "SLE"]]),
    options: [
      opt("d15a", "Personal: this crosses a relational line.", { Fi: 0.8, Se: 0.3 }),
      opt("d15b", "Structural: this violates how the thing is supposed to work.", { Ti: 0.8, Se: 0.3 }),
    ],
  },
  {
    id: "d16",
    kind: "discriminator",
    prompt: "You get more respect from yourself when you...",
    ...disc([["LSE", "ESE"], ["SLI", "SEI"]]),
    options: [
      opt("d16a", "Deliver the thing on time in working order.", { Te: 0.75, Si: 0.3 }),
      opt("d16b", "Leave people better than you found them, in the room.", { Fe: 0.75, Si: 0.3 }),
    ],
  },
  {
    id: "d17",
    kind: "discriminator",
    prompt: "A blank afternoon with a stranger nearby. You are more likely to...",
    ...disc([["IEE", "SEE"], ["ILE", "SLE"]]),
    options: [
      opt("d17a", "Wonder about their inner life and possible connection.", { Ne: 0.6, Fi: 0.5 }),
      opt("d17b", "Register whether they are an ally, obstacle, or irrelevant in the space.", { Se: 0.7, Fi: 0.2 }),
    ],
  },
  {
    id: "d18",
    kind: "discriminator",
    prompt: "You would rather optimize...",
    ...disc([["LII", "LSI"], ["ILE", "SLE"]]),
    options: [
      opt("d18a", "The elegance of the idea, even if it is hard to impose.", { Ti: 0.6, Ne: 0.5 }),
      opt("d18b", "The idea's ability to hold under pressure in the real field.", { Ti: 0.6, Se: 0.5 }),
    ],
  },
  {
    id: "d19",
    kind: "discriminator",
    prompt: "Comfort without a future bothers you...",
    ...disc([["LIE", "LSE"], ["ILI", "SLI"], ["EIE", "ESE"], ["IEI", "SEI"]]),
    options: [
      opt("d19a", "A lot. Staying put can feel like decay.", { Ni: 0.8 }, { N: 0.3 }),
      opt("d19b", "Less. A good present is not a moral failure.", { Si: 0.8 }, { S: 0.3 }),
    ],
  },
  {
    id: "d20",
    kind: "discriminator",
    prompt: "When you help, you prefer the help to be...",
    ...disc([["EII", "IEI"], ["IEE", "EIE"]]),
    options: [
      opt("d20a", "Quiet, personal, and consistent with your inner judgment.", { Fi: 0.7, Ne: 0.3 }, { j: 0.3, I: 0.2 }),
      opt("d20b", "Felt in the shared atmosphere — a lift everyone can sense.", { Fe: 0.7, Ni: 0.3 }, { p: 0.2, E: 0.15 }),
    ],
  },
  {
    id: "d21",
    kind: "discriminator",
    prompt: "You track power mainly as...",
    ...disc([["SEE", "SLE"], ["ESI", "LSI"]]),
    options: [
      opt("d21a", "Who is loyal to whom.", { Se: 0.4, Fi: 0.7 }),
      opt("d21b", "Who can impose a system and make it stick.", { Se: 0.4, Ti: 0.7 }),
    ],
  },
  {
    id: "d22",
    kind: "discriminator",
    prompt: "An elegant theory that does not yet work in practice is...",
    ...disc([["ILE", "LIE"], ["LII", "ILI"]]),
    options: [
      opt("d22a", "Still precious. Practice can catch up.", { Ti: 0.5, Ne: 0.5 }),
      opt("d22b", "Mostly a delay. If it cannot pay, it is not finished.", { Te: 0.7, Ni: 0.3 }),
    ],
  },
  {
    id: "d23",
    kind: "discriminator",
    prompt: "You would rather spend a year...",
    ...disc([["SEI", "IEI"], ["ESE", "EIE"]]),
    options: [
      opt("d23a", "Perfecting a small, sensory life that feels right day to day.", { Si: 0.8, Fe: 0.3 }),
      opt("d23b", "Following a charged inner plot, even if the days are uneven.", { Ni: 0.8, Fe: 0.3 }),
    ],
  },
  {
    id: "d24",
    kind: "discriminator",
    prompt: "When someone is inefficient around you, you feel...",
    ...disc([["LSE", "LSI"], ["SLI", "SLE"]]),
    options: [
      opt("d24a", "Responsible to fix the process so it stops leaking.", { Te: 0.8, Si: 0.3 }),
      opt("d24b", "Irritated that the structure or discipline is not being honored.", { Ti: 0.6, Se: 0.4 }),
    ],
  },
  {
    id: "d25",
    kind: "discriminator",
    prompt: "Your humor more often...",
    ...disc([["ILE", "ILI"], ["IEE", "IEI"]]),
    options: [
      opt("d25a", "Opens a weird adjacent possibility.", { Ne: 0.75 }, { p: 0.2, E: 0.15 }),
      opt("d25b", "Compresses a long outcome into a dry remark.", { Ni: 0.75 }, { p: 0.2, I: 0.15 }),
    ],
  },
  {
    id: "d26",
    kind: "discriminator",
    prompt: "You keep your ethics...",
    ...disc([["ESI", "EIE"], ["EII", "ESE"]]),
    options: [
      opt("d26a", "As private distances and loyalties, even if the room disagrees.", { Fi: 0.85 }, { F: 0.3, I: 0.2, j: 0.15 }),
      opt("d26b", "As something that should be visible in how the group feels.", { Fe: 0.85 }, { F: 0.3, E: 0.2, j: 0.15 }),
    ],
  },
  {
    id: "d27",
    kind: "discriminator",
    prompt: "A beautiful unused opportunity is...",
    ...disc([["ILE", "SLE"], ["IEE", "SEE"]]),
    options: [
      opt("d27a", "Almost painful to leave unexplored.", { Ne: 0.85 }, { N: 0.4, p: 0.2 }),
      opt("d27b", "Only real if someone will actually seize it.", { Se: 0.85 }, { S: 0.4, p: 0.2 }),
    ],
  },
  {
    id: "d28",
    kind: "discriminator",
    prompt: "You would rather be slightly too...",
    ...disc([["LII", "EII"], ["LSI", "ESI"]]),
    options: [
      opt("d28a", "Principled about consistency, even if someone feels unseen.", { Ti: 0.75 }, { T: 0.4, j: 0.2 }),
      opt("d28b", "Principled about people, even if the model gets messy.", { Fi: 0.75 }, { F: 0.4, j: 0.2 }),
    ],
  },
];

export const CORE_QUESTIONS = QUESTIONS.filter((q) => q.kind !== "discriminator");
export const DISCRIMINATOR_QUESTIONS = QUESTIONS.filter((q) => q.kind === "discriminator");

export function questionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

export const CORE_TARGET = 16;
export const MAX_QUESTIONS = 28;
export const MIN_ADAPTIVE = 4;
