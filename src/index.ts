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
  authorisedMinutes?: number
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
  Monday: { start: "07:24", finish: "15:15" },
  Tuesday: { start: "07:24", finish: "15:15" },
  Wednesday: { start: "07:24", finish: "15:40" },
  Thursday: { start: "07:24", finish: "15:15" },
  Friday: { start: "07:24", finish: "15:15" },
  Saturday: { start: "07:24", finish: "14:40" },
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

// console.log(toMinutes("07:30")); // 450
// console.log(toMinutes("ab:cd")); // Throws an error
// console.log(toMinutes("7"));     // Throws an error

function netMinutesVsPlan(shift: Shift, planned: PlannedDay): number {
  const actual = minutesWorked(shift);
  const plannedMinutes = toMinutes(planned.finish) - toMinutes(planned.start);
  return actual - plannedMinutes;
}

function authorisedVsNet(shift: Shift, planned: PlannedDay): number | null { 
    const authorised = shift.authorisedMinutes;
    if (authorised === undefined) {
        return null;
    }
    const calculatedOvertime = netMinutesVsPlan(shift, planned);
    console.log(`Authorised: ${authorised}, Calculated: ${calculatedOvertime}`);
    return authorised - calculatedOvertime;
}

const mon23Nov : Shift = { 
    date: "2026-11-23",
    clockIn: "06:54",
    clockOut: "15:14",
    authorisedMinutes: 55
}

console.log(netMinutesVsPlan(example, dutyPattern.Monday)); 
console.log(netMinutesVsPlan(mon23Nov, dutyPattern.Monday)); 

console.log(authorisedVsNet(mon23Nov, dutyPattern.Monday));  
console.log(authorisedVsNet(lateStart, dutyPattern.Monday)); // null

// Real shifts with clock times and the authorised minutes from the
// Employee Variable Hours portal (HH:MM converted to minutes).
const realShifts: Shift[] = [
  // Week 16–22 Nov
  { date: "2026-11-20", clockIn: "06:55", clockOut: "15:15", authorisedMinutes: 30 }, // Fri
  { date: "2026-11-21", clockIn: "06:56", clockOut: "14:41", authorisedMinutes: 30 }, // Sat

  // Week 23–29 Nov
  { date: "2026-11-23", clockIn: "06:54", clockOut: "15:14", authorisedMinutes: 55 }, // Mon
  { date: "2026-11-24", clockIn: "06:53", clockOut: "15:10", authorisedMinutes: 25 }, // Tue
  { date: "2026-11-25", clockIn: "06:49", clockOut: "15:30", authorisedMinutes: 20 }, // Wed
  { date: "2026-11-26", clockIn: "06:52", clockOut: "14:55", authorisedMinutes: 13 }, // Thu

  // Week 30 Nov – 6 Dec
  { date: "2026-12-02", clockIn: "06:52", clockOut: "15:44", authorisedMinutes: 32 }, // Wed
  { date: "2026-12-03", clockIn: "06:51", clockOut: "15:05", authorisedMinutes: 24 }, // Thu
  { date: "2026-12-04", clockIn: "06:55", clockOut: "15:55", authorisedMinutes: 69 }, // Fri
  { date: "2026-12-05", clockIn: "06:57", clockOut: "14:48", authorisedMinutes: 50 }, // Sat

  // Week 7–13 Dec
  { date: "2026-12-07", clockIn: "07:01", clockOut: "15:24", authorisedMinutes: 33 }, // Mon
  { date: "2026-12-08", clockIn: "06:55", clockOut: "15:06", authorisedMinutes: 30 }, // Tue
];

realShifts.forEach(shift => {
  const dayOfWeek = new Date(shift.date).toLocaleDateString("en-GB", { weekday: "long" }) as Weekday;
  const planned = dutyPattern[dayOfWeek];
  const netMinutes = netMinutesVsPlan(shift, planned);
  const authorisedVsNetMinutes = authorisedVsNet(shift, planned);
  console.log(`Shift on ${shift.date}: Net Minutes: ${netMinutes}, Authorised vs Net: ${authorisedVsNetMinutes}`);});