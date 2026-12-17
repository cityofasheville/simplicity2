import React from "react";
import { graphql } from "react-apollo";
import gql from "graphql-tag";
import LoadingAnimation from "../../shared/LoadingAnimation.js";
import Error from "../../shared/Error.js";
import { Link } from "react-router";
import Icon from "../../shared/Icon.js";
import Map from "../../shared/visualization/Map.js";
import { IM_USERS } from "../../shared/iconConstants.js";
import ButtonGroup from "../../shared/ButtonGroup.js";
import LinkButton from "../../shared/LinkButton.js";
import PageHeader from "../../shared/PageHeader.jsx";
import { getBoundsFromPolygonData, combinePolygonsFromNeighborhoodList } from "../../utilities/mapUtilities.js";
import AD_MAP from "../../images/displacement/map.png";
import IMG_CJI_STORYMAP from "../../images/climate/cji-storymap.jpg";
import IMG_CITY_HALL_WINTER from "../../images/displacement/City-Hall-winter.jpg";
import ClickableTile from "../../shared/ClickableTile.jsx";
import Alert from "../../alert.jsx";
import { displacementRiskText } from "./displacementRiskText.jsx";

const scoreScale = [
	{ value: "Susceptible", fillColor: "#f1d778", scoreColor: "black" },
	{ value: "Early: Type 1", fillColor: "#f5c28c", scoreColor: "black" },
	{ value: "Early: Type 2", fillColor: "#f1744b", scoreColor: "black" },
	{ value: "Dynamic", fillColor: "#985485", scoreColor: "white" },
	{ value: "Late: Type 2", fillColor: "#5f8cd0", scoreColor: "black" },
	{ value: "Continued Loss", fillColor: "#5d4196", scoreColor: "white" },
	// { value: "Low Risk", fillColor: "#f6efef", scoreColor: "black" },
	{ value: "Low Risk", fillColor: "#78ab84", scoreColor: "black" },
];

// import {
// 	floodRiskOverview,
// 	landslideRiskOverview,
// 	heatRiskOverview,
// 	wildfireRiskOverview,
// 	highRiskIntro,
// 	mediumRiskIntro,
// 	lowRiskIntro,
// 	blockgroupscoreMethodologyNote,
// 	riskMitigationSteps,
// } from "./climateRiskText.jsx";

const formatPercent = (value) => {
	const numericValue = Number(value);

	return Number.isFinite(numericValue) ? numericValue.toFixed(2) : value;
	// return Number.isFinite(numericValue) ? Math.round(numericValue) : value;
};

