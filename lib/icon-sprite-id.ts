/** Prefix for <symbol id> / <use href> pairs in /icons.svg. */
export const ICON_SPRITE_PREFIX = "i-"

/** Same-origin sprite so path data is not inlined in HTML or the RSC payload.
 *  The query hash changes when the sprite bytes change, so the immutable
 *  cache header on /icons.svg is safe.
 */
export const ICON_SPRITE_HREF = "/icons.svg?v=1a75a10cdba1"
