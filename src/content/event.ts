export const event = {
  name: "Alumni Meet",
  institution: "PSG College of Technology",
  department: "Department of Applied Mathematics and Computational Sciences",
  programme: "Software Engineering",
  years: 25,
  firstBatchYear: 2002,
  // Dates and schedule are tentative. Confirm the resort, hostel booking and dinner before launch.
  startsAt: "2027-07-17T11:00:00+05:30",
  endsAt: "2027-07-19T12:00:00+05:30",
  dateLabel: "17 to 19 July 2027",
  venue: "PSG College of Technology, Coimbatore",
  mapQuery: "11.0245,77.0028",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=PSG+College+of+Technology%2C+Peelamedu%2C+Coimbatore",
  tagline: "Every batch, one campus, one day. This year we also celebrate 25 years of Software Engineering.",
  intro:
    "It has been a while. Some of you live a short drive from campus, some a flight away, and every one of you has a story your friends might not have heard yet. From 17 to 19 July 2027 we are meeting where it all began, with the same corridors and the same teachers. The programme turns 25 this year, so take the weekend, bring your family, and let us catch up on all of it.",
  heroImage: "site-psg-a-block",
} as const;

export const stackRibbon = [
  "Perl", "Java", "J2EE", "Ruby on Rails", "Hadoop", "Android", "Docker",
  "Kubernetes", "React", "Rust", "Kafka", "LLMs",
];

export type Milestone = {
  offset: number;
  title: string;
  body: string;
  image: string;
};

export const milestones: Milestone[] = [
  {
    offset: 0,
    title: "The first batch graduates",
    body: "In 2002 the very first batch of the programme walked out with their degrees. Everything since started with them.",
    image: "site-oldbridge",
  },
  {
    offset: 5,
    title: "Alumni across industry",
    body: "Five years on, graduates are in product companies and services firms, and the department's name travels with them.",
    image: "gallery-img20170630121149",
  },
  {
    offset: 10,
    title: "The decade celebration",
    body: "Ten years of the programme, marked on campus with alumni, faculty and the whole department.",
    image: "gallery-decade-celebration",
  },
  {
    offset: 15,
    title: "From coders to builders",
    body: "Alumni lead teams, found companies and mentor the next batches back home.",
    image: "gallery-img20190927133205",
  },
  {
    offset: 20,
    title: "The community stays close",
    body: "Reunions, talks and gatherings keep every batch connected across cities and countries.",
    image: "gallery-img-20230909-wa0002",
  },
  {
    offset: 25,
    title: "Twenty-five years, together",
    body: "Twenty-five years after that first batch graduated, we are back on the same campus. See you there.",
    image: "site-psg-a-block",
  },
];

export const programme = [
  { name: "Singing", note: "Take the stage solo or with your batch." },
  { name: "Dancing", note: "Bring the energy. The floor is yours." },
  { name: "Musical Chair", note: "Silly, loud and very competitive." },
  { name: "Memories Sharing", note: "Stories from the lab, the hostel and the canteen." },
];

export const contacts = [
  { role: "Event enquiries", name: "Prof. Mohanraj", phone: "+91 98658 54615", email: "nmr.amcs@psgtech.ac.in" },
  { role: "Registration support", name: "Aklamaash", phone: "+91 63692 02355", email: "aklamaash78@gmail.com" },
];

export const arrivalNote =
  "Arrive in Coimbatore on the evening of 16 July or the morning of 17 July. Hostel stay at PSG Tech to be confirmed.";

export type ScheduleDay = {
  day: string;
  date: string;
  title: string;
  items: { time: string; title: string; note: string }[];
};

export const schedule: ScheduleDay[] = [
  {
    day: "Saturday",
    date: "17 July",
    title: "Back on campus",
    items: [
      { time: "9:00 AM", title: "Breakfast", note: "At the hostel, the guest house or a restaurant nearby." },
      {
        time: "11:00 AM to 3:00 PM",
        title: "Meet-up at college",
        note: "Staff felicitation, the alumni event, the group photo, a round-up of the college and time to meet students and fellow alumni.",
      },
      {
        time: "3:00 PM to 8:00 PM",
        title: "Around Coimbatore, then culturals",
        note: "A Coimbatore round-up together, then back to college for the cultural evening.",
      },
      { time: "8:00 PM", title: "Dinner", note: "A buffet dinner. Place to be confirmed." },
    ],
  },
  {
    day: "Sunday",
    date: "18 July",
    title: "A day at the resort",
    items: [
      { time: "Morning", title: "Check out from PSG Tech", note: "Then head to the resort. Pollachi and Anaikatti are the options being looked at." },
      { time: "Rest of the day", title: "Stay and spend time together", note: "Bring your family. Fun, dance and music." },
    ],
  },
  {
    day: "Monday",
    date: "19 July",
    title: "See you again",
    items: [{ time: "Morning", title: "Check out and head home", note: "Safe travels, and keep in touch." }],
  },
];
