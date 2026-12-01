console.log("Shift tracker starting...");

type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

interface Shift {
  date: string; // "2026-12-09"
  clockIn: string; // "06:54"
  clockOut: string; // "15:15"
}

interface PlannedDay {
  start: string; // "07:00"
  finish: string; // "15:15"
}

type DutyPattern = Record<Weekday, PlannedDay>;


function toMinutes(time: string): number {
  const parts = time.split(":");
  const [hours, minutes] = parts.map(Number);

  if (
    parts.length !== 2 ||
    parts.some(part => part.trim() === "") ||
    hours === undefined ||
    minutes === undefined ||
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 || hours > 23 ||
    minutes < 0 || minutes > 59
  ) {
    throw new Error(`Invalid time: ${time}`);
  }

  return hours * 60 + minutes;
}


function minutesWorked(shift: Shift): number {
  return toMinutes(shift.clockOut) - toMinutes(shift.clockIn);
}

const example: Shift = {
  date: "2026-12-09",
  clockIn: "06:52",
  clockOut: "15:20",
};
console.log(minutesWorked(example)); // should print 508

function overtimeMinutes(shift: Shift, planned: PlannedDay): number {
  const clockIn = toMinutes(shift.clockIn);
  const clockOut = toMinutes(shift.clockOut);
  const plannedStart = toMinutes(planned.start);
  const plannedFinish = toMinutes(planned.finish);

  const before = plannedStart - clockIn;
  const after = clockOut - plannedFinish;
  return Math.max(0, before) + Math.max(0, after);
}

const dutyPattern: DutyPattern = {
  Monday: { start: "07:00", finish: "15:15" },
  Tuesday: { start: "07:00", finish: "15:15" },
  Wednesday: { start: "07:00", finish: "15:40" },
  Thursday: { start: "07:00", finish: "15:15" },
  Friday: { start: "07:00", finish: "15:15" },
  Saturday: { start: "07:00", finish: "14:40" },
};

console.log(overtimeMinutes(example, dutyPattern.Monday));

const lateStart: Shift = {
  date: "2026-12-10",
  clockIn: "07:10",
  clockOut: "15:25",
};
const earlyFinish: Shift = {
  date: "2026-12-11",
  clockIn: "06:50",
  clockOut: "15:00",
};

console.log(overtimeMinutes(lateStart, dutyPattern.Monday));
console.log(overtimeMinutes(earlyFinish, dutyPattern.Monday));

console.log(toMinutes("07:30")); // 450
console.log(toMinutes("ab:cd")); // Throws an error
console.log(toMinutes("7"));     // Throws an error