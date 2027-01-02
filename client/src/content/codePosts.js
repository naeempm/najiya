// Blog posts kept in code, one file each in ./blog. They appear next to the
// posts written in the admin panel, in the same format (Markdown content).
// If an admin post uses the same slug, the admin version is shown instead.
//
// To add a post: create its file in ./blog and list it in POSTS with the date.
//
// faqs (optional) are added to the end of the article and to its FAQ schema.
//
// "Best" searches: explain how to choose; never claim that Speech Connect is
// the best or number one, and don't promise results.
import bestSpeechTherapyKerala from "./blog/bestSpeechTherapyKerala.js";
import childUnderstands from "./blog/understandsButNotTalking.js";
import doesOnlineTherapyWork from "./blog/doesOnlineTherapyWork.js";
import firstOnlineSession from "./blog/firstOnlineSession.js";
import screenTime from "./blog/screenTimeSpeechDelay.js";
import speechDelayOrAutism from "./blog/speechDelayOrAutism.js";
import speechMilestones from "./blog/speechMilestones.js";
import speechSounds from "./blog/speechSoundsRSK.js";
import stammeringConfidence from "./blog/stammeringConfidence.js";
import talkingAfterStroke from "./blog/talkingAfterStroke.js";
import unclearSpeechAdults from "./blog/unclearSpeechAdults.js";

const on = (date, post) => ({ publishedAt: `${date}T04:30:00.000Z`, updatedAt: `${date}T04:30:00.000Z`, ...post });

const POSTS = [
  bestSpeechTherapyKerala,
  on("2027-01-02", stammeringConfidence),
  on("2027-01-02", doesOnlineTherapyWork),
  on("2027-01-02", firstOnlineSession),
  on("2027-01-02", talkingAfterStroke),
  on("2027-01-02", unclearSpeechAdults),
  on("2027-01-02", speechDelayOrAutism),
  on("2027-01-02", speechMilestones),
  on("2027-01-02", childUnderstands),
  on("2027-01-02", screenTime),
  on("2027-01-02", speechSounds),
];

export const CODE_POSTS = POSTS.map((post) => ({
  coverImage: "",
  coverAlt: "",
  published: true,
  ...post,
  content: post.faqs?.length
    ? `${post.content}\n\n## Frequently asked questions\n\n${post.faqs.map((item) => `### ${item.q}\n\n${item.a}`).join("\n\n")}`
    : post.content,
}));

export const findCodePost = (slug) => CODE_POSTS.find((post) => post.slug === slug);

// Adds the posts above to the list from the API, newest first
export function withCodePosts(apiPosts) {
  const slugs = new Set((apiPosts || []).map((post) => post.slug));
  return [...(apiPosts || []), ...CODE_POSTS.filter((post) => !slugs.has(post.slug))].sort(
    (a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)
  );
}
