export type Film = {
  id: string;
  title: string;
  releaseYear: number;
  director: string;
};

export const films: Film[] = [
  {
    id: "there-will-be-blood",
    title: "There Will Be Blood",
    releaseYear: 2007,
    director: "Paul Thomas Anderson",
  },
  {
    id: "lost-highway",
    title: "Lost Highway",
    releaseYear: 1997,
    director: "David Lynch",
  },
  {
    id: "2001-a-space-odyssey",
    title: "2001: A Space Odyssey",
    releaseYear: 1968,
    director: "Stanley Kubrick",
  },
  {
    id: "parasite",
    title: "Parasite",
    releaseYear: 2019,
    director: "Bong Joon Ho",
  },
  {
    id: "spirited-away",
    title: "Spirited Away",
    releaseYear: 2001,
    director: "Hayao Miyazaki",
  },
];
