// LinkedIn posts shown on the Gallery page, in a sideways-scrolling strip.
//
// To add or change posts, edit LINKEDIN_POSTS below. For each post, paste ONE of these (newest first):
//   - the post's web address:  on LinkedIn open the post, click the "..." menu, then "Copy link to post"
//   - or the embed code:       "..." menu, then "Embed this post", then copy the whole <iframe ...></iframe> text
// Leave the list empty to hide the LinkedIn section completely.
export const LINKEDIN_POSTS: string[] = [];

export type LinkedInPost = { urn: string; height: number };

/** Works out the post to embed from a pasted link or embed code. Returns null for anything it does not recognise. */
export function parseLinkedInPost(input: string): LinkedInPost | null {
  const height = Number(input.match(/height=["']?(\d{3,4})/i)?.[1]) || 600;
  const urn = input.match(/urn:li:(share|ugcPost|activity):(\d{10,})/i);
  if (urn) return { urn: `urn:li:${urn[1]}:${urn[2]}`, height };
  const activity = input.match(/activity[-:](\d{15,})/i); // links look like .../posts/<page>_<title>-activity-7123456789012345678-AbCd
  if (activity) return { urn: `urn:li:activity:${activity[1]}`, height };
  return null;
}

export const linkedInPosts = (): LinkedInPost[] => LINKEDIN_POSTS.map(parseLinkedInPost).filter((p): p is LinkedInPost => p !== null);
