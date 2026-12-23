import type {
	CityServicePage,
	CityServiceSource,
} from "@/lib/city-service-pages"

const src = {
	countyPermit: {
		publisher: "Santa Cruz County Building Permits",
		title: "When is a Plumbing Permit Required?",
		href: "https://cdi.santacruzcountyca.gov/UPC/BuildingPermitsSafety/BuildingPermitsIndex/FrequentlyAskedQuestionsAboutBuildingPermits/WhenisaPlumbingPermitRequired.aspx",
	},
	sccsd: {
		publisher: "Santa Cruz County Sanitation District",
		title: "District overview",
		href: "https://cdi.santacruzcountyca.gov/PublicWorks/SewerWater/SantaCruzCountySanitationDistrict.aspx",
	},
	fog: {
		publisher: "Santa Cruz County Sanitation District",
		title: "Fats, Oil and Grease",
		href: "https://cdi.santacruzcountyca.gov/Portals/19/pdfs/Env-FOG-Fats-Oil-Grease.pdf",
	},
	flush: {
		publisher: "Santa Cruz County Sanitation District",
		title: "Think Before You Flush",
		href: "https://cdi.santacruzcountyca.gov/Portals/19/pdfs/Env-ThinkBeforeYouFlush.pdf",
	},
	lateral: {
		publisher: "Santa Cruz County Public Works",
		title: "Sewer Lateral Resources",
		href: "https://cdi.santacruzcountyca.gov/PublicWorks/SewerWater/SewerLateralResources.aspx",
	},
	epaSeptic: {
		publisher: "U.S. EPA",
		title: "How to Care for Your Septic System",
		href: "https://www.epa.gov/septic/how-care-your-septic-system",
	},
	epaSso: {
		publisher: "U.S. EPA",
		title: "Sanitary Sewer Overflow Frequent Questions",
		href: "https://www.epa.gov/npdes/sanitary-sewer-overflow-sso-frequent-questions",
	},
	medlineDrain: {
		publisher: "MedlinePlus, National Library of Medicine",
		title: "Drain opener poisoning",
		href: "https://medlineplus.gov/ency/article/002780.htm",
	},
	pumper: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Permitted Pumper Truck Companies",
		href: "https://www.scceh.com/Portals/6/Env_Health/Land%20Use/Pumper%20Documents/PumperTruckCompanies.pdf",
	},
	owtsNew: {
		publisher: "Santa Cruz County Environmental Health",
		title: "OWTS New Development",
		href: "https://scceh.com/NewHome/Programs/LandUse/OWTSNewDevelopment.aspx",
	},
	owtsRepair: {
		publisher: "Santa Cruz County Environmental Health",
		title: "OWTS Repair and Upgrades",
		href: "https://scceh.com/NewHome/Programs/LandUse/OWTSRepairUpgrades.aspx",
	},
	owtsMaintain: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Maintenance of an OWTS",
		href: "https://scceh.com/NewHome/Programs/LandUse/MaintenanceofanOWTS.aspx",
	},
	ruralSales: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Rural Real Estate Sales",
		href: "https://scceh.com/NewHome/Programs/LandUse/RuralRealEstateSales.aspx",
	},
	qualified: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Qualified Professionals",
		href: "https://scceh.com/NewHome/Programs/LandUse/QualifiedProfessionals.aspx",
	},
	siteEval: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Site Evaluation",
		href: "https://scceh.com/NewHome/Programs/LandUse/SiteEvaluation.aspx",
	},
	lamp: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Local Agency Management Program",
		href: "https://www.scceh.com/NewHome/Programs/LandUse/LocalAgencyManagementProgram.aspx",
	},
	enhanced: {
		publisher: "Santa Cruz County Environmental Health",
		title: "Enhanced Treatment System Regulations",
		href: "https://www.scceh.com/Portals/6/Env_Health/LAMP/AppDEnhancedTreatment.pdf",
	},
	owtsPolicy: {
		publisher: "California State Water Resources Control Board",
		title: "Onsite Wastewater Treatment Systems (OWTS) Policy",
		href: "https://www.waterboards.ca.gov/water_issues/programs/owts/owts_policy.html",
	},
	hsc19211: {
		publisher: "California Health and Safety Code",
		title: "section 19211",
		href: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=19211.",
	},
	cpc507: {
		publisher: "2025 California Plumbing Code (Title 24, Part 5)",
		title: "section 507.2 Seismic Provisions",
		href: "https://gocodebook.com/library/us/ca/ca-plumbing-code/chapter-5-water-heaters/507.2-seismic-provisions",
	},
	cpc608: {
		publisher: "2025 California Plumbing Code (Title 24, Part 5)",
		title: "section 608.3 Expansion Tanks",
		href: "https://gocodebook.com/library/us/ca/ca-plumbing-code/chapter-6-water-supply-and-distribution/608.3-expansion-tanks-and-combination-temperature-and-pressure-relief-valves",
	},
	doeTankless: {
		publisher: "U.S. Department of Energy, Building America",
		title: "Measure Guideline: Transitioning to a Tankless Water Heater",
		href: "https://www1.eere.energy.gov/buildings/publications/pdfs/building_america/measure_guide_tanklesswh.pdf",
	},
	scBuilding: {
		publisher: "City of Santa Cruz",
		title: "Building & Safety",
		href: "https://www.santacruzca.gov/Government/City-Departments/Community-Development/Building-Safety",
	},
	scWater: {
		publisher: "City of Santa Cruz",
		title: "Water Department",
		href: "https://www.santacruzca.gov/Government/City-Departments/Water-Department",
	},
	scWaterFaq: {
		publisher: "City of Santa Cruz",
		title: "Water Quality FAQs",
		href: "https://www.santacruzca.gov/Government/City-Departments/Water-Department/Your-Water/Water-Quality/Water-Quality-FAQs",
	},
	scSewer: {
		publisher: "City of Santa Cruz",
		title: "City Sanitary Sewer System",
		href: "https://www.santacruzca.gov/Government/City-Departments/Public-Works/Wastewater/City-Sanitary-Sewer-System",
	},
	scLateral: {
		publisher: "City of Santa Cruz",
		title: "Sewer Lateral Ordinance",
		href: "https://www.santacruzca.gov/Government/City-Departments/Public-Works/Wastewater/Sewer-Lateral-Ordinance",
	},
	sqcMaps: {
		publisher: "Soquel Creek Water District",
		title: "Facts, Figures & Maps",
		href: "https://www.soquelcreekwater.org/242/Facts-Figures-Maps",
	},
	sqcHard: {
		publisher: "Soquel Creek Water District",
		title: "Water Hardness",
		href: "https://www.soquelcreekwater.org/238/Water-Hardness",
	},
	sqcWaste: {
		publisher: "Soquel Creek Water District",
		title: "Rules of Water Waste",
		href: "https://www.soquelcreekwater.org/187/Rules-of-Water-Waste",
	},
	gpAppL: {
		publisher: "County of Santa Cruz",
		title: "General Plan Appendix L, Public Service Providers",
		href: "https://www.cdi.santacruzcountyca.gov/Portals/35/CDI/Planning/Policy/GeneralPlanTownPlans/General%20Plan%20Appendices/GP_AppL_%20PublicServiceProviders_FINAL.pdf",
	},
	capitolaBuilding: {
		publisher: "City of Capitola",
		title: "Building Permit and Applications",
		href: "https://www.cityofcapitola.gov/355/Building-Permit-and-Applications",
	},
	svBuilding: {
		publisher: "City of Scotts Valley",
		title: "Building Department",
		href: "https://www.scottsvalley.gov/208/Building-Department",
	},
	svwd: {
		publisher: "Scotts Valley Water District",
		title: "About",
		href: "https://www.svwd.org/About",
	},
	watBuilding: {
		publisher: "City of Watsonville",
		title: "Building Division",
		href: "https://www.watsonville.gov/150/Building-Division",
	},
	watWater: {
		publisher: "City of Watsonville",
		title: "Water Division",
		href: "https://www.watsonville.gov/714/Water-Division",
	},
	watSewer: {
		publisher: "City of Watsonville",
		title: "Sewer",
		href: "https://www.watsonville.gov/816/Sewer",
	},
	davenportCsd: {
		publisher: "Davenport County Sanitation District",
		title: "District overview",
		href: "https://cdi.santacruzcountyca.gov/PublicWorks/SewerWater/DavenportCountySanitationDistrict.aspx",
	},
	epaLeak: {
		publisher: "U.S. EPA WaterSense",
		title: "Fix a Leak Week",
		href: "https://www.epa.gov/watersense/fix-leak-week",
	},
	epaMold: {
		publisher: "U.S. EPA",
		title: "A Brief Guide to Mold, Moisture and Your Home",
		href: "https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home",
	},
	slvwdRules: {
		publisher: "San Lorenzo Valley Water District",
		title: "Rules and Regulations",
		href: "https://www.slvwd.com/DocumentCenter/View/1875/Rules-and-Regulations-PDF",
	},
	slvwdAbout: {
		publisher: "San Lorenzo Valley Water District",
		title: "About Us",
		href: "https://www.slvwd.com/169/About-Us",
	},
	slvwdHistory: {
		publisher: "San Lorenzo Valley Water District",
		title: "History",
		href: "https://www.slvwd.com/175/History",
	},
	csa07: {
		publisher: "County of Santa Cruz Public Works",
		title: "CSA 07 Boulder Creek Sanitation",
		href: "https://cdi.santacruzcountyca.gov/PublicWorks/SewerWater/CSA07-BoulderCreekSanitation.aspx",
	},
	deirUtilities: {
		publisher: "County of Santa Cruz",
		title:
			"Sustainability Update Draft EIR, 4.16 Utilities and Service Systems",
		href: "https://cdi.santacruzcountyca.gov/Portals/35/CDI/UnifiedPermitCenter/Get%20Involved/CEQA/Sustainability%20Update%20Draft%20EIR/4.16_Utilities%20DEIR.pdf",
	},
	usa811: {
		publisher: "USA North 811",
		title: "Every Dig. Every Time.",
		href: "https://www.usanorth811.org/",
	},
} as const satisfies Record<string, CityServiceSource>

const drainGuides = [
	{
		title: "Hydro jetting versus snaking",
		href: "/compare/hydro-jetting-vs-snaking",
	},
	{
		title: "Slow drains in Santa Cruz County",
		href: "/slow-drains-solutions-santa-cruz",
	},
	{
		title: "Why does my sink smell like sewer?",
		href: "/why-does-my-sink-smell-like-sewer",
	},
]

const heaterGuides = [
	{
		title: "Repair versus replace a water heater",
		href: "/compare/repair-vs-replace-water-heater",
	},
	{
		title: "Tank versus tankless water heater",
		href: "/compare/tank-vs-tankless-water-heater",
	},
	{
		title: "Tankless water heater installation",
		href: "/service-offerings/tankless-water-heater-installation",
	},
]

