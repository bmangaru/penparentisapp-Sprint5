// contentRefresh.js — at launch, fetch the newest blog posts and Eventbrite
// events, and say what's new since the copy saved on the phone. The update
// screen (components/UpdateOnLaunch.js) shows "Gathering the latest content"
// when there is something new. Both lists are saved as they come in, so Home,
// Calendar and Eventbrite all open with the fresh ones.
//
// The accountability groups (Airtable) aren't here: that page shows the live
// Airtable form every time it opens, so it's always the latest already.
import { Image } from 'react-native';
import { loadBlog, readSavedBlog } from './blogService';
import { loadEvents, normalizeEvents, readCache, upcoming } from './eventsService';

// Pure: how many posts/events are new, given the saved and fresh lists.
// Nothing counts as new on the very first launch (nothing saved yet).
export function countNew({ savedPosts, freshPosts, savedEvents, freshEvents }) {
  const seenPosts = new Set((savedPosts || []).map((p) => String(p.id)));
  const newPosts = savedPosts && savedPosts.length && freshPosts
    ? freshPosts.filter((p) => !seenPosts.has(String(p.id))).length : 0;
  const seenEvents = new Set(normalizeEvents(savedEvents || []).map((e) => e.id));
  const newEvents = savedEvents && freshEvents
    ? freshEvents.filter((e) => !seenEvents.has(e.id)).length : 0;
  return { newPosts, newEvents };
}

// "2 new blog posts · 1 new event" ('' when nothing's new).
export function whatsNewText({ newPosts = 0, newEvents = 0 } = {}) {
  const bits = [];
  if (newPosts) bits.push(`${newPosts} new blog post${newPosts === 1 ? '' : 's'}`);
  if (newEvents) bits.push(`${newEvents} new event${newEvents === 1 ? '' : 's'}`);
  return bits.join(' · ');
}

// Never throws. { newPosts, newEvents }
export async function refreshContent() {
  try {
    const [savedPosts, savedCache] = await Promise.all([readSavedBlog(), readCache()]);
    const [blog, events] = await Promise.all([
      loadBlog({ force: true }).catch(() => null),
      loadEvents({ force: true }).catch(() => null),
    ]);
    // The first few pictures, so the blog cards on Home open with them.
    (blog?.posts || []).slice(0, 3).forEach((p) => { if (p.image) Image.prefetch(p.image).catch(() => {}); });
    return countNew({
      savedPosts,
      freshPosts: blog && blog.fresh ? blog.posts : null,
      savedEvents: savedCache ? savedCache.events : null,
      freshEvents: events && events.source === 'live' ? upcoming(events.events) : null,
    });
  } catch {
    return { newPosts: 0, newEvents: 0 };
  }
}
