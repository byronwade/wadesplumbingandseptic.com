// Existing SVGL artwork lives in static files so its paths are not repeated in
// every page's HTML and RSC payload. The surrounding link supplies the name.
export const companyLogos = {
	facebook: "/images/brand/social/facebook.svg",
	instagram: "/images/brand/social/instagram.svg",
	linkedin: "/images/brand/social/linkedin.svg",
} as const

export type CompanyLogoName = keyof typeof companyLogos

export type CompanyLogoProps = {
	name: CompanyLogoName
	className?: string
}

export function CompanyLogo({ name, className }: CompanyLogoProps) {
	return (
		// Static SVGs. next/image is unoptimized here and still adds client JS.
		// eslint-disable-next-line @next/next/no-img-element
		<img
			alt=""
			aria-hidden="true"
			className={className}
			decoding="async"
			height={20}
			loading="lazy"
			src={companyLogos[name]}
			width={20}
		/>
	)
}
