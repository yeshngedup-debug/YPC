import type { Certificate, CvDoc } from "../profile";
import type { Talent } from "../boardModel";

/* ---------------------------------------------------------- talent directory
   People a poster can read and pick directly. Not every brief gets a good
   applicant, so the poster can also go looking. Skills are matched loosely
   against a brief in `fitOf`.
   ------------------------------------------------------------------------ */

const cvOnFile = (name: string): CvDoc => ({ name, at: "2025-08-01T09:00:00.000Z" });

const cert = (title: string, issuer: string, year: string): Certificate => ({
  id: `cert-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
  title,
  issuer,
  year,
});

export const SEED_TALENT: Talent[] = [
  {
    id: "t-karma",
    name: "Karma Dorji",
    discipline: "Full-stack developer",
    district: "Thimphu",
    skills: ["React", "Node", "Postgres", "Booking logic", "Full-stack"],
    blurb:
      "Six years building booking and payment flows for tour operators. Ships small, tests the awkward path first, writes the handover doc nobody asks for but everyone needs.",
    rate: "Nu 4,500 / day",
    availability: "Open now · 2 days a week",
    verified: true,
    cv: cvOnFile("Karma-Dorji-CV.pdf"),
    certificates: [
      cert("AWS Certified Developer, Associate", "Amazon Web Services", "2024"),
      cert("Meta Front-End Developer", "Meta / Coursera", "2023"),
    ],
  },
  {
    id: "t-pema",
    name: "Pema Choden",
    discipline: "Product designer",
    district: "Thimphu",
    skills: ["Product design", "Responsive design", "Design systems", "Figma"],
    blurb:
      "Turns a notebook and a WhatsApp thread into a set of screens people can actually use. Prefers a week of research to a month of guessing.",
    rate: "Nu 4,000 / day",
    availability: "Open now · full-time",
    verified: true,
    cv: cvOnFile("Pema-Choden-portfolio-CV.pdf"),
    certificates: [cert("Google UX Design", "Google / Coursera", "2024")],
  },
  {
    id: "t-chimi",
    name: "Chimi Yangzom",
    discipline: "Brand & identity",
    district: "Thimphu",
    skills: ["Brand identity", "Typography", "Packaging", "Print"],
    blurb:
      "Marks that survive being copied badly. Weaves, food labels and small studios. Will hand over the working files and a typeface you can install for free.",
    rate: "Nu 3,800 / day",
    availability: "From next month",
    verified: true,
    cv: cvOnFile("Chimi-Yangzom-brand-CV.pdf"),
    certificates: [cert("Adobe Certified Professional, InDesign", "Adobe", "2023")],
  },
  {
    id: "t-tashi",
    name: "Tashi Norbu",
    discipline: "Back-end developer",
    district: "Thimphu",
    skills: ["Node", "Postgres", "Payments", "Email", "APIs"],
    blurb:
      "Keeps the parts nobody sees honest: migrations, retries, the confirmation email that must not be sent twice. Quiet on calls, loud in a code review.",
    rate: "Nu 4,200 / day",
    availability: "Open now · 3 days a week",
    verified: true,
    cv: cvOnFile("Tashi-Norbu-backend-CV.pdf"),
  },
  {
    id: "t-sonam",
    name: "Sonam Tobgay",
    discipline: "Delivery & QA",
    district: "Paro",
    skills: ["QA", "Project management", "Copy", "Accessibility"],
    blurb:
      "Writes the scope in one page and holds everyone to it. Finds the bug on the device you forgot to test, then writes the steps to reproduce it.",
    rate: "Nu 3,000 / day",
    availability: "Open now · part-time",
    verified: false,
    cv: cvOnFile("Sonam-Tobgay-QA-CV.pdf"),
    certificates: [cert("ISTQB Certified Tester, Foundation", "ISTQB", "2022")],
  },
  {
    id: "t-kinley",
    name: "Kinley Wangmo",
    discipline: "Illustrator",
    district: "Wangdue Phodrang",
    skills: ["Illustration", "Packaging", "Menu design", "Print"],
    blurb:
      "Draws food, plants and the occasional yak. Works in ink first, then colour, so the label still reads when it is printed small and badly.",
    rate: "Nu 2,800 / day",
    availability: "Open now",
    verified: true,
    cv: cvOnFile("Kinley-Wangmo-illustration-CV.pdf"),
  },
  {
    id: "t-ugyen",
    name: "Ugyen Penjor",
    discipline: "Mobile developer",
    district: "Paro",
    skills: ["React Native", "Expo", "Mobile app", "Offline-first"],
    blurb:
      "Builds apps that work on a bad connection and a cheap phone. Shipped a score logger used every weekend at the archery ground.",
    rate: "Nu 4,000 / day",
    availability: "Open now · 2 days a week",
    verified: false,
    // No CV on file yet — that is why this profile has not been screened.
  },
  {
    id: "t-deki",
    name: "Deki Wangmo",
    discipline: "Product & research",
    district: "Thimphu",
    skills: ["Product design", "User research", "Prototyping", "Mobile app"],
    blurb:
      "Talks to twenty users before drawing a screen. Specialises in money and first-time-app users. Will prototype in a day to kill the wrong idea early.",
    rate: "Nu 4,500 / day",
    availability: "Open now · full-time",
    verified: true,
    cv: cvOnFile("Deki-Wangmo-research-CV.pdf"),
    certificates: [cert("NN/g UX Certification", "Nielsen Norman Group", "2024")],
  },
  {
    id: "t-phub",
    name: "Phub Dema",
    discipline: "Graphic designer",
    district: "Thimphu",
    skills: ["Poster design", "Print", "Typography", "Illustration"],
    blurb:
      "Posters for festivals, gigs and the arts council. Thinks in one strong image and three lines of type, not a wall of text.",
    rate: "Nu 3,200 / day",
    availability: "Open now · weekends",
    verified: false,
    cv: cvOnFile("Phub-Dema-poster-CV.pdf"),
  },
  {
    id: "t-dorji",
    name: "Dorji Phuntsho",
    discipline: "Photo & film",
    district: "Punakha",
    skills: ["Photo & video", "Short film", "Product photos", "Editing"],
    blurb:
      "Shoots homestays, food and small studios. One camera, one lens, natural light, and a cut that runs under ninety seconds because nobody watches longer.",
    rate: "Nu 3,500 / day",
    availability: "From next week",
    verified: true,
    cv: cvOnFile("Dorji-Phuntsho-reel-CV.pdf"),
  },
  {
    id: "t-sangay",
    name: "Sangay Khandu",
    discipline: "Writer & editor",
    district: "Trashigang",
    skills: ["Content & copy", "Dzongkha", "Editing", "Trail writing"],
    blurb:
      "Writes in Dzongkha and English without translating one into the other. Trail notes, museum labels and the rare press release that reads like a person wrote it.",
    rate: "Nu 2,500 / day",
    availability: "Open now",
    verified: true,
    cv: cvOnFile("Sangay-Khandu-writing-CV.pdf"),
    certificates: [cert("CIEP Proofreading", "Chartered Institute of Editing and Proofreading", "2021")],
  },
  {
    id: "t-rekha",
    name: "Rekha Gurung",
    discipline: "Front-end developer",
    district: "Sarpang · Gelephu",
    skills: ["React", "Responsive design", "Accessibility", "Online shop"],
    blurb:
      "Turns a design file into a page that loads on 3G and works with a keyboard. Cares about the empty state as much as the hero.",
    rate: "Nu 3,600 / day",
    availability: "Open now · remote",
    verified: false,
    cv: cvOnFile("Rekha-Gurung-frontend-CV.pdf"),
    certificates: [cert("Responsive Web Design", "freeCodeCamp", "2022")],
  },
];
