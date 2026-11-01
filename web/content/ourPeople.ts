export type FeatureIconKey = "people" | "heart" | "lightbulb";

export interface Portrait {
  image: string;
  alt: string;
  captionLine1: string;
  captionLine2: string;
  underline: boolean;
  /** The real person behind the portrait, shown as a small label under
   *  the theme caption above. */
  name: string;
  designation: string;
}

export interface OurPeopleContent {
  navRight: string;
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  subcopy: string;
  features: { icon: FeatureIconKey; label: string }[];
  noteLeft: string;
  scriptNote: string;
  quoteLine1: string;
  quoteLine2: string;
  quoteLine3: string;
  portraits: Portrait[];
}

export const ourPeopleContent: OurPeopleContent = {
  navRight: "People · Purpose · Progress",
  eyebrow: "Our People",
  headlineLead: "Guided by Experience.",
  headlineAccent: "Driven by Purpose.",
  subcopy:
    "Our faculty and leadership bring together experience, compassion and a shared vision for a brighter tomorrow.",
  features: [
    { icon: "people", label: "Experienced Educators" },
    { icon: "heart", label: "Student First Approach" },
    { icon: "lightbulb", label: "Lifelong Mentors" },
  ],
  noteLeft: "People Who Make Possibilities",
  scriptNote: "Values in Action",
  quoteLine1: "Better People",
  quoteLine2: "Build Brighter",
  quoteLine3: "Futures.",
  portraits: [
    {
      image: "/Home Page/06-our-people/portrait-1.png",
      alt: "B. Jyothi Reddy, President / Chairman",
      captionLine1: "Vision",
      captionLine2: "For Generations",
      underline: true,
      name: "B. Jyothi Reddy",
      designation: "President / Chairman",
    },
    {
      image: "/Home Page/06-our-people/portrait-2.png",
      alt: "B. Jivitesh Reddy, Life Member",
      captionLine1: "Leadership",
      captionLine2: "With Empathy",
      underline: false,
      name: "B. Jivitesh Reddy",
      designation: "Life Member",
    },
    {
      image: "/Home Page/06-our-people/portrait-3.png",
      alt: "B. Gavish Reddy, Life Member",
      captionLine1: "Progress",
      captionLine2: "Through Education",
      underline: true,
      name: "B. Gavish Reddy",
      designation: "Life Member",
    },
    {
      image: "/Home Page/06-our-people/portrait-4.png",
      alt: "Sangeeta Raghuram, General Secretary",
      captionLine1: "Commitment",
      captionLine2: "To Brighter Tomorrows",
      underline: false,
      name: "Sangeeta Raghuram",
      designation: "General Secretary",
    },
  ],
};
