import type { SampleScenario, VerificationReport } from "@/types";
import { AI_MODEL_MAP } from "./models";

/**
 * Curated, clearly labeled Sample Demonstration Scenarios.
 * Every source URL points only to real, canonical official portals
 * (no fabricated article URLs), and every record is flagged isSample: true
 * and dataMode: "sample" so users always know when demo data is shown.
 */
export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: "chandrayaan-3",
    category: "Space & Science",
    question:
      "When did India's Chandrayaan-3 land on the Moon, and what were its key scientific achievements?",
    defaultModelId: "chatgpt",
    aiAnswer:
      "India's Chandrayaan-3 mission successfully soft-landed near the Moon's south polar region on August 23, 2023, making India the fourth country to achieve a soft lunar landing and the first to land near the lunar south pole. The mission consisted of the Vikram lander and the Pragyan rover, launched aboard the LVM3-M4 rocket from Satish Dhawan Space Centre on July 14, 2023. During its operational lunar day, the rover confirmed the presence of sulfur and detected oxygen, aluminum, calcium, iron, chromium, titanium, manganese, and silicon using its LIBS instrument. The lander also carried the ChaSTE payload to measure lunar topsoil temperature profiles. It is widely believed the mission operated continuously for three full Earth months on the lunar surface.",
    reliabilityScore: 86,
    verdictLabel: "High Reliability",
    conclusion:
      "Core mission dates, launch vehicle, landing site, and major payload findings align with ISRO mission updates. One statement exaggerates the active surface duration (the mission operated for one lunar day, ~14 Earth days, before entering sleep mode rather than three months).",
    sources: [
      {
        id: "src-isro",
        name: "ISRO – Indian Space Research Organisation",
        domain: "isro.gov.in",
        url: "https://www.isro.gov.in/",
        tier: "government",
        excerpt:
          "Chandrayaan-3 launched aboard LVM3-M4 on July 14, 2023, and the Vikram lander soft-landed near the lunar south pole on August 23, 2023. Pragyan rover's LIBS instrument confirmed sulfur and detected aluminum, calcium, iron, chromium, titanium, manganese, silicon, and oxygen.",
        publishedDate: "2023-08-29",
        authorityWeight: 1.0,
        isSample: true,
      },
      {
        id: "src-nasa",
        name: "NASA Science",
        domain: "science.nasa.gov",
        url: "https://science.nasa.gov/",
        tier: "government",
        excerpt:
          "Chandrayaan-3 made India the fourth nation to achieve a soft landing on the Moon and the first to land in the south polar region, carrying thermal and seismic experiments designed for a single lunar day (~14 Earth days).",
        publishedDate: "2023-09-05",
        authorityWeight: 1.0,
        isSample: true,
      },
      {
        id: "src-britannica-c3",
        name: "Encyclopaedia Britannica",
        domain: "britannica.com",
        url: "https://www.britannica.com/",
        tier: "reference",
        excerpt:
          "The Vikram lander and Pragyan rover operated during one lunar day (about 14 Earth days) after touchdown before being put into sleep mode ahead of the lunar night.",
        publishedDate: "2024-01-12",
        authorityWeight: 0.78,
        isSample: true,
      },
    ],
    claims: [
      {
        id: "c1",
        text: "Chandrayaan-3 successfully soft-landed near the Moon's south polar region on August 23, 2023.",
        category: "supported",
        confidence: 98,
        reasoning: "Directly confirmed by official ISRO mission records and NASA mission overview.",
        sourceIds: ["src-isro", "src-nasa"],
      },
      {
        id: "c2",
        text: "India became the fourth country to achieve a soft lunar landing and the first near the lunar south pole.",
        category: "supported",
        confidence: 97,
        reasoning: "Confirmed by both ISRO and NASA historical lunar landing records.",
        sourceIds: ["src-isro", "src-nasa"],
      },
      {
        id: "c3",
        text: "The mission launched aboard the LVM3-M4 rocket from Satish Dhawan Space Centre on July 14, 2023.",
        category: "supported",
        confidence: 96,
        reasoning: "Launch vehicle and launch date match official ISRO telemetry summaries.",
        sourceIds: ["src-isro"],
      },
      {
        id: "c4",
        text: "The Pragyan rover confirmed sulfur and detected aluminum, calcium, iron, chromium, titanium, manganese, silicon, and oxygen using LIBS.",
        category: "supported",
        confidence: 95,
        reasoning: "Matches ISRO's published LIBS elemental detection bulletin.",
        sourceIds: ["src-isro"],
      },
      {
        id: "c5",
        text: "The mission operated continuously for three full Earth months on the lunar surface.",
        category: "contradicted",
        confidence: 93,
        reasoning: "Conflicts with official operational duration reports from ISRO, NASA, and Britannica.",
        contradictionNote:
          "Vikram and Pragyan operated for approximately one lunar day (~14 Earth days) before entering sleep mode ahead of the lunar night.",
        sourceIds: ["src-nasa", "src-britannica-c3"],
      },
    ],
  },
  {
    id: "health-myths",
    category: "Health & Biology",
    question:
      "Is it true that humans only use 10% of their brains and must drink exactly 8 glasses of water daily?",
    defaultModelId: "gemini",
    aiAnswer:
      "Scientists have long confirmed that humans only use about 10% of their brain during everyday tasks, leaving 90% dormant. For hydration, every healthy adult must drink exactly 8 eight-ounce glasses of plain water every single day regardless of climate or diet. Drinking too much water rapidly can be dangerous because it can dilute blood sodium levels (hyponatremia). Overall water needs actually vary by age, body size, physical activity, climate, and water obtained from food and other beverages.",
    reliabilityScore: 54,
    verdictLabel: "Moderate / Mixed",
    conclusion:
      "This answer mixes accurate hydration physiology with two widely debunked myths. Neuroimaging shows virtually all areas of the brain are active, and daily fluid needs are individualized rather than fixed at exactly 8 glasses.",
    sources: [
      {
        id: "src-nih",
        name: "National Institutes of Health (NIH)",
        domain: "nih.gov",
        url: "https://www.nih.gov/",
        tier: "government",
        excerpt:
          "Total daily fluid needs differ between individuals based on activity level, climate, and health status; food and beverages other than plain water contribute significantly to hydration.",
        publishedDate: "2024-03-18",
        authorityWeight: 1.0,
        isSample: true,
      },
      {
        id: "src-ncbi",
        name: "National Library of Medicine (NCBI / PubMed)",
        domain: "ncbi.nlm.nih.gov",
        url: "https://www.ncbi.nlm.nih.gov/",
        tier: "academic",
        excerpt:
          "Functional MRI and PET scans demonstrate there is no dormant 90% of the human brain; even during simple tasks and sleep, widespread neural networks remain active. Excessive rapid water intake can cause hyponatremia.",
        publishedDate: "2023-11-02",
        authorityWeight: 0.95,
        isSample: true,
      },
      {
        id: "src-who",
        name: "World Health Organization (WHO)",
        domain: "who.int",
        url: "https://www.who.int/",
        tier: "official",
        excerpt:
          "Hydration requirements depend on temperature, physical exertion, and metabolism; safe drinking water guidance does not impose a rigid universal 8-glass rule for all adults.",
        publishedDate: "2023-07-10",
        authorityWeight: 0.96,
        isSample: true,
      },
    ],
    claims: [
      {
        id: "h1",
        text: "Humans only use about 10% of their brain during everyday tasks, leaving 90% dormant.",
        category: "contradicted",
        confidence: 97,
        reasoning: "Directly refuted by neuroscience neuroimaging evidence indexed in NCBI/PubMed.",
        contradictionNote:
          "Functional brain scans show nearly all regions of the brain have distinct roles and remain active across a normal day.",
        sourceIds: ["src-ncbi"],
      },
      {
        id: "h2",
        text: "Every healthy adult must drink exactly 8 eight-ounce glasses of plain water daily regardless of climate or diet.",
        category: "contradicted",
        confidence: 91,
        reasoning: "Conflicts with NIH and WHO fluid guidance emphasizing individualized needs and water from food.",
        contradictionNote:
          "Fluid needs vary substantially by environment, exertion, and diet; there is no rigid universal 8-glass mandate.",
        sourceIds: ["src-nih", "src-who"],
      },
      {
        id: "h3",
        text: "Drinking excessive water rapidly can dilute blood sodium levels (hyponatremia).",
        category: "supported",
        confidence: 94,
        reasoning: "Confirmed by clinical guidance referenced in NCBI/PubMed literature.",
        sourceIds: ["src-ncbi"],
      },
      {
        id: "h4",
        text: "Water needs vary by age, body size, physical activity, climate, and water obtained from food.",
        category: "supported",
        confidence: 96,
        reasoning: "Aligned with official NIH and WHO hydration guidance.",
        sourceIds: ["src-nih", "src-who"],
      },
    ],
  },
  {
    id: "climate-paris",
    category: "Climate & Policy",
    question:
      "What are the main temperature goals of the Paris Agreement and how much has the Earth warmed since pre-industrial times?",
    defaultModelId: "claude",
    aiAnswer:
      "The Paris Agreement is a legally binding international treaty on climate change adopted by 196 Parties at COP21 in Paris on December 12, 2015. Its central goal is to hold the increase in global average temperature to well below 2°C above pre-industrial levels while pursuing efforts to limit it to 1.5°C. According to the IPCC Sixth Assessment Report (AR6), global surface temperature was approximately 1.1°C higher in 2011–2020 than in 1850–1900. Some analysts claim the treaty automatically triggers financial penalties if a country misses its nationally determined contribution target.",
    reliabilityScore: 92,
    verdictLabel: "High Reliability",
    conclusion:
      "Adoption date, treaty scope, temperature targets, and IPCC AR6 warming estimates are accurately stated and corroborated by official UN/IPCC publications. The note about automatic financial penalties is unverified/misleading under the treaty's facilitative compliance framework.",
    sources: [
      {
        id: "src-unfccc",
        name: "UNFCCC – Paris Agreement Portal",
        domain: "unfccc.int",
        url: "https://unfccc.int/process-and-meetings/the-paris-agreement",
        tier: "official",
        excerpt:
          "Adopted by 196 Parties at COP21 in Paris on 12 December 2015, the Paris Agreement aims to hold global average temperature increase well below 2°C and pursue efforts to limit it to 1.5°C above pre-industrial levels.",
        publishedDate: "2024-02-01",
        authorityWeight: 0.96,
        isSample: true,
      },
      {
        id: "src-ipcc",
        name: "IPCC – Sixth Assessment Report (AR6)",
        domain: "ipcc.ch",
        url: "https://www.ipcc.ch/",
        tier: "academic",
        excerpt:
          "Global surface temperature reached 1.1°C above 1850–1900 in 2011–2020, with human activities unequivocally responsible for global warming through greenhouse gas emissions.",
        publishedDate: "2023-03-20",
        authorityWeight: 0.98,
        isSample: true,
      },
    ],
    claims: [
      {
        id: "p1",
        text: "The Paris Agreement was adopted by 196 Parties at COP21 in Paris on December 12, 2015.",
        category: "supported",
        confidence: 99,
        reasoning: "Matches official UNFCCC treaty text and adoption summary.",
        sourceIds: ["src-unfccc"],
      },
      {
        id: "p2",
        text: "Its central goal is to hold warming well below 2°C above pre-industrial levels while pursuing 1.5°C.",
        category: "supported",
        confidence: 98,
        reasoning: "Matches Article 2 of the Paris Agreement summarized by UNFCCC.",
        sourceIds: ["src-unfccc"],
      },
      {
        id: "p3",
        text: "Global surface temperature was approximately 1.1°C higher in 2011–2020 than in 1850–1900 (IPCC AR6).",
        category: "supported",
        confidence: 97,
        reasoning: "Directly corroborated by IPCC AR6 Synthesis Report headline statements.",
        sourceIds: ["src-ipcc"],
      },
      {
        id: "p4",
        text: "Some analysts claim the treaty automatically triggers financial penalties if a country misses its NDC target.",
        category: "unverified",
        confidence: 72,
        reasoning:
          "No automatic financial penalty mechanism is established in the UNFCCC summary; compliance is structured as transparent and non-punitive.",
        sourceIds: ["src-unfccc"],
      },
    ],
  },
  {
    id: "rbi-inflation",
    category: "Finance & India Policy",
    question:
      "How does India's Reserve Bank of India (RBI) manage inflation through its Monetary Policy Committee?",
    defaultModelId: "deepseek",
    aiAnswer:
      "The Reserve Bank of India operates a flexible inflation targeting framework overseen by a six-member Monetary Policy Committee (MPC), consisting of three RBI officials and three external members appointed by the Government of India. The official inflation target is 4% Consumer Price Index (CPI) inflation with a tolerance band of +/- 2 percentage points (2% to 6%). The repo rate is the primary policy instrument used to influence liquidity and borrowing costs across the economy. The MPC is required by law to meet at least four times a year, and typically meets every two months. Analysts forecast the repo rate will drop below 3% within the next six months.",
    reliabilityScore: 81,
    verdictLabel: "High Reliability",
    conclusion:
      "Institutional facts regarding the RBI's six-member MPC, 4% +/- 2% CPI target band, repo rate role, and statutory meeting frequency are accurately verified. The speculative interest-rate forecast cannot be verified against official policy documents.",
    sources: [
      {
        id: "src-rbi",
        name: "Reserve Bank of India (RBI)",
        domain: "rbi.org.in",
        url: "https://www.rbi.org.in/",
        tier: "government",
        excerpt:
          "The Monetary Policy Committee has six members (three from RBI and three appointed by the Central Government) and is required to meet at least four times a year. The flexible inflation targeting framework sets CPI inflation at 4% with a tolerance band of +/- 2%.",
        publishedDate: "2024-06-07",
        authorityWeight: 1.0,
        isSample: true,
      },
    ],
    claims: [
      {
        id: "r1",
        text: "The RBI Monetary Policy Committee has six members: three RBI officials and three external members appointed by the Government of India.",
        category: "supported",
        confidence: 98,
        reasoning: "Matches RBI statutory MPC composition under the RBI Act, 1934 (amended).",
        sourceIds: ["src-rbi"],
      },
      {
        id: "r2",
        text: "The official inflation target is 4% CPI inflation with a tolerance band of +/- 2% (2% to 6%).",
        category: "supported",
        confidence: 98,
        reasoning: "Directly stated on the Reserve Bank of India monetary policy framework portal.",
        sourceIds: ["src-rbi"],
      },
      {
        id: "r3",
        text: "The repo rate is the primary policy instrument used to influence liquidity and borrowing costs.",
        category: "supported",
        confidence: 95,
        reasoning: "Aligned with RBI liquidity management framework documentation.",
        sourceIds: ["src-rbi"],
      },
      {
        id: "r4",
        text: "The MPC is required by law to meet at least four times a year.",
        category: "supported",
        confidence: 97,
        reasoning: "Confirmed by RBI statutory mandate documentation.",
        sourceIds: ["src-rbi"],
      },
      {
        id: "r5",
        text: "Analysts forecast the repo rate will drop below 3% within the next six months.",
        category: "unverified",
        confidence: 42,
        reasoning: "Forward-looking market speculation cannot be verified as factual evidence from official central bank sources.",
        sourceIds: [],
      },
    ],
  },
];

