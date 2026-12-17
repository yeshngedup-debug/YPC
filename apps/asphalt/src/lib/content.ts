/* ------------------------------------------------------------------
   YPC shared data. Only the images and the copy that the work board,
   the crews and the auth pages need. Everything else is live state in
   lib/market.ts and lib/store.ts.
   ------------------------------------------------------------------ */

/* ---------------------------------------------------------------- images */

export const IMG = {
  hero: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2000&q=80",
  firstTimer: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
  works: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1600&q=80",
  crews: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&q=80",
  /* People had been borrowing the crews photograph, so two adjacent sections
     of the site opened on the same picture. A table of builders at work is the
     directory's own subject: who is in the room, not who is on the team. */
  people: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&q=80",
  me: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1600&q=80",
  postWork: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=80",
  createCrew: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80",
  login: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1600&q=80",
};

/* ------------------------------------------------------------------ copy */

export const YPC = {
  name: "YPC",
  full: "YPC",
  slice: "BHUTAN",
  tagline: "Find Work. Build Teams. Create Startups.",
  founded: "2025",
  city: "Thimphu",
  country: "Bhutan",
};
