import { resolveVerifiedPhoto } from "@/lib/verified-photos"

export const serviceCategoryImages = {
	Plumbing: "/images/work/precision-valve-installation.webp",
	Commercial: "/images/work/commercial-plumbing-installation.webp",
	Septic: "/images/work/engineered-septic-hero.webp",
} as const

export function getServiceImage(
	category?: string,
	image?: string,
	slug?: string,
) {
	return resolveVerifiedPhoto(image, {
		category,
		slug,
		role: "hero",
	})
}
