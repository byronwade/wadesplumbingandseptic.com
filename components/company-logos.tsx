// Existing SVGL artwork lives in static files so its paths are not repeated in
// every page's HTML and RSC payload. The surrounding link supplies the name.
// Partner wordmarks on the homepage use `.brand-logo-tile` for a quiet
// monochrome treatment.
export const companyLogos = {
	facebook: "/images/brand/social/facebook.svg",
	instagram: "/images/brand/social/instagram.svg",
} as const

export type CompanyLogoName = keyof typeof companyLogos

export type CompanyLogoProps = {
	name: CompanyLogoName
	className?: string
	alt?: string
}

export function CompanyLogo({ name, className, alt = "" }: CompanyLogoProps) {
	return (
		// Static SVGs. next/image is unoptimized here and still adds client JS.
		// eslint-disable-next-line @next/next/no-img-element
		<img
			alt={alt}
			className={className}
			decoding="async"
			height={20}
			loading="lazy"
			src={companyLogos[name]}
			width={20}
		/>
	)
}
