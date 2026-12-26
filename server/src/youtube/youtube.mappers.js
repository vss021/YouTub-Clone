/** Trims YouTube resources to the fields the client renders. */

const toCount = (value) => {
  // Counts are strings and are absent when the owner hides them.
  const number = Number(value);
  return value === undefined || value === null || Number.isNaN(number) ? null : number;
};

const bestThumbnail = (thumbnails = {}, order = ['high', 'medium', 'default']) =>
  order.map((size) => thumbnails[size]?.url).find(Boolean) ?? null;

const LIST_DESCRIPTION_LENGTH = 300;

export function toVideo(item, { avatars = new Map(), fullDescription = false } = {}) {
  const { snippet = {}, statistics = {}, contentDetails = {} } = item;
  const description = snippet.description ?? '';
  return {
    id: item.id,
    title: snippet.title ?? '',
    description: fullDescription ? description : description.slice(0, LIST_DESCRIPTION_LENGTH),
    channelId: snippet.channelId ?? null,
    channelTitle: snippet.channelTitle ?? '',
    channelAvatar: avatars.get(snippet.channelId) ?? null,
    publishedAt: snippet.publishedAt ?? null,
    thumbnail: bestThumbnail(snippet.thumbnails),
    duration: contentDetails.duration ?? null,
    isLive: snippet.liveBroadcastContent === 'live',
    tags: (snippet.tags ?? []).slice(0, 5),
    viewCount: toCount(statistics.viewCount),
    likeCount: toCount(statistics.likeCount),
    commentCount: toCount(statistics.commentCount),
  };
}

export function toChannel(item) {
  const { snippet = {}, statistics = {} } = item;
  return {
    id: item.id,
    title: snippet.title ?? '',
    handle: snippet.customUrl ?? null,
    description: snippet.description ?? '',
    avatar: bestThumbnail(snippet.thumbnails, ['medium', 'high', 'default']),
    subscriberCount: statistics.hiddenSubscriberCount ? null : toCount(statistics.subscriberCount),
    videoCount: toCount(statistics.videoCount),
  };
}

export function toComment(thread) {
  const comment = thread.snippet?.topLevelComment?.snippet ?? {};
  return {
    id: thread.id,
    author: comment.authorDisplayName ?? 'Unknown',
    authorAvatar: comment.authorProfileImageUrl || null,
    // Requested with textFormat=plainText, so this is text and not HTML.
    text: comment.textDisplay ?? '',
    likeCount: toCount(comment.likeCount) ?? 0,
    publishedAt: comment.publishedAt ?? null,
  };
}
