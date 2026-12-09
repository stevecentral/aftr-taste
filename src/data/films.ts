export type Film = {
  id: string;
  stableId: string;
  title: string;
  releaseYear: number;
  director: string;
};

export const films: Film[] = [
  {
    id: "there-will-be-blood",
    stableId: "1f7e9be7-1b9d-4c79-9bd9-d58c1b5b4a10",
    title: "There Will Be Blood",
    releaseYear: 2007,
    director: "Paul Thomas Anderson",
  },
  {
    id: "lost-highway",
    stableId: "2f0ef0ad-0982-4c1d-9bc5-8eac1105cd91",
    title: "Lost Highway",
    releaseYear: 1997,
    director: "David Lynch",
  },
  {
    id: "2001-a-space-odyssey",
    stableId: "36b7f456-52d3-4f60-b88a-0a6e011f9892",
    title: "2001: A Space Odyssey",
    releaseYear: 1968,
    director: "Stanley Kubrick",
  },
  {
    id: "parasite",
    stableId: "4a9f216b-6e5f-45a6-8613-a56e0f6c7569",
    title: "Parasite",
    releaseYear: 2019,
    director: "Bong Joon Ho",
  },
  {
    id: "spirited-away",
    stableId: "5fb42aa6-19ad-4a2d-b9ab-f9cc21a547d1",
    title: "Spirited Away",
    releaseYear: 2001,
    director: "Hayao Miyazaki",
  },
];
