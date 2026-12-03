import { z } from "zod";
import { EducationEntrySchema, type EducationEntry } from "@/lib/schemas";

const rawEducation: EducationEntry[] = [
  {
    id: "edu-iiit-pune-btech-ece",
    institution: "Indian Institute of Information Technology, Pune",
    shortName: "IIIT Pune",
    location: "Pune, Maharashtra, India",
    degree: "B.Tech Electronics & Communication Engineering",
    fieldOfStudy: "Electronics & Communication Engineering",
    startDate: "2025",
    endDate: "2029",
    gpa: "8.45/10",
    honors: [],
    relevantCoursework: [
      "Data Structures and Algorithms",
      "Object-Oriented Programming",
      "Computer Organization and Architecture",
      "Probability and Random Processes",
    ],
    linkedSkillIds: ["skill-dsa", "skill-oop"],
    provenance: {
      sourceType: "resume-supported",
      sourceNote:
        "Education, degree timeline, CGPA, and relevant coursework supplied by the owner and supported by the supplied résumé.",
      verifiedPublicly: false,
    },
  },
];

export const EDUCATION: EducationEntry[] = z
  .array(EducationEntrySchema)
  .parse(rawEducation);
