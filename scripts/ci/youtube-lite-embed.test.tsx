import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ArticleTranscript } from "../../components/article-transcript"
import { YouTubeLiteEmbed } from "../../components/youtube-lite-embed"
import {
	splitArticleTranscript,
	splitIntroAndBody,
} from "../../lib/content-conversion"
import { CONTENT_SECURITY_POLICY } from "../../lib/security-headers"
import {
	YOUTUBE_IFRAME_ALLOW,
	youtubeEmbedUrl,
	youtubeNocookieEmbedUrl,
	youtubeThumbnailUrl,
	youtubeWalkthroughCaption,
	youtubeWatchUrl,
} from "../../lib/video"

const videoId = "X7WK43rkMis"
const title = "How a P-Trap Can Fail Even When Your Sink Drains Perfectly"

test("YouTube lite facade uses a thumbnail and play control with no iframe", () => {
	const html = renderToStaticMarkup(
		createElement(YouTubeLiteEmbed, {
			videoId,
			title,
			caption: "Watch the full 24 minute walkthrough on",
			channelName: "Leaks & Logic",
			channelUrl: "https://www.youtube.com/@LeaksAndLogic",
		}),
	)
	assert.match(html, /i\.ytimg\.com\/vi\/X7WK43rkMis\/maxresdefault\.jpg/)
	assert.match(html, /Play video: How a P-Trap Can Fail/)
	assert.match(
		html,
		/alt="How a P-Trap Can Fail Even When Your Sink Drains Perfectly video thumbnail"/,
	)
	assert.match(html, /youtube\.com\/watch\?v=X7WK43rkMis/)
	assert.doesNotMatch(html, /<iframe/)
	assert.doesNotMatch(html, /youtube-nocookie/)
	assert.doesNotMatch(html, /youtube\.com\/iframe_api/)
	assert.match(html, /Leaks &amp; Logic/)
	assert.match(html, /loading="lazy"/)
	assert.match(html, /fetchPriority="low"/i)
})

test("film-hero lite facade loads the thumbnail as LCP", () => {
	const html = renderToStaticMarkup(
		createElement(YouTubeLiteEmbed, {
			videoId,
			title,
			caption: "Watch the full 24 minute walkthrough on",
			channelName: "Leaks & Logic",
			channelUrl: "https://www.youtube.com/@LeaksAndLogic",
			priority: true,
		}),
	)
	assert.match(html, /loading="eager"/)
	assert.match(html, /fetchPriority="high"/i)
	assert.doesNotMatch(html, /loading="lazy"/)
})

test("transcript details stay collapsed and contain the spoken text", () => {
	const html = renderToStaticMarkup(
		createElement(ArticleTranscript, {
			content: "The water needs to leave the sink.",
		}),
	)
	assert.match(html, /<details/)
	assert.match(html, /<summary[^>]*>Read the transcript<\/summary>/)
	assert.match(html, /The water needs to leave the sink/)
	assert.match(html, /px-\[min\(1\.25rem,20px\)\]/)
	assert.doesNotMatch(html, / open/)
})

test("CSP allows youtube-nocookie frames and i.ytimg.com images", () => {
	assert.match(
		CONTENT_SECURITY_POLICY,
		/frame-src 'self' https:\/\/www\.youtube-nocookie\.com https:\/\/vercel\.live/,
	)
	assert.match(CONTENT_SECURITY_POLICY, /img-src[^;]*https:\/\/i\.ytimg\.com/)
	assert.match(CONTENT_SECURITY_POLICY, /img-src[^;]*https:\/\/vercel\.live/)
	assert.match(CONTENT_SECURITY_POLICY, /img-src[^;]*https:\/\/vercel\.com/)
	assert.match(CONTENT_SECURITY_POLICY, /object-src 'none'/)
})

test("clicked embed delegates autoplay to the nocookie iframe", () => {
	assert.match(YOUTUBE_IFRAME_ALLOW, /\bautoplay\b/)
	assert.equal(
		youtubeNocookieEmbedUrl(videoId, true),
		"https://www.youtube-nocookie.com/embed/X7WK43rkMis?autoplay=1",
	)
})

test("video helpers build watch, embed, nocookie, and thumbnail URLs", () => {
	assert.equal(
		youtubeWatchUrl(videoId, 377),
		"https://www.youtube.com/watch?v=X7WK43rkMis&t=377s",
	)
	assert.equal(
		youtubeEmbedUrl(videoId),
		"https://www.youtube.com/embed/X7WK43rkMis",
	)
	assert.equal(
		youtubeNocookieEmbedUrl(videoId),
		"https://www.youtube-nocookie.com/embed/X7WK43rkMis",
	)
	assert.equal(
		youtubeThumbnailUrl(videoId),
		"https://i.ytimg.com/vi/X7WK43rkMis/maxresdefault.jpg",
	)
	assert.equal(
		youtubeWalkthroughCaption("PT24M37S"),
		"Watch the full 24 minute walkthrough on",
	)
	assert.equal(
		youtubeWalkthroughCaption("PT15M47S"),
		"Watch the full 15 minute walkthrough on",
	)
	assert.equal(
		youtubeWalkthroughCaption("PT14M10S"),
		"Watch the full 14 minute walkthrough on",
	)
})

test("article transcript split keeps the walkthrough out of the body", () => {
	const { body, transcript, after } = splitArticleTranscript(`Intro paragraph.

## What a P-trap actually does

The bend holds water.

## Read the transcript

Full spoken walkthrough.

## Request a free quote

Call.
`)
	assert.match(body, /What a P-trap actually does/)
	assert.doesNotMatch(body, /Full spoken walkthrough/)
	assert.doesNotMatch(body, /Request a free quote/)
	assert.equal(transcript, "Full spoken walkthrough.")
	assert.match(after ?? "", /Request a free quote/)
	assert.match(after ?? "", /Call\./)
	const parts = splitIntroAndBody(body)
	assert.equal(parts.intro, "Intro paragraph.")
	assert.match(parts.body, /What a P-trap actually does/)
})