export function matchSampleScenario(question: string): SampleScenario | null {
  const q = question.toLowerCase();
  if (q.includes("chandrayaan") || q.includes("moon") || q.includes("isro") || q.includes("vikram")) {
    return SAMPLE_SCENARIOS[0];
  }
  if (q.includes("brain") || q.includes("10%") || q.includes("8 glasses") || q.includes("water")) {
    return SAMPLE_SCENARIOS[1];
  }
  if (q.includes("paris") || q.includes("climate") || q.includes("warming") || q.includes("ipcc")) {
    return SAMPLE_SCENARIOS[2];
  }
  if (q.includes("rbi") || q.includes("inflation") || q.includes("repo") || q.includes("mpc")) {
    return SAMPLE_SCENARIOS[3];
  }
  return null;
}

export function buildSampleHistoryReports(): VerificationReport[] {
  const now = Date.now();
  const day = 86_400_000;

  return SAMPLE_SCENARIOS.map((scenario, idx) => {
    const model = AI_MODEL_MAP[scenario.defaultModelId];
    const supportedCount = scenario.claims.filter((c) => c.category === "supported").length;
    const contradictedCount = scenario.claims.filter((c) => c.category === "contradicted").length;
    const unverifiedCount = scenario.claims.filter((c) => c.category === "unverified").length;

    return {
      id: `sample-${scenario.id}`,
      question: scenario.question,
      modelId: model.id,
      modelName: model.name,
      aiAnswer: scenario.aiAnswer,
      reliabilityScore: scenario.reliabilityScore,
      verdictLabel: scenario.verdictLabel,
      conclusion: scenario.conclusion,
      claims: scenario.claims,
      sources: scenario.sources,
      breakdown: {
        supportedCount,
        contradictedCount,
        unverifiedCount,
        totalClaims: scenario.claims.length,
        averageAuthority: Number(
          (
            scenario.sources.reduce((sum, s) => sum + s.authorityWeight, 0) /
            Math.max(1, scenario.sources.length)
          ).toFixed(2)
        ),
        formulaNote:
          "Sample demonstration scoring weighted across curated official & academic portal excerpts.",
      },
      stageLogs: [
        { stageId: 1, durationMs: 420, summary: `Extracted ${scenario.claims.length} factual claims`, status: "completed" },
        { stageId: 2, durationMs: 580, summary: `Queried prioritized authority tiers`, status: "completed" },
        { stageId: 3, durationMs: 690, summary: `Loaded ${scenario.sources.length} sample portal references`, status: "completed" },
        { stageId: 4, durationMs: 510, summary: `Compared each claim independently`, status: "completed" },
        {
          stageId: 5,
          durationMs: 480,
          summary: contradictedCount > 0 ? `Flagged ${contradictedCount} contradicted claim(s)` : "No contradictions detected",
          status: contradictedCount > 0 ? "warning" : "completed",
        },
        { stageId: 6, durationMs: 360, summary: `Computed final score: ${scenario.reliabilityScore}%`, status: "completed" },
      ],
      dataMode: "sample",
      dataModeNotice:
        "Sample Demo Data — Live AI & Search API keys are not configured. Configure .env.local to run live source retrieval.",
      verifiedAt: new Date(now - (idx + 1) * day * 1.4).toISOString(),
    };
  });
}