const septicInspectGuides = [
	{
		title: "Septic inspection at sale",
		href: "/santa-cruz-septic-inspection-at-sale",
	},
	{
		title: "Adding an ADU on a Santa Cruz County septic",
		href: "/adding-adu-bedroom-septic-santa-cruz",
	},
]

const engineeredGuides = [
	{
		title: "Conventional versus engineered septic",
		href: "/compare/conventional-vs-engineered-septic",
	},
	{
		title: "Failed septic and engineered replacement",
		href: "/failed-septic-engineered-replacement-santa-cruz",
	},
]

const septicCareGuides = [
	{
		title: "Septic inspection at sale",
		href: "/santa-cruz-septic-inspection-at-sale",
	},
	{
		title: "Septic trouble signs",
		href: "/septic-trouble-signs-santa-cruz",
	},
]

/**
 * Deep-refresh fields for all 25 city × service pages: unique localDetail,
 * localHeading, Sources, related guides, and complete meta descriptions.
 */
export const cityServiceRefresh: Record<string, Partial<CityServicePage>> = {
	"aptos/hydro-jetting": {
		localAngle:
			"Aptos and Rio Del Mar area lines collect grease and roots under mature landscaping. Hydro jetting is often the right step after camera confirmation, especially when snaking only buys a few weeks. Soquel Creek Water District lists Aptos in its published service area. The Santa Cruz County Sanitation District collects sewer from portions of Aptos.",
		localHeading: "County laterals, grease rules, and when jetting is enough",
		localDetail: `Aptos is unincorporated, so plumbing permits go through Santa Cruz County Building Permits, not a city building department. County Building Permits says a plumbing permit is required when plumbing, gas or drainage piping, a fixture, or water heating or treatment equipment is installed, altered, repaired, or replaced, unless an exemption applies. Clearing a clog through an existing cleanout is not a pipe replacement. If the camera shows a broken, offset, or collapsed line, that work is a different job and may need a permit. We pull the permit for the piping work we do.

County Public Works says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet, and its Think Before You Flush flyer says so-called flushable wipes do not dissolve. Jetting can cut grease and root hair in a pipe that is still intact. Roots got in through a crack or joint, and they tend to come back until that opening is repaired. See [hydro jetting versus snaking](/compare/hydro-jetting-vs-snaking) and county-wide [hydro jetting](/service-offerings/hydro-jetting). A large share of Aptos, especially toward Aptos Hills and Larkin Valley, still relies on onsite wastewater. Jetting cleans pipes. Emptying a septic tank is done by a county registered liquid waste hauler. Wade's does not pump tanks.`,
		permitNote:
			"Santa Cruz County Building Permits reviews plumbing work in unincorporated Aptos. County Public Works Sewer Lateral Resources applies on Santa Cruz County Sanitation District lots. Remaining tanks use Santa Cruz County Environmental Health.",
		faq: [
			{
				question:
					"When is hydro jetting the right call in Aptos instead of snaking?",
				answer:
					"When a cable pass opens a hole through grease, scale, or root hair and the clog returns in weeks, jetting can clean the pipe wall if the camera shows the line is still intact. If the camera shows a break, offset, or collapse, the next step is repair or [trenchless sewer line replacement](/service-offerings/trenchless-sewer-line-replacement), not another cleaning.",
			},
			{
				question:
					"Who owns the sewer lateral on an Aptos sanitation-district lot?",
				answer:
					"The property owner. County Public Works Sewer Lateral Resources says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Wade's cameras and clears owner laterals. We do not operate the public main.",
			},
			{
				question: "Does hydro jetting include septic tank pumping in Aptos?",
				answer:
					"No. Jetting cleans pipes, including the house-to-tank run when that pipe is blocked. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks. If several fixtures are slow on a septic property, we will say whether the next look should be a [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment).",
			},
		],
		sources: [
			src.countyPermit,
			src.fog,
			src.flush,
			src.lateral,
			src.sccsd,
			src.sqcMaps,
			src.epaSso,
			src.pumper,
		],
		metaDescription:
			"Hydro jetting for Aptos laterals in Santa Cruz County when grease and roots return after snaking. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"rio-del-mar/drain-cleaning": {
		localAngle:
			"Rio Del Mar's coastal bluff and village streets combine vacation rentals with full-time homes. Drain calls often follow weekend turnover when grease and wipes hit older lines harder than weekday use. Soquel Creek Water District lists Rio Del Mar in its published service area. Sewer exists along parts of the coastal corridor through the Santa Cruz County Sanitation District.",
		localHeading: "Beach-flat sewer, bluff septic, and coastal drain load",
		localDetail: `Rio Del Mar is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. County Building Permits says a plumbing permit is required when piping, fixtures, or water-heating equipment is installed, altered, repaired, or replaced, unless an exemption applies. Clearing a clog through an existing fixture or cleanout is not a pipe replacement. We pull the permit for the piping work we do.

Soquel Creek Water District classifies its groundwater as hard to very hard. In the Aptos and Rio Del Mar band (about State Park Drive to Mar Monte Avenue) the district's published hardness range is about 150 to 200 ppm. Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet, and its Think Before You Flush flyer says so-called flushable wipes do not dissolve. Inland and bluff lots that missed the coastal sewer main still use Santa Cruz County Environmental Health for septic permits. Several slow fixtures on a septic property can mean a tank or field that is not taking water, not only a clog. Wade's does not pump tanks. See [drain cleaning](/service-offerings/drain-cleaning) and [hydro jetting versus snaking](/compare/hydro-jetting-vs-snaking).`,
		permitNote:
			"Unincorporated Rio Del Mar uses Santa Cruz County Building Permits. County sanitation lots follow County Public Works Sewer Lateral Resources. Remaining tanks use County Environmental Health.",
		faq: [
			{
				question:
					"Why do Rio Del Mar drains clog after a weekend rental turnover?",
				answer:
					"Grease from cooking and wipes that do not belong in the toilet load older laterals harder than weekday use. Santa Cruz County Sanitation District says never pour fats, oils, or grease down a sink or toilet, and that so-called flushable wipes do not dissolve. We clear the stoppage and camera the line when the clog returns.",
			},
			{
				question: "Is my Rio Del Mar home on sewer or septic?",
				answer:
					"Sewer exists along parts of the coastal corridor through the Santa Cruz County Sanitation District. Inland and bluff lots that missed that main still use onsite wastewater permitted through County Environmental Health. A beach-flat neighbor on sewer does not mean your lot is sewered. We can help clarify before you budget a remodel.",
			},
			{
				question: "Does drain cleaning include septic pumping in Rio Del Mar?",
				answer:
					"No. Drain cleaning is house plumbing and the building sewer. Wade's does not pump tanks. If several fixtures are slow on a septic property, we will say whether the next look should be a [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment).",
			},
		],
		sources: [
			src.countyPermit,
			src.fog,
			src.flush,
			src.sccsd,
			src.lateral,
			src.sqcMaps,
			src.sqcHard,
			src.epaSeptic,
		],
		metaDescription:
			"Drain cleaning for Rio Del Mar beach and bluff homes, including rental-weekend clogs. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"davenport/leak-detection": {
		localAngle:
			"Davenport and north coast properties deal with wind, salt, and long supply runs from meters or wells. Hidden leaks waste scarce water and can undermine older foundations if they go unnoticed under decks or crawlspaces. County Public Works says Santa Cruz County provides treated drinking water and recycled water only in the Davenport area.",
		localHeading: "DCSD water, salt air, and owner-side leaks",
		localDetail: `Davenport is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. County Building Permits says a plumbing permit is required when piping, fixtures, or water-heating equipment is installed, altered, repaired, or replaced, unless an exemption applies. Repairing a hidden leak that requires opening or replacing piping can need a permit. We pull the permit for the work we do.

Inside the Davenport County Sanitation District, County Public Works provides treated drinking water and sewage collection to the town of Davenport. The district page says it does not serve Santa Cruz, Watsonville, or Scotts Valley city limits, or unincorporated parcels outside its boundaries. Confirm the name on your bill. EPA WaterSense notes that household leaks waste water and that finding them starts with the meter or a dye test, then chasing the wet spot. EPA also says the key to mold control is moisture control, and that wet materials dried soon after a leak usually will not grow mold. Cleaning mold without stopping the leak is not a fix. Bluff lots outside the district still use wells and septic. This page is plumbing supply and waste leaks in the house and yard, not tank pumping. Wade's does not pump tanks. See [leak detection](/service-offerings/leak-detection).`,
		permitNote:
			"Unincorporated Davenport uses Santa Cruz County Building Permits. Davenport County Sanitation District water and sewer stop at the district boundary. Outside that boundary, confirm the name on your bill and whether the parcel is on a well and septic.",
		faq: [
			{
				question:
					"How do I tell a plumbing leak from wind-driven rain in Davenport?",
				answer:
					"A plumbing leak often shows up as unexplained high water use, a meter that still moves when fixtures are off, or a wet spot that stays after the weather dries. Wind-driven rain can wet a crawlspace without a pipe failure. We start with the meter or well use, then trace the wet area. EPA WaterSense describes that meter-first path for finding household leaks.",
			},
			{
				question: "Who owns the pipe from the Davenport meter to the house?",
				answer:
					"Inside the Davenport County Sanitation District, County Public Works provides treated drinking water to the town. Confirm the name on your bill. Leaks on the house side of the meter are a plumbing job. We find and repair owner-side leaks. We do not operate the public main.",
			},
			{
				question: "Does leak detection include septic leaks or tank pumping?",
				answer:
					"No. This page is plumbing supply and waste leaks in the house and yard. For tank and drainfield problems, see [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment). Wade's does not pump tanks.",
			},
		],
		sources: [
			src.countyPermit,
			src.davenportCsd,
			src.epaLeak,
			src.epaMold,
			src.owtsNew,
			src.sccsd,
		],
		metaDescription:
			"Leak detection for Davenport homes with salt air, long supply runs, and DCSD or well service. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			{
				title: "Slab leak signs in Santa Cruz County",
				href: "/slab-leak-signs-santa-cruz-homes",
			},
		],
	},
	"live-oak/drain-cleaning": {
		localAngle:
			"Live Oak's mid-century housing stock often has original laterals under driveways and mature trees. We clear the clog and tell you if camera evidence points to a repair before you pay for repeated service calls. Live Oak is unincorporated Santa Cruz County. The Santa Cruz County Sanitation District provides collection for Live Oak and sends that flow to the City of Santa Cruz plant at Neary Lagoon.",
		localHeading: "County permits, mixed water bills, SCCSD laterals",
		localDetail: `Plumbing permits in Live Oak go through Santa Cruz County Building Permits, not City of Santa Cruz Building & Safety and not City of Capitola Building. County Building Permits says a plumbing permit is required when piping, fixtures, or water-heating equipment is installed, altered, repaired, or replaced, unless an exemption applies. Clearing a clog through an existing cleanout is not a pipe replacement.

County General Plan Appendix L lists City of Santa Cruz Water for Live Oak and also lists Soquel Creek Water District in a Soquel, Live Oak, Aptos, and Capitola grouping. Soquel Creek's own published Facts, Figures & Maps list does not include Live Oak. Confirm the name on your bill. County Public Works says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet. Unincorporated Live Oak parcels that stayed on septic keep using onsite wastewater until the owner connects, if a main is even available. Wade's does not pump tanks. See [drain cleaning](/service-offerings/drain-cleaning) and [sewer line inspection](/service-offerings/sewer-line-inspection).`,
		permitNote:
			"Unincorporated Live Oak uses Santa Cruz County Building Permits. Confirm the water agency on your bill. County sanitation lots follow County Public Works Sewer Lateral Resources. Remaining tanks use County Environmental Health.",
		faq: [
			{
				question: "Who issues a plumbing permit for drain work in Live Oak?",
				answer:
					"Santa Cruz County Building Permits. Live Oak is unincorporated, so City of Santa Cruz Building & Safety and City of Capitola Building do not issue the permit. Clearing a clog through an existing cleanout is not a pipe replacement. If the camera shows a broken line that has to be repaired or replaced, that work is a different job and may need a permit. We pull the permit for the piping work we do.",
			},
			{
				question:
					"Who owns the sewer lateral on a Live Oak sanitation-district lot?",
				answer:
					"The property owner. County Public Works Sewer Lateral Resources says owners in county sanitation service areas are responsible for the lateral from the building to the public main, including a video inspection at escrow or sale. Wade's cameras and clears owner laterals. We do not operate the public main.",
			},
			{
				question: "Could a Live Oak backup be a remaining septic system?",
				answer:
					"Yes. A sewered neighbor does not mean your lot is sewered. Remaining tanks use Santa Cruz County Environmental Health. If several fixtures are slow and the yard stays wet, the next look may be a [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment), not another cable pass. Wade's does not pump tanks.",
			},
		],
		sources: [
			src.countyPermit,
			src.sccsd,
			src.lateral,
			src.fog,
			src.flush,
			src.gpAppL,
			src.sqcMaps,
			src.epaSso,
		],
		metaDescription:
			"Drain cleaning for unincorporated Live Oak homes on county sewer or remaining septic. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"capitola/drain-cleaning": {
		localAngle:
			"Capitola's older beach-adjacent housing and village density mean short laterals, shared cleanouts, and grease from frequent entertaining. Quick clearing matters, but so does knowing when the pipe itself is the problem. The city's building page says Capitola uses a one-permit system. The Santa Cruz County Sanitation District provides collection for the City of Capitola.",
		localHeading: "City building permit, Soquel Creek water, SCCSD sewer",
		localDetail: `Inside city limits, plumbing work is a City of Capitola building permit. The city's building page says Capitola uses a one-permit system: the building permit includes building, mechanical, plumbing, and site drainage. We pull the permit for the work we do. Clearing a clog through an existing fixture or cleanout is not a pipe replacement.

Drinking water for much of Capitola is Soquel Creek Water District. The district's published list includes portions of Capitola along with Aptos, Rio Del Mar, and Soquel. On the district's hardness map, the Capitola and Soquel band from 41st Avenue to Park Avenue is listed at about 150 to 370 ppm. County Public Works says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet, which matches Village restaurant and mixed-use kitchens. A few remaining parcels on the city edge still use onsite wastewater through County Environmental Health. Wade's does not pump tanks. See [drain cleaning](/service-offerings/drain-cleaning) and [commercial drain cleaning](/service-offerings/commercial-drain-cleaning).`,
		permitNote:
			"City of Capitola Building issues a one-permit packet that includes plumbing. County sanitation lots follow County Public Works Sewer Lateral Resources. Remaining edge parcels on septic use County Environmental Health.",
		faq: [
			{
				question: "Who issues the plumbing permit for drain work in Capitola?",
				answer:
					"City of Capitola Building, inside city limits. The city uses a one-permit system that includes plumbing. Clearing a clog through an existing cleanout is not a pipe replacement. If the camera shows a broken line that has to be repaired or replaced, that work is a different job and may need a permit. We pull the permit for the piping work we do.",
			},
			{
				question: "Who owns a Capitola Village sewer lateral?",
				answer:
					"The property owner. Capitola sewer collection is the Santa Cruz County Sanitation District. County Public Works Sewer Lateral Resources says owners are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. HOA or mixed-use buildings can share a line. We document what we find so the owner and the board can see which side of the cleanout is involved.",
			},
			{
				question: "Does Capitola drain cleaning include grease trap work?",
				answer:
					"House and building drains are this page. Village restaurants also use [commercial drain cleaning](/service-offerings/commercial-drain-cleaning) and [grease trap cleaning](/service-offerings/grease-trap-cleaning). Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet.",
			},
		],
		sources: [
			src.capitolaBuilding,
			src.sccsd,
			src.lateral,
			src.fog,
			src.flush,
			src.sqcMaps,
			src.sqcHard,
			src.epaSso,
		],
		metaDescription:
			"Drain cleaning for Capitola Village and 41st Avenue homes on county sewer in Santa Cruz County. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"aptos/water-heater-installation": {
		localAngle:
			"Aptos homes range from coastal bungalows to larger inland properties. We match heater capacity to real hot-water demand and handle code updates so the new unit is safe and serviceable. Aptos is unincorporated, so a plumbing permit goes through Santa Cruz County Building Permits. Soquel Creek Water District classifies its groundwater as hard to very hard.",
		localHeading: "County permit, seismic straps, and hard Soquel Creek water",
		localDetail: `County Building Permits says a plumbing permit is required to replace a water heater, and when piping, fixtures, or water-heating equipment is installed, altered, repaired, or replaced, unless an exemption applies. We pull the permit for the work we do. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. The 2025 California Plumbing Code section 608.3 requires an expansion tank or similar device on a closed water system.

Soquel Creek Water District lists Aptos in its published service area. In the Aptos and Rio Del Mar band (about State Park Drive to Mar Monte Avenue) the district's published hardness range is about 150 to 200 ppm. Hard water scale shows up on heaters, aerators, and tankless heat exchangers. That is a district water-quality fact, not a treatment sales pitch. Tankless jobs often need gas, vent, or electrical changes that a like-for-like tank swap does not. See [water heater installation](/service-offerings/water-heater-installation), [tankless installation](/service-offerings/tankless-water-heater-installation), [tank versus tankless](/compare/tank-vs-tankless-water-heater), and [repair versus replace a water heater](/compare/repair-vs-replace-water-heater).`,
		permitNote:
			"Santa Cruz County Building Permits says a plumbing permit is required to replace a water heater in unincorporated Aptos. We pull the permit for the work we do. Tank units get seismic strapping to California Health and Safety Code section 19211 and California Plumbing Code section 507.2.",
		faq: [
			{
				question: "Do I need a permit to replace a water heater in Aptos?",
				answer:
					"Yes, unless an exemption in the California Plumbing Code or County ordinance applies. Santa Cruz County Building Permits says a plumbing permit is required to replace a water heater. Aptos is unincorporated, so there is no city building department. Wade's pulls the permit for the work we do. Quotes are free.",
			},
			{
				question:
					"Does an Aptos water heater replacement include seismic strapping?",
				answer:
					"Yes, for tank units. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. Details are on the water heater installation page.",
			},
			{
				question: "Does hard water in Aptos change the heater choice?",
				answer:
					"Soquel Creek Water District classifies its groundwater as hard to very hard, and the Aptos and Rio Del Mar band is listed at about 150 to 200 ppm. Scale shows up on tanks and tankless heat exchangers. That is a water-quality fact. We size tank and tankless options for the house and tell you on site whether the gas, vent, and electrical will support a tankless retrofit.",
			},
		],
		sources: [
			src.countyPermit,
			src.hsc19211,
			src.cpc507,
			src.cpc608,
			src.sqcMaps,
			src.sqcHard,
			src.doeTankless,
		],
		metaDescription:
			"Water heater installation for Aptos homes, including county permit and seismic straps. Quotes are free. Call 831.225.4344.",
		relatedGuides: heaterGuides,
	},
	"santa-cruz/hydro-jetting": {
		localAngle:
			"When Santa Cruz main lines keep clogging after a cable snaking, hydro jetting removes grease and scale that a blade only punches through. We confirm pipe condition with a camera when the line history is unknown. Downtown, Westside, and many Eastside neighborhoods drain to the city sanitary sewer. Public Works Wastewater maintains about 160 miles of public sewer pipe and treats wastewater at the plant near Neary Lagoon.",
		localHeading: "City sewer laterals, grease, and camera-first jetting",
		localDetail: `Inside city limits, plumbing permits are a City of Santa Cruz Building & Safety job. Building & Safety administers the California Building Standards Codes as adopted by the city and issues construction permits. We pull the permit for the work we do. Clearing a clog through an existing cleanout is not a pipe replacement.

The city's sanitary sewer page is clear on the split: the property owner is responsible for the private building sewer lateral from the house to the public main, including the portion under the street and the connection at the main. The city's Sewer Lateral Ordinance page also requires a time-of-sale sewer lateral inspection by an authorized inspector. Wade's cameras owner laterals. We do not claim a place on the city's inspector list. Santa Cruz County Sanitation District grease and wipe rules still describe why kitchen lines fail: never pour fats, oils, or grease down a sink or toilet, and so-called flushable wipes do not dissolve. Remaining septic parcels toward the university and canyon roads use County Environmental Health. Jetting cleans pipes. Wade's does not pump tanks. See [hydro jetting](/service-offerings/hydro-jetting) and [Santa Cruz sewer lateral inspection at sale](/santa-cruz-sewer-lateral-inspection-at-sale).`,
		permitNote:
			"City of Santa Cruz Building & Safety issues construction permits inside city limits. The property owner is responsible for the private building sewer lateral to the public main. Time-of-sale lateral inspection rules are on the city's Sewer Lateral Ordinance page.",
		faq: [
			{
				question: "Who owns the sewer lateral in the City of Santa Cruz?",
				answer:
					"The property owner. The city's sanitary sewer page says that includes the portion under the street and the connection at the main. Wade's cameras and hydro jets owner laterals. We do not operate the public main.",
			},
			{
				question:
					"Does a Santa Cruz home sale require a sewer lateral inspection?",
				answer:
					"The city's Sewer Lateral Ordinance page requires a time-of-sale sewer lateral inspection by an authorized inspector. Wade's cameras owner laterals. We do not claim a place on the city's inspector list. See [Santa Cruz sewer lateral inspection at sale](/santa-cruz-sewer-lateral-inspection-at-sale).",
			},
			{
				question:
					"Does hydro jetting include septic tank pumping in Santa Cruz?",
				answer:
					"No. Jetting cleans pipes. Emptying a tank is done by a county registered liquid waste hauler. Remaining septic parcels use Santa Cruz County Environmental Health. Wade's does not pump tanks.",
			},
		],
		sources: [
			src.scBuilding,
			src.scSewer,
			src.scLateral,
			src.fog,
			src.flush,
			src.epaSso,
			src.pumper,
		],
		metaDescription:
			"Hydro jetting for Santa Cruz city laterals when grease and scale return after snaking. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			...drainGuides,
			{
				title: "Santa Cruz sewer lateral inspection at sale",
				href: "/santa-cruz-sewer-lateral-inspection-at-sale",
			},
		],
	},
	"santa-cruz/drain-cleaning": {
		localAngle:
			"Santa Cruz neighborhoods mix older cast-iron laterals near the ocean with newer ABS in hillside tracts. Salt air, restaurant grease downtown, and tree roots in Westside and Seabright yards show up as repeat slow drains if you only snake and never camera. Most of the city core drains to the city sanitary sewer. Remaining septic parcels toward the university still use County Environmental Health.",
		localHeading: "City Building & Safety, owner laterals, and grease rules",
		localDetail: `Inside city limits, plumbing permits are a City of Santa Cruz Building & Safety job, not a county building permit. We pull the permit for the work we do. Clearing a clog through an existing fixture or cleanout is not a pipe replacement. If the camera shows a broken line, that work is a different job and may need a permit.

The city's sanitary sewer page says the property owner is responsible for the private building sewer lateral from the house to the public main, including the portion under the street. A backup that hits one house, not the block, often starts in that lateral. The city's Sewer Lateral Ordinance page requires a time-of-sale sewer lateral inspection by an authorized inspector. Santa Cruz County Sanitation District tells residents never to pour fats, oils, or grease down a sink or toilet, and that so-called flushable wipes do not dissolve. EPA's sanitary sewer overflow FAQ lists fats, oils, grease, and household products marked flushable among materials that can block sewers. See [drain cleaning](/service-offerings/drain-cleaning) and [hydro jetting versus snaking](/compare/hydro-jetting-vs-snaking). Wade's does not pump tanks.`,
		permitNote:
			"City of Santa Cruz Building & Safety issues construction permits inside city limits. Owner laterals follow the city's sanitary sewer page and Sewer Lateral Ordinance. Remaining septic parcels use County Environmental Health.",
		faq: [
			{
				question: "Who issues a plumbing permit for drain work in Santa Cruz?",
				answer:
					"City of Santa Cruz Building & Safety, inside city limits. County building rules apply in unincorporated areas, not inside the city. Clearing a clog through an existing cleanout is not a pipe replacement. We pull the permit for the piping work we do.",
			},
			{
				question:
					"Why does a Santa Cruz backup hit one house and not the block?",
				answer:
					"The city's sanitary sewer page says the owner is responsible for the private building sewer lateral to the public main. A clog or break in that lateral often shows up in one house. A problem in the public main is a City Public Works job. We diagnose which side of the cleanout is involved before anyone opens a street.",
			},
			{
				question: "Does Santa Cruz drain cleaning include septic pumping?",
				answer:
					"No. Drain cleaning is house plumbing and the building sewer. Remaining septic parcels toward the university and canyon roads use County Environmental Health. Wade's does not pump tanks. If several fixtures are slow on a remaining tank, the next look may be a [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment).",
			},
		],
		sources: [
			src.scBuilding,
			src.scSewer,
			src.scLateral,
			src.fog,
			src.flush,
			src.epaSso,
			src.medlineDrain,
		],
		metaDescription:
			"Drain cleaning for Santa Cruz homes on city sewer, from Westside laterals to downtown grease. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"scotts-valley/drain-cleaning": {
		localAngle:
			"Scotts Valley's mix of HOA tracts and wooded lots means roots and builder-grade laterals show up as slow showers upstairs while kitchen lines still drain. We isolate the branch vs main before recommending jetting or repair. Much of the Scotts Valley core connects to city sewer. Hillside lots on the city edge that stay on septic are permitted through County Environmental Health.",
		localHeading:
			"City building, two water districts, sewer and remaining septic",
		localDetail: `Inside city limits, plumbing permits are a City of Scotts Valley Building Department job. Applications go through the city's permit portal. The city is separate from the water district. We pull the permit for the work we do.

Most addresses are Scotts Valley Water District customers. SVWD says it serves about 10,700 people through 4,200 connections across about six square miles, including most of the city and a portion of unincorporated land north of town. Notable exceptions inside city limits, mainly south of Mount Hermon Road (Pasatiempo Pines, Manana Woods, Vista Del Lago, and Spring Lakes Mobile Home Parks), are San Lorenzo Valley Water District accounts. Confirm the name on your bill. The Santa Cruz County Sanitation District notes that treated wastewater from the City of Scotts Valley shares the ocean outfall used by the City of Santa Cruz plant at Neary Lagoon. Santa Cruz County Sanitation District also tells residents never to pour fats, oils, or grease down a sink or toilet. Parcels toward Mount Hermon and Pasatiempo may still use septic. Wade's does not pump tanks. See [drain cleaning](/service-offerings/drain-cleaning).`,
		permitNote:
			"City of Scotts Valley Building Department issues plumbing permits inside city limits. Unincorporated parcels use Santa Cruz County Building Permits. Remaining hillside septic lots use County Environmental Health.",
		faq: [
			{
				question:
					"Who issues a plumbing permit for drain work in Scotts Valley?",
				answer:
					"City of Scotts Valley Building Department, inside city limits. The water district is a separate agency. Unincorporated parcels use Santa Cruz County Building Permits. Clearing a clog through an existing cleanout is not a pipe replacement. We pull the permit for the piping work we do.",
			},
			{
				question: "Is my Scotts Valley home on sewer or septic?",
				answer:
					"Much of the core connects to city sewer, especially around the commercial corridor and established subdivisions. Parcels bordering open space toward Pasatiempo, the north end of town, or roads climbing toward Mount Hermon may still use septic tanks and drainfields permitted through County Environmental Health. If several fixtures are slow on a remaining tank, the next look may be a [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment). Wade's does not pump tanks.",
			},
			{
				question:
					"Why does an upstairs Scotts Valley shower back up while the kitchen still drains?",
				answer:
					"That pattern often means a branch clog or a shared stack, not the whole main. Roots at the property-line lateral can also slow the lowest fixtures first. We isolate branch versus main, then snake, jet, or camera. HOA tracts may have rules for exterior cleanout access.",
			},
		],
		sources: [
			src.svBuilding,
			src.svwd,
			src.sccsd,
			src.fog,
			src.flush,
			src.epaSso,
			src.owtsNew,
		],
		metaDescription:
			"Drain cleaning for Scotts Valley homes on city sewer or remaining hillside septic. Quotes are free. Call 831.225.4344 for service.",
		relatedGuides: drainGuides,
	},
	"lompico/septic-tank-inspection-and-assessment": {
		localAngle:
			"Lompico's remote canyon setting means systems are often older, under-documented, and reached by narrow roads. A good inspection here saves a buyer from discovering a failed field after close of escrow. There is no city sewer main at the corner. San Lorenzo Valley Water District lists Lompico in its published service area. Wastewater stays on the tank and drainfield.",
		localHeading: "County sale reports, SLVWD water, and canyon access",
		localDetail: `Lompico is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits and major repairs go through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from your engineer or another qualified professional. Wade's inspects, and installs to the permitted plan when construction is the next step.

Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's does not pump tanks. SLVWD's 2025 Urban Water Management Plan says the former Lompico County Water District service area was annexed into the San Lorenzo Valley system on June 1, 2016. A water-district merger does not move wastewater onto a sewer main. See [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment) and [septic inspection at sale](/santa-cruz-septic-inspection-at-sale).`,
		permitNote:
			"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. Lid, riser, filter and pump fixes are minor maintenance and do not need a county permit. A failing tank or field must be repaired under a permit from County Environmental Health.",
		faq: [
			{
				question: "What septic paperwork is needed to sell a Lompico home?",
				answer:
					"Since July 1, 2023, the seller needs a septic tank inspection report and a disclosure form signed by seller and buyer before close of escrow. The pumping report must be less than 12 months old and include a flow test of the leach field using at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks. We inspect the tank, filter, and lids and document what we find.",
			},
			{
				question: "Does a Lompico septic inspection include pumping?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's does not pump tanks. If levels say the tank is due, we say so and you book a hauler. Narrow roads and staging matter for that truck, not only for our inspection visit.",
			},
			{
				question: "Is Lompico on sewer after the water district merger?",
				answer:
					"No. San Lorenzo Valley Water District annexed the former Lompico County Water District service area on June 1, 2016. That merger is drinking water. The Santa Cruz County Sanitation District collects sewer for Live Oak, Capitola, and portions of Aptos and Soquel. Lompico is not on that list. Wastewater stays on the tank and drainfield permitted through County Environmental Health.",
			},
		],
		sources: [
			src.ruralSales,
			src.owtsNew,
			src.owtsMaintain,
			src.pumper,
			src.epaSeptic,
			src.sccsd,
			src.countyPermit,
		],
		metaDescription:
			"Septic tank inspection for Lompico canyon homes in Santa Cruz County. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: septicInspectGuides,
	},
	"watsonville/drain-cleaning": {
		localAngle:
			"Watsonville's agricultural edges and older downtown laterals see silt, grease, and root problems that differ from beachside Santa Cruz. We clear the stoppage and tell you if the line needs repair, not another temporary cable pass. Central Watsonville and many in-town subdivisions connect to city sewer. The city's own sewer page tells residents that kitchen grease is a leading cause of blockages in residential sewer lines.",
		localHeading: "City Building Division, city sewer, and valley septics",
		localDetail: `Inside Watsonville city limits, plumbing permits are a City of Watsonville Building Division job. The Building Division reviews construction plans for Building and Fire Code compliance and inspects during construction. We pull the permit for the work we do. Clearing a clog through an existing cleanout is not a pipe replacement.

Drinking water is the City of Watsonville Water Division. The city says it serves Watsonville and parts of unincorporated Santa Cruz County through a regional system of 190 miles of pipelines, 14 wells, 8 reservoirs, and the Corralitos Filtration Plant. Confirm the name on your bill if you live outside city limits. The Wastewater Division treats flows for the City of Watsonville and neighboring sanitation districts (Pajaro, Freedom, and Salsipuedes) at the city plant. The city's sewer page asks residents to call city customer service for a blockage in a city-maintained main. Owner laterals are a plumbing job. Toward Amesti, Interlaken, or the hills above Corralitos, onsite wastewater dominates and uses County Environmental Health. Wade's does not pump tanks. See [drain cleaning](/service-offerings/drain-cleaning).`,
		permitNote:
			"City of Watsonville Building Division issues plumbing permits inside city limits. Unincorporated parcels use Santa Cruz County Building Permits. The city's sewer page asks residents to call city customer service for a blockage in a city-maintained main.",
		faq: [
			{
				question: "Who issues a plumbing permit for drain work in Watsonville?",
				answer:
					"City of Watsonville Building Division, inside city limits. Unincorporated parcels use Santa Cruz County Building Permits. Clearing a clog through an existing cleanout is not a pipe replacement. We pull the permit for the piping work we do.",
			},
			{
				question:
					"How do I tell a house-line clog from a city main backup in Watsonville?",
				answer:
					"The city's sewer page asks residents to call city customer service for a blockage in a city-maintained main. Owner laterals are a plumbing job. We diagnose whether the backup is in the house line or the public main before anyone opens a street. Kitchen grease is a leading cause of blockages in residential sewer lines, per the city's sewer page.",
			},
			{
				question: "Does Watsonville drain cleaning include septic pumping?",
				answer:
					"No. Central Watsonville is mostly city sewer. Rural and ag-adjacent parcels outside city sewer use County Environmental Health. Drain cleaning is house plumbing and the building sewer. Wade's does not pump tanks.",
			},
		],
		sources: [
			src.watBuilding,
			src.watWater,
			src.watSewer,
			src.fog,
			src.flush,
			src.epaSso,
			src.owtsNew,
		],
		metaDescription:
			"Drain cleaning for Watsonville homes on city sewer or remaining Pajaro Valley septic. Quotes are free. Call 831.225.4344.",
		relatedGuides: drainGuides,
	},
	"scotts-valley/water-heater-installation": {
		localAngle:
			"Many Scotts Valley homes have garage installs with tight clearances and seismic requirements. We replace failed tanks cleanly and discuss tankless only when gas, venting, and electrical really support it. Inside city limits, plumbing permits are a City of Scotts Valley Building Department job. Most addresses are Scotts Valley Water District customers.",
		localHeading: "City permit, seismic straps, and garage installs",
		localDetail: `City of Scotts Valley Building Department issues construction permits inside city limits. Applications go through the city's permit portal. Unincorporated parcels use Santa Cruz County Building Permits, which says a plumbing permit is required to replace a water heater. We pull the permit for the work we do. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. The 2025 California Plumbing Code section 608.3 requires an expansion tank or similar device on a closed water system.

Most addresses are Scotts Valley Water District customers. SVWD says exceptions inside city limits, mainly south of Mount Hermon Road (Pasatiempo Pines, Manana Woods, Vista Del Lago, and Spring Lakes Mobile Home Parks), are San Lorenzo Valley Water District accounts. Confirm the name on your bill. Inland Scotts Valley sees colder overnight lows than the coast, which is why garage and crawlspace lines and the heater itself need to be placed and strapped so they stay serviceable. Tankless jobs often need gas, vent, or electrical changes that a like-for-like tank swap does not. See [water heater installation](/service-offerings/water-heater-installation), [tank versus tankless](/compare/tank-vs-tankless-water-heater), and [repair versus replace a water heater](/compare/repair-vs-replace-water-heater).`,
		permitNote:
			"City of Scotts Valley Building Department issues the plumbing permit inside city limits. Unincorporated parcels use Santa Cruz County Building Permits. Tank units get seismic strapping to California Health and Safety Code section 19211 and California Plumbing Code section 507.2.",
		faq: [
			{
				question:
					"Do I need a permit to replace a water heater in Scotts Valley?",
				answer:
					"Yes, inside city limits through the City of Scotts Valley Building Department. Unincorporated parcels use Santa Cruz County Building Permits, which says a plumbing permit is required to replace a water heater. Wade's pulls the permit for the work we do. Quotes are free.",
			},
			{
				question:
					"Does a Scotts Valley water heater replacement include seismic strapping?",
				answer:
					"Yes, for tank units. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion.",
			},
			{
				question:
					"When does a Scotts Valley garage tankless retrofit make sense?",
				answer:
					"When gas, venting, and electrical really support it. Tankless jobs often need changes that a like-for-like tank swap does not. The U.S. Department of Energy Building America tankless guideline covers those transition issues. We will say so on site rather than forcing a tankless sale.",
			},
		],
		sources: [
			src.svBuilding,
			src.svwd,
			src.countyPermit,
			src.hsc19211,
			src.cpc507,
			src.cpc608,
			src.doeTankless,
		],
		metaDescription:
			"Water heater installation for Scotts Valley garage tanks, including city permit and seismic straps. Quotes are free. Call 831.225.4344.",
		relatedGuides: heaterGuides,
	},
	"zayante/septic-tank-inspection-and-assessment": {
		localAngle:
			"Zayante's winding canyon roads hide older septic systems on irregular lots. Inspections here check for tank integrity, pump function where present, and whether the field is accepting water after wet winters. San Lorenzo Valley Water District lists Zayante in its published service area. The Santa Cruz County Sanitation District does not collect sewer here.",
		localHeading:
			"County sale inspection, SLVWD Olympia wells, and canyon tanks",
		localDetail: `Zayante is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from your engineer or another qualified professional. Wade's inspects. Wade's does not pump tanks.

Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. SLVWD's 2025 Consumer Confidence Report places the Olympia wellfield in the Zayante area. Those wells produce water with a higher mineral content, primarily iron, manganese, and carbonate hardness. Confirm the name on your bill. Some parcels still use a private well. See [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment) and [septic inspection at sale](/santa-cruz-septic-inspection-at-sale).`,
		permitNote:
			"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. A failing tank or field must be repaired under a County Environmental Health permit.",
		faq: [
			{
				question: "What septic report is needed to sell a Zayante home?",
				answer:
					"Since July 1, 2023, the seller needs a septic tank inspection report and a disclosure form before close of escrow, with a pumping report less than 12 months old that includes a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks.",
			},
			{
				question: "Does a Zayante septic inspection include pumping?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's does not pump tanks. If the tank is due, we say so and you book a hauler. Narrow canyon roads affect that truck's access.",
			},
			{
				question: "Why do Zayante tanks get buried and hard to find?",
				answer:
					"Canyon lots are wooded. Lids sit under duff and fir needles on slopes with limited leach-field options. An inspection that locates the tank, checks risers and filters, and looks at wet-weather performance is how buyers avoid discovering a failed field after close of escrow.",
			},
		],
		sources: [
			src.ruralSales,
			src.owtsNew,
			src.owtsMaintain,
			src.pumper,
			src.epaSeptic,
			src.sccsd,
			src.countyPermit,
		],
		metaDescription:
			"Septic tank inspection for Zayante canyon homes in Santa Cruz County. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: septicInspectGuides,
	},
	"soquel/trenchless-sewer-line-replacement": {
		localAngle:
			"Soquel yards with mature landscaping and established driveways are poor candidates for open-cut sewer replacement when the pipe path is otherwise repairable. Trenchless options limit disruption when camera inspection shows a continuous host pipe. Soquel is unincorporated. Sewer exists on portions of Soquel through the Santa Cruz County Sanitation District. Creek-side and mountain-edge parcels often still use septic.",
		localHeading: "County laterals, 811, and when trenchless fits a Soquel lot",
		localDetail: `Plumbing permits go through Santa Cruz County Building Permits. County Building Permits says a plumbing permit is required when plumbing, gas or drainage piping is installed, altered, repaired, or replaced, unless an exemption applies. Replacing a building sewer is piping work. We pull the permit for the work we do. USA North 811 covers Santa Cruz County. Call 811 before anyone digs.

County Public Works Sewer Lateral Resources says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Hydro jetting cleans an intact pipe. Trenchless replacement installs a new pipe or liner when the existing line has failed. Jetting will not hold if the camera shows cracks, offsets, or a collapse. A collapse or a sharp belly still needs an open trench. See [trenchless versus open-trench sewer replacement](/compare/trenchless-vs-open-trench-sewer-replacement). Soquel Creek Water District lists Soquel in its published service area. On the district's hardness map, the Soquel and Aptos band from Park Avenue to State Park Drive is listed at about 140 to 300 ppm. Creek-side and mountain-edge parcels that never connected to a main still use County Environmental Health for septic. This page is the building sewer, not tank pumping. Wade's does not pump tanks. See [trenchless sewer line replacement](/service-offerings/trenchless-sewer-line-replacement) and [sewer line inspection](/service-offerings/sewer-line-inspection).`,
		permitNote:
			"Santa Cruz County Building Permits reviews building-sewer replacement in unincorporated Soquel. County sanitation lots follow County Public Works Sewer Lateral Resources. Call 811 before anyone digs. Remaining septic parcels are a different job.",
		faq: [
			{
				question: "When does trenchless sewer replacement fit a Soquel yard?",
				answer:
					"When camera inspection shows a continuous host pipe that can take a liner or a new pipe pulled through the old path, and when saving driveways, trees, and hardscape is the point. Offset joints, root intrusion at mid-lot, and a failed clay or Orangeburg run are typical camera finds. A collapsed or missing section may still need open-cut repair.",
			},
			{
				question:
					"Who owns the sewer lateral on a Soquel sanitation-district lot?",
				answer:
					"The property owner. County Public Works Sewer Lateral Resources says owners in county sanitation service areas are responsible for the lateral from the building to the public main, and that a video inspection is required at escrow or sale. Wade's cameras and replaces owner laterals. We do not operate the public main.",
			},
			{
				question: "Does trenchless replacement include septic tank pumping?",
				answer:
					"No. This page is the building sewer. Creek-side and mountain-edge Soquel parcels may still be on a tank and drainfield. For tank and field problems, see [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment). Wade's does not pump tanks.",
			},
		],
		sources: [
			src.countyPermit,
			src.lateral,
			src.sccsd,
			src.usa811,
			src.sqcMaps,
			src.sqcHard,
			src.epaSso,
			src.pumper,
		],
		metaDescription:
			"Trenchless sewer replacement for Soquel yards when a camera shows a continuous host pipe. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			{
				title: "Trenchless versus open-trench sewer replacement",
				href: "/compare/trenchless-vs-open-trench-sewer-replacement",
			},
			{
				title: "Sewer line inspection",
				href: "/service-offerings/sewer-line-inspection",
			},
			{
				title: "Santa Cruz sewer lateral inspection at sale",
				href: "/santa-cruz-sewer-lateral-inspection-at-sale",
			},
		],
	},
	"brookdale/septic-tank-inspection-and-assessment": {
		localAngle:
			"Brookdale's small parcels along the San Lorenzo corridor often have compact systems with limited records. Inspections emphasize tank condition, evidence of past surfacing, and whether the field still matches how the home is used today. San Lorenzo Valley Water District lists Brookdale in its published service area. The Santa Cruz County Sanitation District does not collect sewer here.",
		localHeading: "Tight canyon lots, county sale reports, and SLVWD water",
		localDetail: `Brookdale is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Setbacks to the creek corridor, neighbors uphill and downhill, and limited flat ground mean the original field was often squeezed in.

Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks. SLVWD's 2025 Consumer Confidence Report includes Brookdale in the San Lorenzo Valley system, which uses granite-formation surface water the district describes as very soft, blended with groundwater in drier months. Confirm the name on your bill. See [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment) and [saturated drainfield care](/saturated-drainfield-rainy-season-santa-cruz).`,
		permitNote:
			"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. A failing tank or field must be repaired under a County Environmental Health permit.",
		faq: [
			{
				question: "What septic paperwork is needed to sell a Brookdale home?",
				answer:
					"Since July 1, 2023, the seller needs a septic tank inspection report and a disclosure form before close of escrow, with a pumping report less than 12 months old that includes a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks.",
			},
			{
				question: "Does a Brookdale septic inspection include pumping?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's does not pump tanks. Compact lots and shared driveways affect truck access. We inspect the tank, filter, and lids and say whether pumping is due.",
			},
			{
				question: "Why do Brookdale drainfields fail after a wet winter?",
				answer:
					"Tight canyon lots sit close to the San Lorenzo corridor. Saturated slopes and limited flat ground leave little room for a field to rest. Slow drains throughout the house, odors, or wet spots after the rain stops are inspection findings, not a reason to snake the house plumbing again. Wade's does not pump tanks.",
			},
		],
		sources: [
			src.ruralSales,
			src.owtsNew,
			src.owtsMaintain,
			src.pumper,
			src.epaSeptic,
			src.sccsd,
			src.countyPermit,
		],
		metaDescription:
			"Septic tank inspection for Brookdale canyon lots along Highway 9. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: septicInspectGuides,
	},
	"watsonville/water-heater-installation": {
		localAngle:
			"South County homes in Watsonville often need straightforward tank replacements done to current code, with clear pricing before the old unit comes out. Hard water in some pockets shortens heater life when anodes and flushing are ignored. Inside city limits, plumbing permits are a City of Watsonville Building Division job. Drinking water is the City of Watsonville Water Division.",
		localHeading: "City Building Division, seismic straps, and valley water",
		localDetail: `The Building Division reviews construction plans for Building and Fire Code compliance and inspects during construction. The city's design criteria note expansive soil conditions and require a soils report for all new construction. A water heater replacement is plumbing work, not new-house soils work, but it still needs the city's plumbing permit path. Unincorporated parcels use Santa Cruz County Building Permits, which says a plumbing permit is required to replace a water heater. We pull the permit for the work we do.

California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. The 2025 California Plumbing Code section 608.3 requires an expansion tank or similar device on a closed water system. The City of Watsonville Water Division says it serves Watsonville and parts of unincorporated Santa Cruz County through 190 miles of pipelines, 14 wells, 8 reservoirs, and the Corralitos Filtration Plant. Confirm the name on your bill. Tankless jobs often need gas, vent, or electrical changes that a like-for-like tank swap does not. See [water heater installation](/service-offerings/water-heater-installation), [tank versus tankless](/compare/tank-vs-tankless-water-heater), and [repair versus replace a water heater](/compare/repair-vs-replace-water-heater).`,
		permitNote:
			"City of Watsonville Building Division issues the plumbing permit inside city limits. Unincorporated parcels use Santa Cruz County Building Permits. Tank units get seismic strapping to California Health and Safety Code section 19211 and California Plumbing Code section 507.2.",
		faq: [
			{
				question:
					"Do I need a permit to replace a water heater in Watsonville?",
				answer:
					"Yes, inside city limits through the City of Watsonville Building Division. Unincorporated parcels use Santa Cruz County Building Permits, which says a plumbing permit is required to replace a water heater. Wade's pulls the permit for the work we do. Quotes are free.",
			},
			{
				question:
					"Does a Watsonville water heater replacement include seismic strapping?",
				answer:
					"Yes, for tank units. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion.",
			},
			{
				question: "Should I repair or replace a noisy Watsonville tank?",
				answer:
					"Sediment noise and cold sandwiches at the end of tank life often mean replacement is the clearer path. We will say so on site. See [repair versus replace a water heater](/compare/repair-vs-replace-water-heater). Quotes are free. Flat-rate pricing, quoted on site before work begins.",
			},
		],
		sources: [
			src.watBuilding,
			src.watWater,
			src.countyPermit,
			src.hsc19211,
			src.cpc507,
			src.cpc608,
			src.doeTankless,
		],
		metaDescription:
			"Water heater installation for Watsonville homes, including city permit and seismic straps. Quotes are free. Call 831.225.4344.",
		relatedGuides: heaterGuides,
	},
	"felton/septic-tank-inspection-and-assessment": {
		localAngle:
			"Felton parcels along Highway 9 and Graham Hill often mix older tanks with redwood roots and steep access. Inspections here focus on riser access, filter condition, and whether the drainfield can still accept effluent on clay and hillside soils. San Lorenzo Valley Water District's Felton system supplies the town. The Santa Cruz County Sanitation District does not collect sewer here. Onsite wastewater is the normal setup.",
		localHeading:
			"SLVWD-Felton water, county sale reports, and river-corridor tanks",
		localDetail: `Felton is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Perc tests and the design come from your engineer or another qualified professional. Wade's inspects. Wade's does not pump tanks.

Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. SLVWD's Felton system (the former Cal-Am Felton area) supplies the town of Felton, Highway 9 south to Big Trees, San Lorenzo Avenue, Felton Empire Grade, Felton Grove, and El Solyo Heights. SLVWD's 2025 Consumer Confidence Report says those Felton sources have a moderate amount of dissolved minerals, primarily carbonate hardness. Confirm the name on your bill. See [septic tank inspection](/service-offerings/septic-tank-inspection-and-assessment) and [septic inspection at sale](/santa-cruz-septic-inspection-at-sale).`,
		permitNote:
			"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold (County Code 7.38.216). The pumping report must be less than 12 months old at close of escrow and include a leach field flow test of at least 250 gallons. On slopes over 30 percent, the county also requires a technical report for a new field or expansion area.",
		faq: [
			{
				question: "Do Felton home sales need a septic inspection?",
				answer:
					"Since July 1, 2023, Santa Cruz County requires a septic tank inspection report and a seller and buyer disclosure when rural property on septic is sold. The pumping report must be less than 12 months old and include a leach field flow test of at least 250 gallons. Emptying the tank is done by a county registered liquid waste hauler. Wade's does not pump tanks. We inspect and document findings in plain language for your agent or lender.",
			},
			{
				question: "Does a Felton septic inspection include pumping?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's does not pump tanks. If levels say the tank is due, we say so and you book a hauler.",
			},
			{
				question: "Are Felton homes on sewer or septic?",
				answer:
					"The Santa Cruz County Sanitation District collects sewer for Live Oak, Capitola, and portions of Aptos and Soquel. Felton is not on that list. Onsite wastewater is the normal setup, including village cottages near Roaring Camp and hillside lots off Graham Hill Road. Remaining tanks at transfer are in [septic inspection at sale](/santa-cruz-septic-inspection-at-sale).",
			},
		],
		sources: [
			src.ruralSales,
			src.owtsNew,
			src.owtsMaintain,
			src.pumper,
			src.epaSeptic,
			src.sccsd,
			src.countyPermit,
		],
		metaDescription:
			"Septic tank inspection for Felton homes on the San Lorenzo in Santa Cruz County. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: septicInspectGuides,
	},
	"bonny-doon/engineered-septic-system-installation": {
		localAngle:
			"Bonny Doon's ridges, shallow soils, and fire rebuild constraints make conventional leach fields uncommon on many parcels. Engineered systems are often the practical path when you are replacing a failed field or building after the CZU fires. The Santa Cruz County Sanitation District does not collect sewer here. Ridge parcels still use Santa Cruz County Environmental Health for septic permits.",
		localHeading: "LAMP, enhanced treatment, and ridge rebuilds",
		localDetail: `Bonny Doon is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic construction goes through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Those local rules sit under the county Local Agency Management Program (LAMP) and the State Water Board OWTS Policy. Perc tests and the design come from your engineer or another qualified professional listed on the county Qualified Professionals page. Wade's installs to that permitted plan. We do not replace the engineer. We do not pump tanks.

County Environmental Health requires owners of enhanced treatment or alternative dispersal systems to contract with an approved Onsite System Service Provider for monitoring and maintenance. Do not assume the installer is also that provider. San Lorenzo Valley Water District's published town list does not include Bonny Doon. County of Santa Cruz Sustainability Update Draft EIR Table 4.16-2 lists City of Santa Cruz Water for Bonny Doon. Unincorporated parcels that are not on that city system may use a private well. Confirm the name on your bill. See [engineered septic installation](/service-offerings/engineered-septic-system-installation) and [conventional versus engineered septic](/compare/conventional-vs-engineered-septic).`,
		permitNote:
			"Santa Cruz County Environmental Health issues the sewage disposal permit. Perc tests and design come from your engineer or another qualified professional. Enhanced treatment systems need a service-provider contract after install. Wade's does not pump tanks.",
		faq: [
			{
				question:
					"Does Wade's design the engineered septic system for a Bonny Doon lot?",
				answer:
					"No. Perc tests and design come from your engineer or another qualified professional. County Environmental Health lists qualified professionals and the site-evaluation path. Wade's installs to the permitted plan. We work with your engineer. We do not pump tanks.",
			},
			{
				question:
					"Does an engineered septic in Bonny Doon need a service contract after install?",
				answer:
					"Yes. Santa Cruz County requires the owner of an enhanced treatment or alternative dispersal system to contract with an Onsite System Service Provider for monitoring and maintenance. Do not assume the installer is also that provider. Wade's does not pump tanks.",
			},
			{
				question: "Does Wade's pump septic tanks in Bonny Doon?",
				answer:
					"No. Wade's does not pump tanks. For routine pumping, contact a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies.",
			},
		],
		sources: [
			src.owtsNew,
			src.qualified,
			src.siteEval,
			src.lamp,
			src.enhanced,
			src.owtsPolicy,
			src.pumper,
			src.countyPermit,
		],
		metaDescription:
			"Engineered septic installation for Bonny Doon ridge lots. We work with your engineer and do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: engineeredGuides,
	},
	"ben-lomond/engineered-septic-system-installation": {
		localAngle:
			"Ben Lomond hillside and creek-adjacent parcels often fail conventional percolation or setback tests. Engineered and advanced treatment options are how many rebuilds and additions stay viable without a full sewer connection. We install to the engineer's plan. We do not pump tanks. San Lorenzo Valley Water District lists Ben Lomond in its published service area. The Santa Cruz County Sanitation District does not collect sewer here.",
		localHeading: "County LAMP, slope, and working with your engineer",
		localDetail: `Ben Lomond is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic construction goes through Santa Cruz County Environmental Health. County Environmental Health requires a sewage disposal permit to install, construct, upgrade, enlarge, replace, repair, abandon, or destroy an onsite wastewater treatment system. Those local rules sit under the county Local Agency Management Program (LAMP) and the State Water Board OWTS Policy. Perc tests and the design come from your engineer or another qualified professional. Wade's installs to that permitted plan.

Nearly every Ben Lomond parcel relies on onsite wastewater. Percolation changes with elevation. A standard gravity field that fits a lower lot may not fit a pad cut into the hill. County Environmental Health requires owners of enhanced treatment or alternative dispersal systems to contract with an approved Onsite System Service Provider. Do not assume the installer is also that provider. SLVWD's 2025 Consumer Confidence Report places the Quail Hollow wellfield in the Ben Lomond area. Confirm the name on your bill. See [engineered septic installation](/service-offerings/engineered-septic-system-installation) and [conventional versus engineered septic](/compare/conventional-vs-engineered-septic).`,
		permitNote:
			"Expect Santa Cruz County Environmental Health review for engineered designs. Perc tests and design come from your engineer or another qualified professional. Enhanced treatment systems need a service-provider contract after install. Wade's does not pump tanks.",
		faq: [
			{
				question:
					"Does Wade's design the engineered septic system in Ben Lomond?",
				answer:
					"No. Perc tests and design come from your engineer or another qualified professional. County Environmental Health lists qualified professionals and the site-evaluation path. Wade's installs to the permitted plan. We work with your engineer. We do not pump tanks.",
			},
			{
				question:
					"Does an engineered septic in Ben Lomond need a service contract after install?",
				answer:
					"Yes. Santa Cruz County requires the owner of an enhanced treatment or alternative dispersal system to contract with an Onsite System Service Provider for monitoring and maintenance. Do not assume the installer is also that provider. Wade's does not pump tanks.",
			},
			{
				question: "When does a Ben Lomond lot need an engineered system?",
				answer:
					"When a conventional gravity field will not meet county standards because of slope, setbacks, soils, or a failed perc test. The designer and County Environmental Health decide which layout the parcel can support. See [conventional versus engineered septic](/compare/conventional-vs-engineered-septic).",
			},
		],
		sources: [
			src.owtsNew,
			src.qualified,
			src.siteEval,
			src.lamp,
			src.enhanced,
			src.owtsPolicy,
			src.pumper,
			src.countyPermit,
		],
		metaDescription:
			"Engineered septic installation for Ben Lomond hillside lots. We work with your engineer and do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: engineeredGuides,
	},
	"santa-cruz/water-heater-installation": {
		localAngle:
			"Coastal Santa Cruz installs have to account for tight garages, seismic strapping, and permit paths that differ from mountain well homes. We size tank and tankless options for real occupancy, not brochure peak flow. Inside city limits, plumbing permits are a City of Santa Cruz Building & Safety job. The Santa Cruz Water Department classifies city tap water as moderately hard.",
		localHeading:
			"City Building & Safety, seismic straps, and moderately hard water",
		localDetail: `City of Santa Cruz Building & Safety administers the California Building Standards Codes as adopted by the city and issues construction permits with plan review and inspections. We pull the permit for the work we do. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. The 2025 California Plumbing Code section 608.3 requires an expansion tank or similar device on a closed water system.

The Santa Cruz Water Department says it delivers water from local sources through more than 300 miles of pipelines, and its water-quality FAQ classifies city tap water as moderately hard. Confirm the name on your bill if you live near the city edge. [Live Oak](/service-area/live-oak-ca-plumbing-septic-services) is a different mix of agencies. Tankless jobs often need gas, vent, or electrical changes that a like-for-like tank swap does not. High-turnover rentals near the beach and campus often see water heaters die early from heavy use. That is occupancy, not a warranty claim. See [water heater installation](/service-offerings/water-heater-installation), [tank versus tankless](/compare/tank-vs-tankless-water-heater), and [repair versus replace a water heater](/compare/repair-vs-replace-water-heater).`,
		permitNote:
			"City of Santa Cruz Building & Safety issues construction permits inside city limits. Unincorporated parcels use Santa Cruz County Building Permits, which says a plumbing permit is required to replace a water heater. Tank units get seismic strapping to California Health and Safety Code section 19211 and California Plumbing Code section 507.2.",
		faq: [
			{
				question: "Do I need a permit to replace a water heater in Santa Cruz?",
				answer:
					"Confirm the rule with the City of Santa Cruz building department. Unincorporated Santa Cruz County Building Permits says a plumbing permit is required to replace a water heater. Wade's pulls the permit for the work we do. Quotes are free. Call 831.225.4344 Monday to Friday, 9:00 AM to 5:00 PM.",
			},
			{
				question:
					"Does a Santa Cruz water heater replacement include seismic strapping?",
				answer:
					"Yes, for tank units. California Health and Safety Code section 19211 and California Plumbing Code section 507.2 require residential tank water heaters to be braced, anchored, or strapped against earthquake motion. Details are on the water heater installation page. Quotes are free.",
			},
			{
				question: "Is Santa Cruz tap water hard on water heaters?",
				answer:
					"The Santa Cruz Water Department water-quality FAQ classifies city tap water as moderately hard. That is a department water-quality fact, not a treatment sales pitch. Scale still shows up on tanks and tankless heat exchangers. We size the replacement for the house and tell you on site whether tankless gas, vent, and electrical will support the job.",
			},
		],
		sources: [
			src.scBuilding,
			src.scWater,
			src.scWaterFaq,
			src.countyPermit,
			src.hsc19211,
			src.cpc507,
			src.cpc608,
			src.doeTankless,
		],
		metaDescription:
			"Water heater installation for Santa Cruz homes, including city permit and seismic straps. Quotes are free. Call 831.225.4344.",
		relatedGuides: heaterGuides,
	},
	"ben-lomond/septic-tank-maintenance-and-care": {
		localHeading: "Cabin tanks, risers, and filter care near the river",
		localDetail: `Ben Lomond is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. Risers that bring buried lids to grade, filter cleaning, and pump or alarm checks are that class of work. A cracked tank or a failed field is a different job and needs a permit. Perc tests and the design come from your engineer or another qualified professional. Wade's inspects tanks, services filters, and installs to the permitted plan. Wade's does not pump tanks.

Former cabins along Highway 9 often run full-time households on small tanks, with lids that disappeared under duff. EPA's homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Santa Cruz County Environmental Health Maintenance of an OWTS recommends pumping every 5 to 10 years; a county registered liquid waste hauler does that emptying. Keep roof and yard drains off the leach field, plant grass or shallow rooted plants, and keep deep roots and vehicles off it. Call if several drains slow, you smell sewage outdoors, or the ground over the tank or field stays soggy, with odor or surfacing water, when it has not rained. See [septic inspection and filter care](/service-offerings/septic-tank-maintenance-and-care) and [septic trouble signs](/septic-trouble-signs-santa-cruz).`,
		sources: [
			src.owtsMaintain,
			src.ruralSales,
			src.epaSeptic,
			src.pumper,
			src.owtsNew,
			src.countyPermit,
			src.sccsd,
		],
		faq: [
			{
				question: "How often should a Ben Lomond septic system be inspected?",
				answer:
					"EPA homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Former cabins along Highway 9 that now run full-time often sit on small tanks with buried lids, so a look at the tank, baffles, filter, and risers is the practical interval. Santa Cruz County Environmental Health recommends pumping every 5 to 10 years by a county registered liquid waste hauler. Wade's inspects tanks, services filters, and adds risers. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"Do I need a permit to service a Ben Lomond septic tank, filter, or riser?",
				answer:
					"Not for minor maintenance. County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as work that does not need a sewage disposal permit. Risers that bring buried lids to grade, filter cleaning, and pump or alarm checks are that class of work. A cracked tank or a failed field is a different job and needs a permit. Perc tests and the design come from your engineer. Wade's inspects tanks, services filters, and installs to the permitted plan. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question: "Does Wade's pump septic tanks in Ben Lomond?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's inspects tanks, services filters and baffles, and installs to the permitted plan. Wade's does not pump septic tanks. Quotes are free.",
			},
		],
		metaDescription:
			"Septic inspection and filter care for Ben Lomond homes on the San Lorenzo. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			...septicCareGuides,
			{
				title: "Saturated drainfield care",
				href: "/saturated-drainfield-rainy-season-santa-cruz",
			},
		],
	},
	"felton/septic-tank-maintenance-and-care": {
		localHeading: "River flats versus hillside lots: runoff, roots, and access",
		localDetail: `Felton is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. The Santa Cruz County Sanitation District does not collect sewer here. River-flat lots near the San Lorenzo sit wet through winter, so roof and driveway runoff on the leach field is the usual overload. Hillside lots up Zayante, Lompico, and Felton Empire roads hide tanks under redwood duff, with roots in lids, joints, and laterals. County Environmental Health says not to drive over, build over, or dig into the leach field, and to plant grass or shallow rooted plants instead of trees. Direct land and roof drains away from the field.

County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. Risers make the next inspection and the hauler's visit possible without digging. EPA's homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Emptying is a separate visit by a county registered liquid waste hauler. Wade's inspects tanks, cleans and replaces effluent filters, and adds risers. Wade's does not pump tanks. Call if several drains slow, you smell sewage outdoors, or the ground over the field stays soggy, with odor or surfacing water, after the rest of the yard has dried. See [septic inspection and filter care](/service-offerings/septic-tank-maintenance-and-care) and [saturated drainfield care](/saturated-drainfield-rainy-season-santa-cruz).`,
		sources: [
			src.owtsMaintain,
			src.ruralSales,
			src.epaSeptic,
			src.pumper,
			src.owtsRepair,
			src.countyPermit,
			src.sccsd,
		],
		faq: [
			{
				question: "How often should a Felton septic system be inspected?",
				answer:
					"EPA homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Hillside lots up Zayante, Lompico, and Felton Empire roads often hide tanks under redwood duff, so risers, lids, baffles, and effluent filters are the first things to check. Emptying is a separate visit by a county registered liquid waste hauler. Wade's inspects tanks, cleans and replaces effluent filters, and adds risers. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"What septic work in Felton is minor maintenance versus a permitted repair?",
				answer:
					"County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. Risers make the next inspection and the hauler's visit possible without digging. A failed tank or field is a different job and needs a permit. County Environmental Health also says not to drive over, build over, or dig into the leach field, and to plant grass or shallow rooted plants instead of trees. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"Does septic inspection and filter care include pumping in Felton?",
				answer:
					"No. Emptying the tank is a separate visit by a county registered liquid waste hauler. The Santa Cruz County Sanitation District does not collect sewer here, so onsite wastewater is the normal setup. Wade's inspects tanks, services filters and baffles, and adds risers. Wade's does not pump septic tanks. Quotes are free.",
			},
		],
		metaDescription:
			"Septic inspection and filter care for Felton hillside and river-flat homes. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			...septicCareGuides,
			{
				title: "Saturated drainfield care",
				href: "/saturated-drainfield-rainy-season-santa-cruz",
			},
		],
	},
	"boulder-creek/septic-tank-maintenance-and-care": {
		localHeading: "Redwood lots, pumps, alarms, and winter power outages",
		localDetail: `Boulder Creek is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. The Santa Cruz County Sanitation District does not collect sewer here. Two documented exceptions sit on small community systems: San Lorenzo Valley Water District's Bear Creek Estates wastewater system (about 56 homes) and County Public Works CSA 07. Lots outside those pockets stay on a tank and drainfield, often with a pump and alarm to move effluent uphill.

County Environmental Health lists pumps, valves, lids, risers, and electrical parts as minor maintenance that does not need a sewage disposal permit. After a storm or outage, an alarm usually means the pump tank is high. Cut water use and have the pump, floats, and wiring checked. Redwood roots find lids, joints, distribution boxes, and leach lines; keep deep rooted plants off the field and plant grass or shallow rooted plants instead. Owners of enhanced treatment or alternative dispersal systems must contract with an approved Onsite System Service Provider. Do not assume the installer is also that provider. EPA's homeowner guidance is generally a yearly inspection when the system has pumps. Emptying is done by a county registered liquid waste hauler. Wade's does not pump tanks. See [septic inspection and filter care](/service-offerings/septic-tank-maintenance-and-care) and [septic tank alarm installation](/service-offerings/septic-tank-alarm-installation).`,
		sources: [
			src.owtsMaintain,
			src.ruralSales,
			src.epaSeptic,
			src.pumper,
			src.enhanced,
			src.countyPermit,
			src.sccsd,
			src.slvwdHistory,
			src.csa07,
		],
		faq: [
			{
				question:
					"How often should a Boulder Creek septic system with a pump be inspected?",
				answer:
					"EPA homeowner guidance is generally a yearly inspection when the system has pumps. Lots outside Bear Creek Estates and County Public Works CSA 07 stay on a tank and drainfield, often with a pump and alarm to move effluent uphill. After a storm or outage, an alarm usually means the pump tank is high. Cut water use and have the pump, floats, and wiring checked. Emptying is done by a county registered liquid waste hauler. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"Do I need a permit to service a Boulder Creek septic pump, alarm, or riser?",
				answer:
					"Not for minor maintenance. County Environmental Health lists pumps, valves, lids, risers, and electrical parts as work that does not need a sewage disposal permit. A failing tank or field must be fixed under a County Environmental Health permit. Owners of enhanced treatment or alternative dispersal systems must contract with an approved Onsite System Service Provider. Do not assume the installer is also that provider. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question: "Does Wade's pump septic tanks in Boulder Creek?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's inspects tanks, filters, baffles, pumps, and alarms. Wade's does not pump septic tanks. Quotes are free.",
			},
		],
		metaDescription:
			"Septic inspection and filter care for Boulder Creek pump and alarm systems. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: septicCareGuides,
	},
	"bonny-doon/septic-tank-maintenance-and-care": {
		localHeading:
			"Wells, CZU rebuilds, and enhanced-treatment service contracts",
		localDetail: `Bonny Doon is unincorporated. Plumbing permits go through Santa Cruz County Building Permits. Septic permits go through Santa Cruz County Environmental Health. The Santa Cruz County Sanitation District does not collect sewer here. Most parcels pair a private well with a tank and drainfield on the same lot, so setbacks and a healthy field protect the water source as well as the house. San Lorenzo Valley Water District's published town list does not include Bonny Doon. Confirm the name on your bill if you are on City of Santa Cruz Water instead of a well.

County Environmental Health requires owners of enhanced treatment or alternative dispersal systems to contract with an approved Onsite System Service Provider. Many CZU rebuilds use those systems. Do not assume the installer is also that provider. County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. Risers help on long driveways where a hauler needs a clear lid. Keep vehicles, buildings, pools, and paving off the leach field, and send roof and yard drains away from it. EPA's homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Emptying is done by a county registered liquid waste hauler. Wade's inspects tanks and filters and installs to the permitted plan. Wade's does not pump tanks. See [septic inspection and filter care](/service-offerings/septic-tank-maintenance-and-care) and [enhanced septic operating permits](/enhanced-septic-operating-permit-santa-cruz).`,
		sources: [
			src.owtsMaintain,
			src.ruralSales,
			src.epaSeptic,
			src.pumper,
			src.enhanced,
			src.owtsNew,
			src.lamp,
			src.slvwdAbout,
			src.deirUtilities,
			src.sccsd,
		],
		faq: [
			{
				question:
					"How often should a Bonny Doon well-and-septic system be inspected?",
				answer:
					"EPA homeowner guidance is a professional inspection at least every three years for a typical household system, and generally once a year for systems with pumps. Most Bonny Doon parcels pair a private well with a tank and drainfield on the same lot, so a healthy field protects the water source as well as the house. Emptying is done by a county registered liquid waste hauler. Wade's inspects tanks and filters. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"What septic work in Bonny Doon is minor maintenance versus a permitted repair?",
				answer:
					"County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. Risers help on long driveways where a hauler needs a clear lid. A failed tank or field needs a permit. Owners of enhanced treatment or alternative dispersal systems, including many CZU rebuilds, must contract with an approved Onsite System Service Provider. Do not assume the installer is also that provider. Wade's inspects tanks and filters and installs to the permitted plan. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question: "Does Wade's pump septic tanks in Bonny Doon?",
				answer:
					"No. Emptying the tank is done by a county registered liquid waste hauler. Environmental Health publishes a list of permitted pumper companies. Wade's inspects tanks, baffles, filters, and risers. Wade's does not pump septic tanks. Quotes are free.",
			},
		],
		metaDescription:
			"Septic inspection and filter care for Bonny Doon well-and-septic parcels. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			...septicCareGuides,
			{
				title: "Enhanced septic operating permits",
				href: "/enhanced-septic-operating-permit-santa-cruz",
			},
		],
	},
	"scotts-valley/septic-tank-maintenance-and-care": {
		localHeading: "City sewer versus hillside tanks, and ADU load",
		localDetail: `Inside Scotts Valley city limits, plumbing permits are a City of Scotts Valley Building Department job. Remaining hillside tanks and drainfields are still permitted through Santa Cruz County Environmental Health, not the city sewer plant. Much of the core connects to city sewer. Parcels toward Pasatiempo, the north end of town, or roads climbing toward Mount Hermon may still use onsite wastewater. A sewered neighbor does not mean your lot is sewered. Check your sewer bill, look for a tank lid or riser, and look up the parcel in County Environmental Health files.

County Environmental Health treats an additional tank or system for an accessory dwelling unit, extra bedrooms, or more than 500 added square feet as an upgrade that must meet current standards. Repair standards only cover a one time addition of up to 500 square feet with no new bedrooms. County Environmental Health lists replacement of sanitary tees, effluent filters, and lids as minor maintenance that does not need a sewage disposal permit. EPA's homeowner guidance is a professional inspection at least every three years for a typical household system. Emptying is done by a county registered liquid waste hauler. Wade's inspects remaining tanks and filters. Wade's does not pump tanks. Homes on public sewer are exempt from the county septic sale report. See [septic inspection and filter care](/service-offerings/septic-tank-maintenance-and-care) and [adding an ADU on a Santa Cruz County septic](/adding-adu-bedroom-septic-santa-cruz).`,
		sources: [
			src.owtsMaintain,
			src.ruralSales,
			src.epaSeptic,
			src.pumper,
			src.owtsRepair,
			src.svBuilding,
			src.owtsNew,
			src.svwd,
			src.slvwdRules,
			src.sccsd,
		],
		faq: [
			{
				question:
					"Is my Scotts Valley home on sewer or septic, and how often should a remaining tank be inspected?",
				answer:
					"Much of the core connects to city sewer. Parcels toward Pasatiempo, the north end of town, or roads climbing toward Mount Hermon may still use onsite wastewater. A sewered neighbor does not mean your lot is sewered. Check your sewer bill, look for a tank lid or riser, and look up the parcel in County Environmental Health files. EPA homeowner guidance is a professional inspection at least every three years for a typical household system. Wade's inspects remaining tanks, baffles, and filters. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"Can I add an ADU to a Scotts Valley home on septic as minor maintenance?",
				answer:
					"No. County Environmental Health treats an additional tank or system for an accessory dwelling unit, extra bedrooms, or more than 500 added square feet as an upgrade that must meet current standards. Repair standards only cover a one time addition of up to 500 square feet with no new bedrooms. Replacement of sanitary tees, effluent filters, and lids is minor maintenance that does not need a sewage disposal permit. Remaining hillside tanks are permitted through County Environmental Health, not the city sewer plant. Wade's does not pump septic tanks. Quotes are free.",
			},
			{
				question:
					"What septic report is needed to sell a Scotts Valley home on septic?",
				answer:
					"County Environmental Health's Rural Real Estate Sales page covers remaining tanks at transfer. Homes on public sewer are exempt. If the report finds a failure, the seller repairs it under a county permit before sale, or buyer and seller file a Transfer of Responsibility. The buyer then applies for the repair permit within 30 days of close and finishes the work within 90 days of close. Wade's inspects remaining tanks. Wade's does not pump septic tanks. Quotes are free.",
			},
		],
		metaDescription:
			"Septic inspection and filter care for remaining Scotts Valley septic lots. We do not pump tanks. Quotes are free. Call 831.225.4344.",
		relatedGuides: [
			...septicCareGuides,
			{
				title: "Adding an ADU on a Santa Cruz County septic",
				href: "/adding-adu-bedroom-septic-santa-cruz",
			},
		],
	},
}
