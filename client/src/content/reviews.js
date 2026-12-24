// Client reviews shown on the home page above the FAQ ("What families say"),
// and listed in llms.txt for AI assistants. The section stays hidden while
// this list is empty.
//
// Add only real reviews, in the client's own words, with their written
// permission to publish. Use a first name or initials, never a child's full
// name, and no photos of children. No review schema is added: Google does not
// allow review markup for reviews a business shows about itself.
//
// Example shape (one object per review):
// {
//   name: "Anjali R.",                 // as the client agreed to be named
//   relation: "Parent of a 4-year-old", // optional
//   location: "Dubai, UAE",
//   rating: 5,                         // 1-5, or 0 to hide stars
//   text: "The client's own words.",
// },
export const REVIEWS = [];
