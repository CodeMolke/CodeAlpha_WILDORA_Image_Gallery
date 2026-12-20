"use strict";

// Original local photographs, editorial captions and photographer credits.
const photos = [
  {
    id: "lion",
    title: "The King’s Gaze",
    animal: "Lion",
    category: "Big cats",
    habitat: "African savanna",
    layout: "tall",
    position: "center 38%",
    description:
      "A golden-maned lion emerges from darkness, its focused gaze capturing the quiet power of the wild.",
    credit: "Bro Takes Photos",
    source:
      "https://unsplash.com/photos/a-lion-with-a-black-background-S8U8ufsc1i8",
  },
  {
    id: "elephant",
    title: "Gentle Giants",
    animal: "African elephant",
    category: "Mammals",
    habitat: "African grasslands",
    layout: "wide",
    position: "center 55%",
    description:
      "A herd of elephants journeys together across lush grasslands, a portrait of strength and companionship.",
    credit: "Brian Kungu",
    source:
      "https://unsplash.com/id/foto/kawanan-gajah-berjalan-melintasi-lapangan-hijau-yang-subur-YlqfjBoM400",
  },
  {
    id: "leopard",
    title: "Silent Watcher",
    animal: "Leopard",
    category: "Big cats",
    habitat: "Woodland & forest",
    layout: "",
    position: "center",
    description:
      "A spotted big cat rests among branches, nearly disappearing into the textures of its surroundings.",
    credit: "William Warby",
    source:
      "https://unsplash.com/es/fotos/un-leopardo-acostado-en-la-rama-de-un-arbol-en-una-jungla-EsHykUuYq1E",
  },
  {
    id: "eagle",
    title: "Above the World",
    animal: "Soaring bird of prey",
    category: "Birds",
    habitat: "Mountain skies",
    layout: "",
    position: "center",
    description:
      "A bird of prey glides above snow-covered mountain ridges in a breathtaking expression of freedom.",
    credit: "Bernard Lammerding",
    source:
      "https://unsplash.com/it/foto/un-grande-uccello-che-vola-sopra-una-montagna-coperta-di-neve-nnW0XynIqoI",
  },
  {
    id: "tiger",
    title: "Forest Royalty",
    animal: "Tiger",
    category: "Big cats",
    habitat: "Asian forests",
    layout: "wide",
    position: "center 43%",
    description:
      "Bold stripes and an unwavering gaze make this tiger a striking portrait of forest wildlife.",
    credit: "Sabrina Rios",
    source:
      "https://unsplash.com/photos/a-majestic-tiger-stares-directly-at-the-viewer-OFj6zYk2KmQ",
  },
  {
    id: "toucan",
    title: "Colours of the Canopy",
    animal: "Toucan",
    category: "Birds",
    habitat: "Tropical rainforest",
    layout: "tall",
    position: "center",
    description:
      "A bright-billed toucan pauses on a rain-dampened branch among the deep greens of the rainforest.",
    credit: "Zdeněk Macháček",
    source:
      "https://unsplash.com/pt-br/fotografias/um-tucano-sentado-em-um-galho-na-chuva-w7ULTUtfccs",
  },
  {
    id: "turtle",
    title: "Beneath the Blue",
    animal: "Sea turtle",
    category: "Marine life",
    habitat: "Ocean",
    layout: "",
    position: "center",
    description:
      "A sea turtle glides through blue water, revealing the calm grace of life beneath the surface.",
    credit: "Jiawei Tang",
    source:
      "https://unsplash.com/photos/a-sea-turtle-swimming-in-the-blue-water-7h3ySoqx_AI",
  },
  {
    id: "fox",
    title: "A Quiet Wanderer",
    animal: "Red fox",
    category: "Mammals",
    habitat: "Temperate woodland",
    layout: "",
    position: "center",
    description:
      "A red fox walks through autumn leaves, its russet coat blending into the muted forest.",
    credit: "Zdeněk Macháček",
    source:
      "https://unsplash.com/photos/brown-fox-walking-on-dried-leaves-D0hILsoEXD4",
  },
];
