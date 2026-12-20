// Curated reference notes, not image-recognition results.
// Sources checked 20 December 2026. Ranges do not assert photo capture locations.
export const records = {
  lion: {
    name: "Lion",
    scientific: "Panthera leo",
    habitat: "Grassland",
    continents: ["Africa", "Asia"],
    facts: {
      Range: "Africa and a surviving population in India.",
      Habitat: "Savannas and grasslands.",
      Diet: "Carnivore; prey includes hoofed mammals.",
      Behaviour: "Social cats that live in prides.",
      Conservation: "Vulnerable (species level).",
    },
    sources: [
      { name: "Panthera — Lion", url: "https://panthera.org/cat/lion" },
    ],
  },
  elephant: {
    name: "African elephant",
    scientific: "Loxodonta species",
    habitat: "Grassland",
    continents: ["Africa"],
    facts: {
      Range: "Sub-Saharan Africa; ranges vary by species.",
      Habitat: "Savannas and forests, depending on species.",
      Conservation:
        "Savanna elephant: Endangered. Forest elephant: Critically Endangered.",
    },
    caveat:
      "The exact species in this photograph has not been independently verified. Conservation categories above refer to the two African elephant species, not an image identification.",
    sources: [
      {
        name: "IUCN — African elephant assessments",
        url: "https://iucn.org/news/species/202103/african-elephant-species-now-endangered-and-critically-endangered-iucn-red-list",
      },
      {
        name: "WWF — African elephants",
        url: "https://www.worldwildlife.org/species/elephant/african-elephant/",
      },
    ],
  },
  leopard: {
    name: "Leopard",
    scientific: "Panthera pardus",
    habitat: "Woodland",
    continents: ["Africa", "Asia"],
    facts: {
      Range: "Parts of Africa and Asia.",
      Behaviour: "Can carry prey into trees.",
      Conservation: "Vulnerable (species level).",
      Melanism: "Melanistic leopards are sometimes called black panthers.",
    },
    sources: [
      { name: "Panthera — Leopard", url: "https://panthera.org/cat/leopard" },
    ],
  },
  eagle: {
    name: "Bird of prey",
    scientific: "Exact species unverified",
    habitat: "Mountain",
    continents: [],
    facts: {
      Photograph: "A bird of prey above snow-covered mountain ridges.",
      Identification: "The supplied catalogue does not verify a species.",
      Conservation: "Not assigned without a verified species.",
    },
    caveat:
      "No diet, geographic range or conservation category is inferred from this image. This is a photograph record, not an automatic species identification.",
    sources: [],
  },
  tiger: {
    name: "Tiger",
    scientific: "Panthera tigris",
    habitat: "Forest",
    continents: ["Asia"],
    facts: {
      Range: "Asia.",
      Habitat: "Forests, mangroves and grasslands.",
      Diet: "Carnivore; often hunts hoofed mammals.",
      Behaviour: "Usually solitary and territorial.",
      Conservation: "Endangered (species level).",
    },
    sources: [
      {
        name: "WWF — Tiger",
        url: "https://www.worldwildlife.org/species/tiger/",
      },
      {
        name: "WWF — Tiger biology",
        url: "https://www.worldwildlife.org/our-work/wildlife/wildlife-crime/responsible-pet-guide/assessed-exotic-species/tiger/",
      },
    ],
  },
  toucan: {
    name: "Toucan",
    scientific: "Family Ramphastidae",
    habitat: "Rainforest",
    continents: ["North America", "South America"],
    facts: {
      Range: "Tropical Americas (family-level information).",
      Habitat: "Forests.",
      Diet: "Omnivorous; diets vary across the family.",
      Conservation:
        "Varies by species; no category assigned to this photograph.",
    },
    caveat:
      "Family-level notes only. Exact species in the photograph is unverified.",
    sources: [
      {
        name: "San Diego Zoo — Toucan",
        url: "https://animals.sandiegozoo.org/animals/toucan",
      },
      {
        name: "BirdLife — Toucans",
        url: "https://www.birdlife.org/birds/toucans/",
      },
    ],
  },
  turtle: {
    name: "Sea turtle",
    scientific: "Marine turtle; species unverified",
    habitat: "Ocean",
    continents: [],
    facts: {
      Range: "Oceans worldwide; ranges vary by species.",
      Diet: "Varies between species; a single diet is not assigned here.",
      Diversity: "Seven living species of sea turtle.",
      Conservation:
        "Varies by species; no category assigned to this photograph.",
    },
    caveat:
      "Group-level information only. This photograph is not used to identify an exact species.",
    sources: [
      {
        name: "WWF — Sea turtle facts",
        url: "https://www.worldwildlife.org/resources/facts/how-long-do-sea-turtles-live-and-other-sea-turtle-facts/",
      },
      {
        name: "UNEP — Turtle facts",
        url: "https://www.unep.org/en/news-and-stories/story/turtle-teaser-fast-facts-about-some-worlds-most-ancient-species",
      },
    ],
  },
  fox: {
    name: "Red fox",
    scientific: "Vulpes vulpes",
    habitat: "Woodland",
    continents: ["North America", "Europe", "Asia", "Africa"],
    facts: {
      Range: "Much of the Northern Hemisphere; introduced elsewhere.",
      Habitat: "Woodland, grassland, farmland and urban environments.",
      Diet: "Omnivore; small animals, insects and fruit.",
      Behaviour: "Caches food for later use.",
    },
    caveat:
      "A current conservation category is not asserted from this older natural-history account.",
    sources: [
      {
        name: "University of Michigan — Animal Diversity Web",
        url: "https://animaldiversity.org/accounts/Vulpes_vulpes/",
      },
    ],
  },
};
