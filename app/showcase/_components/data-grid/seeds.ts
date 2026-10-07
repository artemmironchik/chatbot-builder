import type { FileCellData } from "~/components/data/grid/types";

import { generateId } from "~/utils/id";

export interface Person {
  age?: number;
  attachments?: FileCellData[];
  department?: string;
  email?: string;
  id: string;
  isActive?: boolean;
  name?: string;
  notes?: string;
  salary?: number;
  skills?: string[];
  startDate?: string;
  status?: string;
  website?: string;
}

export const departments = [
  "Engineering",
  "Marketing",
  "Sales",
  "HR",
  "Finance",
] as const;

export const statuses = ["Active", "On Leave", "Remote", "In Office"] as const;

export const skills = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "SQL",
  "AWS",
  "Docker",
  "Git",
  "Agile",
] as const;

const FIRST_NAMES = [
  "Avery",
  "Beatrice",
  "Caleb",
  "Daria",
  "Elias",
  "Farah",
  "Gideon",
  "Harper",
  "Imani",
  "Jonas",
  "Kira",
  "Lior",
  "Mateo",
  "Nadia",
  "Oren",
  "Priya",
  "Quinn",
  "Rhea",
  "Soren",
  "Talia",
];

const LAST_NAMES = [
  "Ackerman",
  "Beltran",
  "Cho",
  "Diaz",
  "Eberhardt",
  "Fischer",
  "Goswami",
  "Huang",
  "Iqbal",
  "Jansen",
  "Kovacs",
  "Lindholm",
  "Moreno",
  "Nakamura",
  "Okafor",
  "Petrov",
  "Quan",
  "Ramirez",
  "Sato",
  "Thakur",
];

const NOTES = [
  "Excellent team player with strong communication skills.",
  "Working on the Q4 initiative; needs more analytics training.",
  "Relocated last month — adjusting well to the new team.",
  "Submitted request for professional development courses.",
  "Outstanding performance — recommended for leadership track.",
  "Recently certified in project management.",
  "Improving time management with mentor support.",
  "Transferred from marketing; bringing cross-functional value.",
  "On track for promotion in client relationship management.",
  "Active mentor in the company-wide mentorship program.",
  "Returned from leave; reintegrated into project workflows.",
  "Trilingual; assists with international client communication.",
  "Leads the diversity and inclusion initiative.",
  "Flexible work arrangement; maintaining strong productivity.",
  "Team's go-to expert for data visualization dashboards.",
];

const SAMPLE_FILES = [
  { name: "Resume.pdf", sizeKb: 240, type: "application/pdf" },
  { name: "Contract.pdf", sizeKb: 180, type: "application/pdf" },
  { name: "ID_Document.pdf", sizeKb: 320, type: "application/pdf" },
  { name: "Profile_Photo.jpg", sizeKb: 1240, type: "image/jpeg" },
  {
    name: "Presentation.pptx",
    sizeKb: 3200,
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  {
    name: "Report.docx",
    sizeKb: 460,
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  {
    name: "Timesheet.xlsx",
    sizeKb: 120,
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
  { name: "Certificate.pdf", sizeKb: 360, type: "application/pdf" },
];

function pickFromArray<T>(arr: readonly T[], index: number): T {
  return arr[index % arr.length] as T;
}

function pickSkills(index: number): string[] {
  const count = (index % 4) + 1;
  const result: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const skill = skills[(index + i * 3) % skills.length];
    if (skill && !result.includes(skill)) result.push(skill);
  }
  return result;
}

function pickAttachments(index: number, rowId: string): FileCellData[] {
  const count = index % 4;
  const result: FileCellData[] = [];
  for (let i = 0; i < count; i += 1) {
    const file = SAMPLE_FILES[(index + i * 2) % SAMPLE_FILES.length];
    if (!file) continue;
    result.push({
      id: `${rowId}-file-${i}`,
      name: file.name,
      size: file.sizeKb * 1024,
      type: file.type,
      url: `https://example.com/files/${rowId}/${file.name}`,
    });
  }
  return result;
}

function buildStartDate(index: number): string {
  const year = 2018 + (index % 7);
  const month = (index % 12) + 1;
  const day = ((index * 3) % 27) + 1;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function generatePerson(index: number): Person {
  const first = pickFromArray(FIRST_NAMES, index);
  const last = pickFromArray(LAST_NAMES, index * 7 + 3);
  const id = generateId();
  return {
    age: 22 + (index % 44),
    attachments: pickAttachments(index, id),
    department: pickFromArray(departments, index * 3),
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    id,
    isActive: index % 4 !== 0,
    name: `${first} ${last}`,
    notes: pickFromArray(NOTES, index * 13 + 5),
    salary: 40_000 + ((index * 1377) % 110_000),
    skills: pickSkills(index),
    startDate: buildStartDate(index),
    status: pickFromArray(statuses, index * 5),
    website: `https://${last.toLowerCase()}.example.com`,
  };
}

export const initialData: Person[] = Array.from({ length: 200 }, (_, i) =>
  generatePerson(i)
);

export function makeBlankPerson(): Person {
  return { id: generateId() };
}