// "marketPressureRent" -> "Market Pressure Rent"
const camelToTitle = (name) => name.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const Displacement = (props) => {
	if (props.data.loading) {
		// eslint-disable-line react/prop-types
		return <LoadingAnimation />;
	}
	if (props.data.error || props.data.displacement.length === 0) {
		// eslint-disable-line react/prop-types
		// return <Error message={props.data.error.message} />; // eslint-disable-line react/prop-types
		return <Alert type="info">No results found</Alert>;
	}
	const displacementData = props.data.displacement[0];
	const neighborhoodAnchor = props.data.displacement[0].neighborhood_anchor;

	const indicators = [
		{ name: "vulnerabilityScore", value: displacementData.neighborhood_vulnerability_score },
		{ name: "demographicChange", value: displacementData.demographic_change_points },
		{ name: "marketPressureHomeValue", value: displacementData.market_pressure_score_home_value },
		{ name: "marketPressureRent", value: displacementData.market_pressure_score_rent },
	].map((indicator) => ({
		...indicator,
		value: indicator.value ?? "Data not available",
		text: displacementRiskText[indicator.name],
	}));
	const typologyHome = props.data.displacement[0].typology_using_home_value_only;
	const typologyHomeAndRent = props.data.displacement[0].typology_using_home_value_and_rent;
	// const landslideCount = props.data.climate[0].all_assets_landslide_vr_count;
	// const heatScore = props.data.climate[0].heat_score;
	// const HVI = props.data.climate[0].hvi_level;
	// const treeLevel = props.data.climate[0].tree_level;
	// const treeCanopyPercent = formatPercent(props.data.climate[0].tcc);
	// const CDCScore = props.data.climate[0].cdc_score;
	// const svi = formatPercent(props.data.climate[0].svi);
	// const bipocPercent = formatPercent(props.data.climate[0].bipoc);

	// const heatIndex = 1;
	// const floodScore = 4;
	// const landslideScore = 5;
	// const wildfireScore = 3;

	const getScoreColors = (value) => {
		const match = scoreScale.find((item) => item.value === value);
		console.log(typologyHomeAndRent, match);
		return match ?? { fillColor: null, scoreColor: null };
	};

	const { fillColor, scoreColor, value } = getScoreColors(typologyHomeAndRent);

	return (
		<div>
			<PageHeader
				className="flex"
				h1={`Displacement Risk: ${props.data.displacement[0].name}`}
				dataType="Census Block Group in Buncombe County, North Carolina"
				// h2={"About this Block Group"}
				icon={<Icon ariaHidden={true} path={IM_USERS} size={50} />}
				externalLink="https://docs.google.com/document/d/1aCw7lXtmBzbRM4sZP3yZpvy5u3SkforvjHBICUfTdp4/edit?tab=t.0#heading=h.vyaatqhy2mz0"
				externalLinkText="Glossary of Terms"
			>
				<Link
					to={{
						pathname: "/address",
						search: `?id=${props.location.query.fromAddress}&entities=${props.location.query.entities}`,
						state: { hideNavbar: props.location.query.hideNavbar },
					}}
					className="btn btn-primary ml-auto"
				>
					Back to address
				</Link>
			</PageHeader>

			<div className="w-ful h-[300px] my-2">
				<Map
					drawPolygon
					polygonData={combinePolygonsFromNeighborhoodList([props.data.displacement[0]])}
					bounds={getBoundsFromPolygonData([props.data.displacement[0].polygon])}
					color={fillColor}
					opacity={1}
					weight={3}
					fillColor={fillColor}
					fillOpacity={0.5}
				/>
			</div>

			<h2 className="text-4xl text-coa-blue-medium my-5">Displacement Risk Information for this Census Tract</h2>
			<p>
				Displacement: Under the City’s Missing Middle Housing Study (2023) gentrification-related displacement occurs
				when residents can no longer afford to remain in their homes due to eviction or rising housing costs. Under the
				City's Affordable Housing Plan (2024), displacement takes four official forms:
			</p>
			<ul className="list-disc ml-8 my-4 space-y-2">
				<li>
					<strong>Physical</strong> — residents cannot stay in their homes because a landlord chooses not to renew their
					lease, evicts them, or a property is demolished.
				</li>
				<li>
					<strong>Economic</strong> — residents are priced out of housing in their community, whether due to increases
					in rents, property taxes, insurance costs, or otherwise.
				</li>
				<li>
					<strong>Cultural/Social</strong> — residents feel they do not belong in their community. This happens as new
					residents’ preferences are prioritized and businesses/institutions that once served legacy residents are also
					priced out.
				</li>
				<li>
					<strong>Environmental</strong> — housing is lost due to a natural disaster or climate-related issues.
				</li>
			</ul>
			<p className="my-4">
				Displacement Risk Typologies: The method used in the assessment tool to classify neighborhoods into specific
				stages of gentrification (Susceptible, Early, Dynamic, Late, Continued Loss) based on the Lisa Bates methodology
				using a combination of neighborhood vulnerability, market pressure, and demographic change.
			</p>
			<ul className="list-disc ml-8 my-4 space-y-2">
				<li>
					<strong>Susceptible:</strong> Neighborhoods that meet the threshold for high neighborhood vulnerability but
					have not yet experienced severe market pressure or significant demographic change. These tracts are at risk if
					market conditions shift.
				</li>
				<li>
					<strong>Early / Type 1:</strong> Vulnerable neighborhoods experiencing rapid housing market appreciation
					(accelerating values) but lacking significant demographic change. Displacement risk is emerging.
				</li>
				<li>
					<strong>Early / Type 2:</strong> Vulnerable neighborhoods where housing costs are beginning to increase
					(adjacent) and noticeable demographic change is occurring, often signaling the onset of active displacement.
				</li>
				<li>
					<strong>Dynamic:</strong> Highly vulnerable neighborhoods experiencing both accelerating housing market
					pressure and significant demographic change (influx of higher-income or more educated residents). The
					gentrification process is actively underway, and displacement is highly likely.
				</li>
				<li>
					<strong>Late / Type 1:</strong> Neighborhoods that remain vulnerable, have experienced high demographic
					change, and where the housing market has fully appreciated. These areas are in the later stages of
					gentrification.
				</li>
				<li>
					<strong>Late / Type 2:</strong> Neighborhoods that are no longer classified as highly vulnerable (due to past
					displacement of lower-income residents), but are still experiencing rapid market acceleration and demographic
					shifts.
				</li>
				<li>
					<strong>Continued Loss:</strong> Neighborhoods that are no longer vulnerable (indicating displacement has
					largely concluded), have undergone significant demographic change, and maintain high, appreciated housing
					values.
				</li>
			</ul>

			<div>
				<h3 className="text-3xl text-coa-blue-medium my-5">
					Displacement Risk:{" "}
					<span
						className="font-semibold px-3 "
						style={{
							backgroundColor: fillColor,
							color: scoreColor,
						}}
					>
						{typologyHomeAndRent}
					</span>
				</h3>
				<p className="mb-4">
					Want to know more about how this score was calculated? Check out the{" "}
					<a
						href="https://docs.google.com/document/d/1aImQP6W0314yy-dn2UJ9Fa15oXp4okAWnhMMeWtJF_w/edit?tab=t.0"
						target="_blank"
					>
						Displacement Risk Scoring Rubric
					</a>
					.
				</p>
				{indicators.map((indicator) => (
					<div key={indicator.name} className="flex h-full mb-8">
						<div className="flex align-middle border rounded shadow w-full">
							<div className="px-4 py-5 gap-4">
								<h4 className="text-2xl text-coa-blue-medium mb-2">
									{camelToTitle(indicator.name)}: {indicator.value}
									{indicator.name === "vulnerabilityScore" && indicator.value !== "Data not available" ? " of 8" : ""}
								</h4>
								<p>{indicator.text}</p>
							</div>
						</div>
					</div>
				))}
			</div>
			<aside id="Climate Data" className="p-4 border border-gray-200 rounded bg-gray-100 my-10">
				<h3 className="text-3xl text-coa-blue-medium my-5">Displacement Risk Resources</h3>
				{/* <p className="my-5">
					Our neighborhood, household, and personal risk is defined not only by extreme weather, but also by health,
					age, community and historical factors. To better understand how climate events affect different Asheville
					communities, the{" "}
					<a href="https:avl.maps.arcgis.com/apps/instant/lookup/index.html?appid=10e2c4ae45614b92ad4efaa61342b249%2F">
						Community Climate Vulnerability Map
					</a>{" "}
					visualizes the climate risks outlined above alongside additional factors that can intensify impact and
					influence a community's ability to bounce back after disruption. Here are additional resources to better
					understand Displacement Risk in our community.
				</p> */}

				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
					<ClickableTile
						image={AD_MAP}
						text="Displacement Risk Map"
						url="https://avl.maps.arcgis.com/apps/mapviewer/index.html?webmap=c902acaee98c4296b76a29d717e11f00&center=-82.553179%2C35.580506&scale=72223.819286"
					/>
					<ClickableTile
						image={IMG_CITY_HALL_WINTER}
						text="Glossary"
						url="https://docs.google.com/document/d/1aCw7lXtmBzbRM4sZP3yZpvy5u3SkforvjHBICUfTdp4/edit?tab=t.0#heading=h.vyaatqhy2mz0"
					/>
					<ClickableTile
						image={IMG_CJI_STORYMAP}
						text="Displacement Risk Scoring Rubric"
						url="https://docs.google.com/document/d/1aImQP6W0314yy-dn2UJ9Fa15oXp4okAWnhMMeWtJF_w/edit?tab=t.0"
					/>
				</div>
			</aside>
		</div>
	);
};

const getDisplacementQuery = gql`
	query getDisplacement($geoid: [String]) {
		displacement(geoid: $geoid) {
			geoid
			name
			neighborhood_anchor
			neighborhood_vulnerability_score
			demographic_change_points
			market_pressure_score_home_value
			market_pressure_score_rent
			typology_using_home_value_only
			typology_using_home_value_and_rent
			polygon {
				outer {
					points {
						x
						y
					}
				}
				holes {
					points {
						x
						y
					}
				}
			}
		}
	}
`;

const DisplacementQGL = graphql(getDisplacementQuery, {
	options: (ownProps) => ({
		variables: {
			geoid: [ownProps.location.query.id.trim()],
		},
	}),
})(Displacement);

export default DisplacementQGL;
