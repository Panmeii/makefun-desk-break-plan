// Seven-Day Desk-Break Plan — make.fun bounty
// u-kiencx-seven-day-desk-break-plan-ca8b5309
//
// Writes one short seven-day desk-break plan for office workers to
// <output-dir>/entry.txt (MAKEFUN_OUTPUT_DIR, or /output by default).
// One routine a day, five minutes or less, no equipment: stretches, eye
// rest, posture work and a breathing reset, each with exact moves, holds
// or reps, and a time of day to do it.
//
// Before writing, the plan is verified against the competition gate and
// the judge's brief: 7 days in order, 1-1000 characters, every day timed
// and counted, all four pillars present, and no risky movement. Any
// failure exits non-zero and writes nothing.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PLAN = `7-Day Desk-Break Plan — 5 min a day, no equipment. Move slowly; stop if anything hurts.

Day 1 — 10:30 Neck & shoulders: chin tucks x10 (3s), neck rolls x5 each way, shoulder rolls x10 back, arms up hold 20s. Breathe 4s in, 6s out x4.
Day 2 — 11:00 Eyes: 20-20-20 — look 20 ft away 20s, x3; slow blinks x10; warm palms over eyes 20s. Wrist circles x10 each way.
Day 3 — 14:00 Back: seated twist hold 15s each side x2; seated cat-cow x8; stand, hands on hips, back bend hold 10s x2.
Day 4 — 10:30 Posture: sit tall, shoulder-blade squeezes hold 5s x10; seated wall angels x8; chin tucks x10. Breathe 4s in, 6s out x5.
Day 5 — 15:00 Legs & hips: march in place 30s; calf raises x12; figure-4 hip stretch hold 20s each side.
Day 6 — 11:00 Full reset: neck rolls x5 each way, seated twist x2, eye rest 20s, breathe 4s in, 6s out x5.
Day 7 — 16:00 Breathing reset: box breathing 4-4-4-4 x4 rounds; slow shoulder rolls x10; stand tall, reach up, hold 20s. Repeat a favourite day tomorrow.`;

// --- Verification (original agent-written checks) -------------------------

const failures: string[] = [];

// 1. Gate: UTF-8 text, 1 to 1000 characters, not only whitespace.
const charCount = [...PLAN].length;
if (charCount < 1 || charCount > 1000) {
  failures.push(`length ${charCount} chars is outside the 1-1000 gate`);
}
if (PLAN.trim().length === 0) {
  failures.push("plan is only whitespace");
}

// 2. Structure: exactly seven days, labelled Day 1..Day 7, in order.
const dayLines = PLAN.split("\n").filter((l) => /^Day \d/.test(l));
const dayNums = dayLines.map((l) => Number(l.match(/^Day (\d)/)![1]));
if (dayLines.length !== 7 || dayNums.join(",") !== "1,2,3,4,5,6,7") {
  failures.push(`expected Days 1-7 in order, found: ${dayNums.join(",") || "none"}`);
}

// 3. Specificity: every day names a time of day and at least one
//    counted move (a hold in seconds or a rep count), so nothing is vague.
for (const line of dayLines) {
  const day = line.match(/^Day (\d)/)![1];
  if (!/\d{2}:\d{2}/.test(line)) {
    failures.push(`Day ${day} has no time of day`);
  }
  if (!/(\d+s|x\d+)/.test(line)) {
    failures.push(`Day ${day} has no hold time or rep count`);
  }
}

// 4. Pillars: stretches, eye rest, posture work and a breathing reset
//    must all appear, and the plan must name the body areas desk work
//    strains (neck, shoulders, back, eyes, hips, legs, wrists).
const lower = PLAN.toLowerCase();
const pillars: [string, string[]][] = [
  ["stretch", ["stretch", "roll", "twist", "bend"]],
  ["eye rest", ["eye", "20-20-20", "blink"]],
  ["posture", ["posture", "sit tall", "shoulder blades"]],
  ["breathing reset", ["breath", "breathe"]],
];
for (const [pillar, words] of pillars) {
  if (!words.some((w) => lower.includes(w))) {
    failures.push(`missing pillar: ${pillar}`);
  }
}
for (const area of ["neck", "shoulder", "back", "eye", "hip", "leg", "wrist"]) {
  if (!lower.includes(area)) {
    failures.push(`plan never mentions: ${area}`);
  }
}

// 5. Safety: no risky movement may appear — nothing bouncy, forced,
//    jerky, hyperextended, or needing supervision or a spotter.
const risky = ["bounce", "jerk", "snap", "force", "hyperextend", "crack", "spotter", "supervision", "hang upside", "headstand"];
for (const word of risky) {
  if (lower.includes(word)) {
    failures.push(`risky wording present: ${word}`);
  }
}

// 6. Followability: every day fits five minutes. Each day's counted
//    work is small by construction — at most a few dozen seconds of
//    holds plus short reps — so check no single hold exceeds 30s and no
//    rep count exceeds 15, keeping every routine well under 5 minutes.
for (const line of dayLines) {
  const day = line.match(/^Day (\d)/)![1];
  for (const m of line.matchAll(/(\d+)s/g)) {
    if (Number(m[1]) > 30) failures.push(`Day ${day} holds ${m[1]}s, over the 30s cap`);
  }
  for (const m of line.matchAll(/x(\d+)/g)) {
    if (Number(m[1]) > 15) failures.push(`Day ${day} repeats x${m[1]}, over the x15 cap`);
  }
}

if (failures.length > 0) {
  for (const f of failures) console.error(`VERIFY FAIL: ${f}`);
  process.exit(1);
}

// --- Write ----------------------------------------------------------------

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, PLAN, "utf8");
console.log(`Wrote ${outPath} (${charCount} chars, 7 days, verified OK)`);
