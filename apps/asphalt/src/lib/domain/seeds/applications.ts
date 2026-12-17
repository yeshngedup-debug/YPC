import { isoAgo } from "../time";
import type { Application } from "../boardModel";

/* ------------------------------------------------------ seed applications
   A few briefs already have applications so the poster side has something to
   read on a fresh browser. Names line up with the talent and crew seeds.
   ------------------------------------------------------------------------ */

export const SEED_APPLICATIONS: Record<string, Application[]> = {
  "w-cafe-site": [
    {
      id: "a-cafe-1",
      workId: "w-cafe-site",
      kind: "crew",
      name: "Druk Web Collective",
      by: "Karma Dorji",
      crewId: "c-druk-web",
      note: "We built the Phuensum booking site and we know the menu problem: a non-technical owner updating a page on a phone.",
      plan: "Two weeks: Pema does the design in week one while Tashi wires the menu editor. We hand over a short video guide, not a PDF.",
      at: isoAgo(1),
      status: "pending",
    },
    {
      id: "a-cafe-2",
      workId: "w-cafe-site",
      kind: "person",
      name: "Rekha Gurung",
      by: "Rekha Gurung",
      note: "I did the Zhiwa Pottery shop and I am in Gelephu, so I can visit the farm for the photos.",
      plan: "A five-page build with a simple CMS for the weekly menu. I would do the copy edit with you over two calls rather than guess.",
      at: isoAgo(2),
      status: "pending",
    },
    {
      id: "a-cafe-3",
      workId: "w-cafe-site",
      kind: "crew",
      name: "Norzin Studio",
      by: "Chimi Yangzom",
      crewId: "c-norzin-studio",
      note: "We would take the photography and the visual side and bring a developer we work with for the build.",
      plan: "Week one: shoot the café and the farm. Week two: design. Week three: build with our developer, then hand over.",
      at: isoAgo(3),
      status: "pending",
    },
  ],
  "w-festival-posters": [
    {
      id: "a-fest-1",
      workId: "w-festival-posters",
      kind: "person",
      name: "Phub Dema",
      by: "Phub Dema",
      note: "I did the last two years of the arts council posters. I can start from the existing visual language instead of starting over.",
      plan: "Six posters, one hero image, three lines of type each. Two rounds of changes, print-ready files by the end of the month.",
      at: isoAgo(2),
      status: "pending",
    },
    {
      id: "a-fest-2",
      workId: "w-festival-posters",
      kind: "person",
      name: "Kinley Wangmo",
      by: "Kinley Wangmo",
      note: "Ink illustration would suit a winter festival better than a photo. I can draw one motif and build the series around it.",
      plan: "One motif, six layouts, colours that survive a cheap print run. I would send the first sketch in three days.",
      at: isoAgo(4),
      status: "pending",
    },
  ],
};
