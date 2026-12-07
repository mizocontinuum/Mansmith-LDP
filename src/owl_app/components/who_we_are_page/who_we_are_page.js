/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useEffect, useRef, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { mansmithStore } from "../../services/mansmith_store_service";
import { setScrollLock, smoothScrollToElement } from "../../services/motion_utils";
import {
    createDriveFolder,
    deleteDriveFile,
    fetchDrivePreviewBlobUrl,
    getCachedDriveToken,
    getCurrentDriveUser,
    googleDriveSignIn,
    googleDriveSignOut,
    initDriveAuth,
    listDriveFiles,
    renameDriveFile,
    saveLocalPdfToDrive,
    uploadBrowserFileToDrive,
} from "../../services/google_drive_service";

const WHO_WE_ARE_PDF_URL = "/assets/aistudio/Mansmith_-_Who_We_Are_3fb031ca.pdf";
const HERO_WORKSHOP_PHOTO = "/mansmith_v2/static/src/img/about_workshop_collage.png";
const HERO_COVER_SLIDE = "/mansmith_v2/static/src/img/who_we_are/slide-01.jpg";

const SECTION_NAV_ITEMS = [
    { id: "wwa-four-is", num: "01", label: "4I's Framework" },
    { id: "wwa-leads", num: "02", label: "LEADS Values" },
    { id: "wwa-advocacies", num: "03", label: "12 Advocacies" },
    { id: "wwa-business-model", num: "04", label: "Business Model Map" },
    { id: "wwa-partners", num: "05", label: "Partners" },
    { id: "wwa-ip-notice", num: "06", label: "IP Notice" },
];

const ADVOCACY_FILTER_DEFS = [
    { key: "all", label: "All Pillars" },
    { key: "awards", label: "Awards & Mentorship" },
    { key: "summits", label: "Conferences & Public Sector" },
    { key: "learning", label: "Digital & Youth Learning" },
    { key: "strategy", label: "Books, Strategy & Research" },
];

const FOUR_IS_ADVOCACIES = [
    {
        index: "01",
        title: "Information",
        kicker: "Market Intelligence",
        imageUrl: "/mansmith_v2/static/src/img/executive_boardroom_seminar_1796098113248.jpg",
        imageAlt: "Executive seminar discussion representing primary market research and resilience intelligence",
        summary:
            "Primary market research, SME resilience surveys, and practitioner insights equipping leaders with grounded decision intelligence.",
    },
    {
        index: "02",
        title: "Ideas",
        kicker: "Strategic Frameworks",
        imageUrl: "/mansmith_v2/static/src/img/track_innovation_studio_1796107698505.jpg",
        imageAlt: "Innovation strategy workspace illustrating Mansmith's 11-Block Business Model frameworks",
        summary:
            "Breakthrough marketing, sales, and 11-block business model frameworks designed for unserved and underserved markets.",
    },
    {
        index: "03",
        title: "Inspiration",
        kicker: "National Recognition",
        imageUrl: "/mansmith_v2/static/src/img/business_summit_stage_1796098113728.jpg",
        imageAlt: "Mansmith executive summit stage honoring Filipino innovators and market masters",
        summary:
            "National awards, CEO summits, senior mentor recognition, and leadership stories empowering Filipino innovators and entrepreneurs.",
    },
    {
        index: "04",
        title: "Infrastructure",
        kicker: "Access & Publishing",
        imageUrl: "/mansmith_v2/static/src/img/mansmith_books_podium_1796287654977.jpg",
        imageAlt: "Published Mansmith textbooks and digital business academy curriculum infrastructure",
        summary:
            "Scalable digital learning platforms, 4K video curricula, books 100% dedicated to charity, and free 1-on-1 business mentoring.",
    },
];

const LEADS_CORE_VALUES = [
    {
        index: "01",
        letter: "L",
        title: "Leadership & Integrity",
        description:
            "A role model in the field of business education. Respected and trusted by clients to maintain confidentiality of information.",
    },
    {
        index: "02",
        letter: "E",
        title: "Excellence",
        description:
            "Always ahead of the curve. Consistently better than competition in teachings, service and output/results.",
    },
    {
        index: "03",
        letter: "A",
        title: "Agility",
        description:
            "Fast, flexible, constantly anticipating and adapting to changes in the marketplace.",
    },
    {
        index: "04",
        letter: "D",
        title: "Discovering",
        description:
            "Continually updating learnings; course offerings. Curious about changes in the marketplace and how they impact Mansmith and its clients.",
    },
    {
        index: "05",
        letter: "S",
        title: "Sharing",
        description:
            "A genuine love for sharing knowledge and desire to improve the lives of others.",
    },
];

const ADVOCACIES_LIST = [
    {
        number: "01",
        filterKey: "awards",
        category: "Awards & Innovation",
        title: "Mansmith Innovation Awards",
        subtitle: "The Mansmith Innovation Summit and Awards",
        meta: "March 3–4, 2021 · www.mansmithinnovation.com",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-05.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-05.jpg",
        slideLabel: "Slide 05 · Innovation Summit Poster",
        imageFit: "contain",
        summary:
            "Celebrating Filipino innovators transforming industries while inspiring the next wave of creators—endorsed by DTI, Go Negosyo, and PCCI.",
        highlights: [
            "Featured leaders from UnionBank, QBO, Kenneth Cobonpue, MobileOptima, Mega Global, Bea Valdes, CHG Global Inc., Vigormin, Philusa Corporation, and Mercato Centrale Group.",
            "Supported by Bounty, Phoenix, Abenson, Waters Philippines, Unitrade, Bayad, Vici, Nielsen, Philippine Daily Inquirer, and Juan Sajid.",
        ],
    },
    {
        number: "02",
        filterKey: "awards",
        category: "Youth Recognition",
        title: "Mansmith YMMA",
        subtitle: "Mansmith Young Market Masters Awards",
        meta: "14th YMMA (2019) · www.youngmarketmasters.com",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-07.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-07.jpg",
        slideLabel: "Slide 07 · 14th YMMA Winners",
        imageFit: "contain",
        summary:
            "Recognizing high-performing young Filipino marketing, sales, and entrepreneurial rockstars aged 35 and below.",
        highlights: [
            "National distinction honoring measurable turnarounds, category growth, and ethical brand stewardship.",
            "Alumni network actively pays it forward through Day 8 and Marketing Rescue mentoring.",
        ],
    },
    {
        number: "03",
        filterKey: "summits",
        category: "Thought Leadership",
        title: "Conferences",
        subtitle: "National & Virtual Executive Summits",
        meta: "2020–2021 Virtual Conferences · www.marketmastersconference.com",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-10.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-10.jpg",
        slideLabel: "Slide 10 · 17 CEOs & 12th Conference",
        imageFit: "contain",
        summary:
            "Large-scale practitioner conferences uniting C-suite executives, founders, and displaced professionals around crisis recovery and transformation.",
        highlights: [
            "From Cutback to Comeback (June 12, 2020 · Continuum Academy Inc.): Free for business owners and employees displaced by COVID-19—covering 6 Seeking Balance sessions (Louie Migne, Imelda Lim, Josiah Go, Malu Dy Buncio, Rowen Untivero, Donald Lim) and 6 Next Moves sessions (Quennie Cua, Ronnie Traballo, Albet Buddahim, Chiqui Escareal-Go, Ramon Barredo, Emilio Macasaet III).",
            "MMIF — Mansmith Marketing Inspiration Festival (RISING: 30 Stories of Hope, Inspiration and Resilience · 30th Year Anniversary).",
            "Mansmith Market Masters (Nov 16–20, 2020): 17 CEO Thought Leaders from Unilab, UnionBank, Wilcon Depot, Bounty, Kantar, UBS, Francorp, EastWest, IPG MB, CDO, 7-Eleven, Suy Sing, Primer Group, Max's Group, PNB, SteelAsia, and Unilever.",
            "12th Mansmith Market Masters Conference — Trends, Treasures & Transformations (June 15–16, 2021): Executives from Reckitt Benckiser, The French Baker, Syngenta, Century Pacific Food, Alfamart, Bayer, UnionBank, Genting Malaysia, Lazada, Nestlé, Facebook, and SM Supermalls.",
        ],
    },
    {
        number: "04",
        filterKey: "learning",
        category: "SME Digital Learning",
        title: "SMEs — Day 8 Business Academy Foundation",
        subtitle: "24/7 Digital Learning Platform for Entrepreneurs",
        meta: "13 Mentors · 90+ Learning Videos · www.day8.org",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-12.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-12.jpg",
        slideLabel: "Slide 12 · 13 Day 8 Mentors",
        imageFit: "contain",
        summary:
            "Accessible, practical online business education empowering SMEs and founders across the Philippines at an affordable annual rate (as low as P1,688).",
        highlights: [
            "Crisis Proofing Your Sales Territory — Emilio Macasaet",
            "New Marketing Strategies in the New Normal for Different Industries — Quennie Cua",
            "Low Cost Social Media Advertising — Albet Buddahim",
            "Recover Revenues Using New Selling Science — Rowen Untivero",
            "Leaders Coping in the New Normal with EQ — Louie Migne",
            "Business Model Shift, 40 Ways to Drive Business Growth, and How to Innovate While Cutting Costs — Josiah Go",
            "Direct Selling — Malu Dy Buncio · Using Sales Promotion to Accelerate Your Recovery — Ramon Barredo · Operations Management for Remote Teams — Imelda Lim",
        ],
    },
    {
        number: "05",
        filterKey: "learning",
        category: "Youth & Education",
        title: "SENSEI for High School",
        subtitle: "SENSEI Academy Youth Capability Tracks",
        meta: "High School & College Programs · www.senseiacademy.net",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-15.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-15.jpg",
        slideLabel: "Slide 15 · SENSEI Youth Tracks",
        imageFit: "contain",
        summary:
            "Equipping high school and college students early with strategic thinking, leadership, communication, and innovation skills.",
        highlights: [
            "Influencing Skills — Rowen Untivero (Calibrating communication, probing, non-verbal persuasion)",
            "Innovation Skills — Josiah Go (Value chain innovation, processes & tools, value proposition, innovation tournament)",
            "Leadership Skills — Ramon Barredo (Personal branding, team building, strategic planning, project management)",
            "Thinkstart Workshop — Quennie Cua (Goal setting, insighting, concept development, communications strategy)",
            "Problem Solving and Decision-Making — Emilio Macasaet III (Cognitive biases, power questions, decision processes)",
            "Events Planning & Goal-Setting — Tessa Gayanes (Co-presented with Continuum Academy Inc.)",
        ],
    },
    {
        number: "06",
        filterKey: "strategy",
        category: "Philanthropic Publishing",
        title: "Business Model of Mansmith Books",
        subtitle: "100% for Charity Since 1992",
        meta: "2019 Best Business Book of the Year · Free Ebook Access",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-17.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-17.jpg",
        slideLabel: "Slide 17 · Books 100% for Charity",
        imageFit: "contain",
        summary:
            "Since 1992, 100% of book proceeds have supported charitable causes—spanning bestselling textbooks, CEO anthologies, and crisis playbooks.",
        highlights: [
            "The Rainmakers: Marketing and Strategy Lessons from 25 Top CEOs — Josiah Go",
            "Principles and Practices in Marketing in the Philippine Setting — Josiah Go & Chiqui Escareal-Go",
            "The Mavericks: How 35 Marketing Rockstars Think, Strategize & Execute — Josiah Go (2019 Best Business Book of the Year)",
            "Entrepreneurship: Starting an Enterprise, Having an Innovation Mindset — Josiah Go & Chiqui Escareal-Go (Foreword by Joey Concepcion & Sec. Ramon Lopez)",
            "FREE Access to Josiah Go's #EntrepRescue ebook (launched Aug 11, 2021 via www.day8.org).",
        ],
    },
    {
        number: "07",
        filterKey: "strategy",
        category: "Executive Curriculum",
        title: "Advanced Courses — Innovation Courses",
        subtitle: "8 Specialized Executive Innovation Programs",
        meta: "Advanced Strategy & Market Creation",
        imageUrl: "/mansmith_v2/static/src/img/track_innovation_studio_1796107698505.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-20.jpg",
        slideLabel: "Slide 20 · 8 Innovation Courses",
        imageFit: "cover",
        summary:
            "Deep-dive capability workshops helping corporate and growth teams systematically design new business models, services, and channels.",
        highlights: [
            "1. Business Model Design and Innovation · 2. Marketing Innovation",
            "3. Market-Driving Strategy (Innovating for the Unserved / Underserved Markets) · 4. Service Innovation",
            "5. Discovering, Innovating, Shortlisting Opportunities · 6. How to Innovate While Cutting Costs",
            "7. Bank Innovation · 8. Channel Innovation",
        ],
    },
    {
        number: "08",
        filterKey: "summits",
        category: "Public Sector Impact",
        title: "Government and NGO Mentoring",
        subtitle: "Public-Private Innovation & MSME Enablement",
        meta: "DTI · IPOPHL · DOST MIMAROPA",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-22.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-22.jpg",
        slideLabel: "Slide 22 · DTI, IPOPHL & DOST Forums",
        imageFit: "contain",
        summary:
            "Partnering with national agencies and NGOs to bring business model and innovation literacy to Filipino MSMEs and inventors nationwide.",
        highlights: [
            "DTI Philippine Trade Training Center Global MSME Academy: Business Model Webinar (January 14, 2021)",
            "IPOPHL (Intellectual Property Office of the Philippines): From Invention to Innovation — Understanding the 11 Blocks of a Business Model (March 1, 2021)",
            "DOST MIMAROPA & Mansmith: Forum on Invention to Innovation — Understanding the 11 Building Blocks of Business Model (September 21, 2021)",
        ],
    },
    {
        number: "09",
        filterKey: "learning",
        category: "Flagship Digital Course",
        title: "Business Model Course & 11-Block Map",
        subtitle: "55 Videos in 4K Quality · First in the Philippines, First in Asia",
        meta: "Continuum Academy · Endorsed by DTI Go Negosyo · P4M+ Scholarships",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-24.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-24.jpg",
        slideLabel: "Slide 24 · Business Model Course",
        imageFit: "contain",
        summary:
            "Comprehensive 4K video course featuring 16 C-Suite executives, 12 business model case maps, and Mansmith's proprietary 11-Block Business Model Map—funding scholarships for 1,200 DTI Go Negosyo Counselors (worth over P4 million).",
        highlights: [
            "1st Business Model Conference for Key Decision-Makers (Jan 19–20, 2021): Leaders from FILA, Concepcion Industrial, UnionBank, Cignal, Acro, BPI Philam, Chooks-to-Go, Mega Global, Bayad Center, and Converge ICT.",
            "Marketing Blocks: 1. Target Market · 2. Value Proposition · 3. Channel · 4. Customer Bonding.",
            "Profit Blocks: 5. Revenue Model · 11. Cost.",
            "Execution Blocks: 6. Value Chain · 7. Processes · 8. Resources · 9. Complementors · 10. Reconfiguration.",
        ],
    },
    {
        number: "10",
        filterKey: "summits",
        category: "Pro Bono Advisory",
        title: "Free Marketing / Business Mentoring",
        subtitle: "Marketing Rescue: Free 1-on-1 Marketing Consulting",
        meta: "Dec 12, 2020 & May 22, 2021 · With Go Negosyo, YMMA & Day 8",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-29.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-29.jpg",
        slideLabel: "Slide 29 · Marketing Rescue Mentors",
        imageFit: "contain",
        summary:
            "Volunteer 30-minute 1-on-1 Zoom marketing consultations pairing Mansmith mentors and YMMA awardees directly with MSMEs needing immediate commercial guidance.",
        highlights: [
            "Joint initiative of Mansmith and Fielders, Inc., Go Negosyo, Mansmith YMMA, and Day 8 Business Academy.",
            "Hands-on diagnostic sessions helping founders stabilize cash flow, re-position offers, and reach customers.",
        ],
    },
    {
        number: "11",
        filterKey: "awards",
        category: "Mentorship Legacy",
        title: "Honoring Senior Mentors",
        subtitle: "Mansmith Market Masters Awards (MMMA)",
        meta: "1st (2015) · 2nd (2017) · 3rd (2019) · www.marketmasters.com.ph",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-31.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-31.jpg",
        slideLabel: "Slide 31 · MMMA Honorees",
        imageFit: "contain",
        summary:
            "The first and only industry recognition for senior marketers based not on corporate performance, but on mentoring Mansmith YMMA Winners.",
        highlights: [
            "1st MMMA (July 7, 2015, Hotel InterContinental Makati): Didith Morales (Roche), John Concepcion (Unilever RFM), Margot Torres (Golden Arches / McDonald's), Noel Lorenzana (MediaQuest).",
            "2nd MMMA (June 1, 2017, Edsa Shangri-La): Raffy Fajardo (P&G), Gina Lorenzana (Unilever), Rene Reinoso (Philippine Daily Inquirer), Edwin Totanes (URC).",
            "3rd MMMA (March 1, 2019, Edsa Shangri-La): Dennis Balajadia (Dragon Edge Group), Kenneth Lingan (Google Philippines), Rosa Simba (Nestlé Philippines), Robert Trota (Max's Group).",
        ],
    },
    {
        number: "12",
        filterKey: "strategy",
        category: "Industry Research",
        title: "Surveys — What Keeps PH Business Owners Up at Night?",
        subtitle: "Day 8 Business Academy Foundation SME Resilience Study",
        meta: "Published Oct 8, 2021 in Inquirer Business · ~300 SME Respondents",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-33.jpg",
        slideUrl: "/mansmith_v2/static/src/img/who_we_are/slide-33.jpg",
        slideLabel: "Slide 33 · Inquirer SME Survey",
        imageFit: "contain",
        summary:
            "Research conducted by Josiah Go between June and August 2021 measuring business continuity, founder mental health, and entrepreneurial traits across nearly 300 Philippine SMEs.",
        highlights: [
            "Business closure & employment: 30% of business owners considered closing or seeking employment if conditions did not improve.",
            "Mental health impact: 57% experienced mental health challenges (23% very often, 34% occasionally; only 17% reported none).",
            "Self-claimed founder traits: 88% open-minded, 80% courageous, 76% moral consciousness, 76% optimistic, 65% spiritual, 61% personal purpose (only 45% had social support groups and 35% had strong role models).",
        ],
    },
];

const BUSINESS_MODEL_BLOCKS_LIST = [
    {
        key: "1",
        num: "01",
        pillar: "Marketing",
        title: "Target Market",
        label: "1. Target Market",
        role: "Defines the specific customer segments—especially unserved and underserved groups—where growth opportunity is strongest.",
        question: "Who are we intentionally serving, and which unmet pains or underserved segments can we own?",
    },
    {
        key: "2",
        num: "02",
        pillar: "Marketing",
        title: "Value Proposition",
        label: "2. Value Proposition",
        role: "Articulates the differentiated functional, emotional, and economic value delivered to target buyers versus alternatives.",
        question: "Why should our target market choose us cleanly over entrenched competitors or non-consumption?",
    },
    {
        key: "3",
        num: "03",
        pillar: "Marketing",
        title: "Channel",
        label: "3. Channel",
        role: "Maps the physical, digital, and partner pathways through which offerings reach customers with speed and reliability.",
        question: "How do we bridge discovery, purchase, and fulfillment with minimal friction at scale?",
    },
    {
        key: "4",
        num: "04",
        pillar: "Marketing",
        title: "Customer Bonding",
        label: "4. Customer Bonding",
        role: "Builds trust, advocacy, retention, and repeatable community engagement long after the first transaction.",
        question: "What keeps customers loyal, engaged, and referring others across economic cycles?",
    },
    {
        key: "5",
        num: "05",
        pillar: "Profit",
        title: "Revenue Model",
        label: "5. Revenue Model",
        role: "Designs pricing architecture, monetization streams, payment terms, and recurring cash-flow levers.",
        question: "How and when do customers pay so value capture scales alongside customer value?",
    },
    {
        key: "6",
        num: "06",
        pillar: "Execution",
        title: "Value Chain",
        label: "6. Value Chain",
        role: "Connects end-to-end sourcing, production, delivery, and service handoffs to protect quality and speed.",
        question: "Which end-to-end activities must we perform differently or faster than the industry?",
    },
    {
        key: "7",
        num: "07",
        pillar: "Execution",
        title: "Processes",
        label: "7. Processes",
        role: "Codifies repeatable operating workflows, governance cadences, and quality checks so execution scales cleanly.",
        question: "Which core routines must be standardized so teams deliver consistently without heroics?",
    },
    {
        key: "8",
        num: "08",
        pillar: "Execution",
        title: "Resources",
        label: "8. Resources",
        role: "Aligns proprietary talent, intellectual property, technology, capital, and brand equity behind the model.",
        question: "What scarce assets and capabilities make our model difficult to copy?",
    },
    {
        key: "9",
        num: "09",
        pillar: "Execution",
        title: "Complementors",
        label: "9. Complementors",
        role: "Mobilizes strategic allies, ecosystem partners, agencies, and associations that expand reach and credibility.",
        question: "Which external partners multiply our value without inflating fixed overhead?",
    },
    {
        key: "10",
        num: "10",
        pillar: "Execution",
        title: "Reconfiguration",
        label: "10. Reconfiguration",
        role: "Continuously adapts and re-architects operating trade-offs when market conditions or technology shift.",
        question: "What must we rewire or innovate while cutting non-essential costs when conditions change?",
    },
    {
        key: "11",
        num: "11",
        pillar: "Profit",
        title: "Cost",
        label: "11. Cost",
        role: "Balances fixed vs. variable cost structures and capital efficiency to sustain resilient unit economics.",
        question: "Which cost drivers can be engineered down without eroding our core value proposition?",
    },
];

const BUSINESS_MODEL_GROUPS = [
    {
        pillar: "Execution",
        blocks: BUSINESS_MODEL_BLOCKS_LIST.filter((b) => b.pillar === "Execution"),
    },
    {
        pillar: "Marketing",
        blocks: BUSINESS_MODEL_BLOCKS_LIST.filter((b) => b.pillar === "Marketing"),
    },
    {
        pillar: "Profit",
        blocks: BUSINESS_MODEL_BLOCKS_LIST.filter((b) => b.pillar === "Profit"),
    },
];

const ADVOCACY_FILTERS = ADVOCACY_FILTER_DEFS.map((def) => ({
    ...def,
    count:
        def.key === "all"
            ? ADVOCACIES_LIST.length
            : ADVOCACIES_LIST.filter((adv) => adv.filterKey === def.key).length,
}));

const BUSINESS_MODEL_SLIDES = [
    {
        key: "map",
        shortLabel: "11-Block Map",
        slideBadge: "Slide 26",
        label: "11-Block Map (Slide 26)",
        title: "Mansmith Business Model Map — 11 Building Blocks",
        caption: "Copyright © Mansmith and Fielders, Inc. · Execution, Marketing & Profit Systems",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-26.jpg",
    },
    {
        key: "pipeline",
        shortLabel: "Impact Pipeline",
        slideBadge: "Slide 27",
        label: "Impact Pipeline (Slide 27)",
        title: "Business Model Course to DTI Counselor Scholarships",
        caption: "Course → 55 Videos (4K) → Conference → Scholarships to 1,200 DTI Go Negosyo Counselors",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-27.jpg",
    },
];

const KEY_FACILITATING_PARTNERS = [
    {
        index: "01",
        name: "Josiah Go",
        role: "Chairman & Chief Innovation Strategist",
        initials: "JG",
        photoUrl: "/mansmith_v2/static/src/img/who_we_are/partner-josiah.jpg",
        credentials: [
            "Record-breaking, best-selling marketing author of 19 books",
            "Most awarded business educator of the Philippines",
        ],
    },
    {
        index: "02",
        name: "Chiqui Escareal-Go",
        role: "CEO & Chief Behavioral Strategist",
        initials: "CG",
        photoUrl: "/mansmith_v2/static/src/img/who_we_are/partner-chiqui.jpg",
        credentials: [
            "Chair, Women Business Council of the Philippines (2018–2020)",
            "ASEAN Women Entrepreneurs Network Award (2015)",
            "Took advanced business courses in Kellogg, Harvard, etc.",
        ],
    },
    {
        index: "03",
        name: "Rowen Untivero",
        role: "Principal Strategist & Sales Mentor",
        initials: "RU",
        photoUrl: "/mansmith_v2/static/src/img/who_we_are/partner-rowen.jpg",
        credentials: [
            "Former Country Manager of Alcatel",
            "Took advanced business course in University of Chicago Booth",
        ],
    },
    {
        index: "04",
        name: "Emilio Macasaet III",
        role: "Principal Strategist & Sales Leadership",
        initials: "EM",
        photoUrl: "/mansmith_v2/static/src/img/who_we_are/partner-emilio.jpg",
        credentials: [
            "Former VP Sales of RFM",
            "Author of 3 bestselling sales, trade marketing and distribution books",
            "Took advanced sales courses in Kellogg and Burke",
        ],
    },
];

const LIGHTBOX_DECK_ITEMS = [
    {
        id: "hero-workshop",
        title: "Mansmith and Fielders Inc — Who We Are",
        subtitle: "35-Slide Institutional Deck · Est. 1990",
        meta: "Slide 01 · Official Profile Cover",
        imageUrl: HERO_COVER_SLIDE,
    },
    ...ADVOCACIES_LIST.map((adv) => ({
        id: `adv-${adv.number}`,
        title: `Advocacy ${adv.number}: ${adv.title}`,
        subtitle: adv.subtitle,
        meta: adv.slideLabel || adv.meta,
        imageUrl: adv.slideUrl || adv.imageUrl,
    })),
    {
        id: "bm-map",
        title: BUSINESS_MODEL_SLIDES[0].title,
        subtitle: "11 Building Blocks Framework",
        meta: BUSINESS_MODEL_SLIDES[0].caption,
        imageUrl: BUSINESS_MODEL_SLIDES[0].imageUrl,
    },
    {
        id: "bm-pipeline",
        title: BUSINESS_MODEL_SLIDES[1].title,
        subtitle: "Scholarship & Social Impact Flow",
        meta: BUSINESS_MODEL_SLIDES[1].caption,
        imageUrl: BUSINESS_MODEL_SLIDES[1].imageUrl,
    },
    {
        id: "partners-slide",
        title: "Key Facilitating Partners",
        subtitle: "Josiah Go · Chiqui Escareal-Go · Rowen Untivero · Emilio Macasaet III",
        meta: "Slide 34 · Institutional Faculty",
        imageUrl: "/mansmith_v2/static/src/img/who_we_are/slide-34.jpg",
    },
].map((item, idx) => ({
    ...item,
    num: String(idx + 1).padStart(2, "0"),
}));

export class WhoWeArePage extends Component {
    static template = "mansmith_v2.WhoWeArePage";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.whoWeArePdfUrl = WHO_WE_ARE_PDF_URL;
        this.heroWorkshopPhoto = HERO_WORKSHOP_PHOTO;
        this.sectionNavItems = SECTION_NAV_ITEMS;
        this.advocacyFilters = ADVOCACY_FILTERS;
        this.fourIs = FOUR_IS_ADVOCACIES;
        this.coreValues = LEADS_CORE_VALUES;
        this.advocacies = ADVOCACIES_LIST;
        this.businessModelBlocks = BUSINESS_MODEL_BLOCKS_LIST;
        this.businessModelGroups = BUSINESS_MODEL_GROUPS;
        this.businessModelSlides = BUSINESS_MODEL_SLIDES;
        this.keyPartners = KEY_FACILITATING_PARTNERS;
        this.lightboxDeck = LIGHTBOX_DECK_ITEMS;

        this.driveUploadInputRef = useRef("driveUploadInput");

        this.state = useState({
            activeSection: "wwa-four-is",
            activeAdvFilter: "all",
            expandedAdvs: {},
            activeBmSlide: "map",
            selectedBmBlockKey: "1",
            lightboxIndex: -1,
            imageErrors: {},
            jumpbarTop: 0,
            showPdfAndDrive: false,
            driveSignedIn: Boolean(getCachedDriveToken()),
            driveUser: getCurrentDriveUser(),
            driveAuthBusy: false,
            driveLoading: false,
            driveUploading: false,
            driveMutating: false,
            driveError: "",
            driveNotice: "",
            driveSearchQuery: "",
            driveFiles: [],
            folderFormOpen: false,
            newFolderName: "",
            pendingAction: null,
            activeDriveFile: null,
            previewUrl: WHO_WE_ARE_PDF_URL,
            previewTitle: "Mansmith - Who We Are.pdf",
            previewIsBlob: false,
        });

        this._unsubDriveAuth = null;
        this._activeBlobUrl = null;
        this._scrollTickPending = false;
        this._updateStickyAndActiveSection = () => {
            if (typeof window === "undefined" || typeof document === "undefined") return;
            const desktopHeader = document.querySelector(".ms-navbar.is-scrolled");
            const mobileHeader = document.querySelector(".ms-navbar-top-band.is-mobile-stuck");
            let stickyNavHeight = 0;
            if (desktopHeader && window.innerWidth >= 1024) {
                stickyNavHeight = Math.round(desktopHeader.getBoundingClientRect().height);
            } else if (mobileHeader && window.innerWidth < 1024) {
                stickyNavHeight = Math.round(mobileHeader.getBoundingClientRect().height);
            }
            if (this.state.jumpbarTop !== stickyNavHeight) {
                this.state.jumpbarTop = stickyNavHeight;
            }

            const jumpbarEl = document.querySelector(".ms-wwa-jumpbar");
            const jumpbarH = jumpbarEl ? Math.round(jumpbarEl.getBoundingClientRect().height) : 48;
            const probeY = stickyNavHeight + jumpbarH + 40;
            let currentId = SECTION_NAV_ITEMS[0].id;
            for (const item of SECTION_NAV_ITEMS) {
                const el = document.getElementById(item.id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                if (rect.top <= probeY) {
                    currentId = item.id;
                }
            }
            if (this.state.activeSection !== currentId) {
                this.state.activeSection = currentId;
            }
        };

        this._onWindowScroll = () => {
            if (this._scrollTickPending) return;
            this._scrollTickPending = true;
            window.requestAnimationFrame(() => {
                this._scrollTickPending = false;
                this._updateStickyAndActiveSection();
            });
        };

        this._onKeyDown = (ev) => {
            if (this.state.lightboxIndex < 0) return;
            if (ev.key === "Escape") {
                this.onCloseLightbox();
            } else if (ev.key === "ArrowRight") {
                this.onStepLightbox(1);
            } else if (ev.key === "ArrowLeft") {
                this.onStepLightbox(-1);
            }
        };

        useEffect(
            () => {
                setScrollLock("wwa-lightbox", this.state.lightboxIndex >= 0);
            },
            () => [this.state.lightboxIndex]
        );

        onMounted(() => {
            if (typeof window !== "undefined") {
                window.addEventListener("keydown", this._onKeyDown);
                window.addEventListener("scroll", this._onWindowScroll, { passive: true });
                window.addEventListener("resize", this._onWindowScroll, { passive: true });
                this._updateStickyAndActiveSection();
            }
            this._unsubDriveAuth = initDriveAuth(
                (user) => {
                    this.state.driveSignedIn = true;
                    this.state.driveUser = user;
                    this.state.driveError = "";
                    if (this.state.showPdfAndDrive && this.state.driveFiles.length === 0) {
                        this.loadDriveFiles();
                    }
                },
                () => {
                    this.state.driveSignedIn = false;
                    this.state.driveUser = null;
                    this.state.driveFiles = [];
                }
            );
        });

        onWillUnmount(() => {
            if (typeof window !== "undefined") {
                window.removeEventListener("keydown", this._onKeyDown);
                window.removeEventListener("scroll", this._onWindowScroll);
                window.removeEventListener("resize", this._onWindowScroll);
            }
            setScrollLock("wwa-lightbox", false);
            this._revokePreviewBlob();
            if (this._unsubDriveAuth) {
                this._unsubDriveAuth();
                this._unsubDriveAuth = null;
            }
        });
    }

    get filteredAdvocacies() {
        if (this.state.activeAdvFilter === "all") {
            return this.advocacies;
        }
        return this.advocacies.filter(
            (adv) => adv.filterKey === this.state.activeAdvFilter
        );
    }

    get activeBusinessSlide() {
        return (
            this.businessModelSlides.find(
                (slide) => slide.key === this.state.activeBmSlide
            ) || this.businessModelSlides[0]
        );
    }

    get activeBmBlockDetail() {
        return (
            this.businessModelBlocks.find(
                (blk) => blk.key === this.state.selectedBmBlockKey
            ) || this.businessModelBlocks[0]
        );
    }

    get activeBmBlockPosition() {
        const idx = this.businessModelBlocks.findIndex(
            (blk) => blk.key === this.state.selectedBmBlockKey
        );
        return idx >= 0 ? idx + 1 : 1;
    }

    get hasAnyExpandableVisibleAdvs() {
        return this.filteredAdvocacies.some((adv) => this.hasOverflowHighlights(adv));
    }

    get areAllVisibleAdvsExpanded() {
        const expandable = this.filteredAdvocacies.filter((adv) =>
            this.hasOverflowHighlights(adv)
        );
        if (!expandable.length) return false;
        return expandable.every((adv) => this.isAdvExpanded(adv.number));
    }

    get activeLightboxItem() {
        if (
            this.state.lightboxIndex < 0 ||
            this.state.lightboxIndex >= this.lightboxDeck.length
        ) {
            return null;
        }
        return this.lightboxDeck[this.state.lightboxIndex];
    }

    get jumpbarStyle() {
        return `top: ${this.state.jumpbarTop}px;`;
    }

    isAdvExpanded(advNumber) {
        return Boolean(this.state.expandedAdvs[advNumber]);
    }

    hasOverflowHighlights(adv) {
        return Array.isArray(adv?.highlights) && adv.highlights.length > 2;
    }

    getVisibleHighlights(adv) {
        if (!adv || !Array.isArray(adv.highlights)) return [];
        if (this.isAdvExpanded(adv.number) || adv.highlights.length <= 2) {
            return adv.highlights;
        }
        return adv.highlights.slice(0, 2);
    }

    getHiddenHighlightCount(adv) {
        if (!adv || !Array.isArray(adv.highlights)) return 0;
        return Math.max(0, adv.highlights.length - 2);
    }

    onToggleAdvExpand(advNumber) {
        if (!advNumber) return;
        this.state.expandedAdvs[advNumber] = !this.state.expandedAdvs[advNumber];
    }

    onToggleExpandAllVisibleAdvs() {
        const targetState = !this.areAllVisibleAdvsExpanded;
        for (const adv of this.filteredAdvocacies) {
            if (this.hasOverflowHighlights(adv)) {
                this.state.expandedAdvs[adv.number] = targetState;
            }
        }
    }

    onSelectAdvFilter(filterKey) {
        this.state.activeAdvFilter = filterKey;
    }

    onAdvFilterKeyDown(ev, currentIndex) {
        const len = this.advocacyFilters.length;
        if (!len) return;
        let nextIdx = -1;
        if (ev.key === "ArrowRight") nextIdx = (currentIndex + 1) % len;
        else if (ev.key === "ArrowLeft") nextIdx = (currentIndex - 1 + len) % len;
        else if (ev.key === "Home") nextIdx = 0;
        else if (ev.key === "End") nextIdx = len - 1;
        if (nextIdx < 0) return;
        ev.preventDefault();
        const nextFilter = this.advocacyFilters[nextIdx];
        this.onSelectAdvFilter(nextFilter.key);
        const btn = document.getElementById(`ms-wwa-adv-tab-${nextFilter.key}`);
        btn?.focus();
    }

    onSelectBmSlide(slideKey) {
        this.state.activeBmSlide = slideKey;
    }

    onBmTabKeyDown(ev, currentIndex) {
        const len = this.businessModelSlides.length;
        if (!len) return;
        let nextIdx = -1;
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
            nextIdx = (currentIndex + (ev.key === "ArrowRight" ? 1 : -1) + len) % len;
        }
        if (nextIdx < 0) return;
        ev.preventDefault();
        const nextSlide = this.businessModelSlides[nextIdx];
        this.onSelectBmSlide(nextSlide.key);
        const btn = document.getElementById(`ms-wwa-bm-tab-${nextSlide.key}`);
        btn?.focus();
    }

    onSelectBmBlock(blockKey) {
        if (!blockKey) return;
        this.state.selectedBmBlockKey = blockKey;
        if (this.state.activeBmSlide !== "map") {
            this.state.activeBmSlide = "map";
        }
    }

    onStepBmBlock(delta) {
        const len = this.businessModelBlocks.length;
        if (!len) return;
        const currIdx = this.businessModelBlocks.findIndex(
            (blk) => blk.key === this.state.selectedBmBlockKey
        );
        const safeIdx = currIdx >= 0 ? currIdx : 0;
        const nextBlock = this.businessModelBlocks[(safeIdx + delta + len) % len];
        if (nextBlock) {
            this.state.selectedBmBlockKey = nextBlock.key;
        }
    }

    onJumpToSection(sectionId) {
        this.state.activeSection = sectionId;
        if (typeof document !== "undefined") {
            const target = document.getElementById(sectionId);
            if (target) {
                const desktopNav = document.querySelector(".ms-navbar");
                const mobileNav = document.querySelector(".ms-navbar-top-band");
                const navH =
                    window.innerWidth >= 1024
                        ? desktopNav?.getBoundingClientRect().height || 68
                        : mobileNav?.getBoundingClientRect().height || 64;
                const jumpbarH =
                    document.querySelector(".ms-wwa-jumpbar")?.getBoundingClientRect().height || 48;
                smoothScrollToElement(target, Math.round(navH + jumpbarH + 8), 540);
            }
        }
    }

    onOpenLightboxById(itemId) {
        const idx = this.lightboxDeck.findIndex((item) => item.id === itemId);
        this.state.lightboxIndex = idx >= 0 ? idx : 0;
    }

    onSelectLightboxIndex(index) {
        if (index < 0 || index >= this.lightboxDeck.length) return;
        this.state.lightboxIndex = index;
    }

    onStepLightbox(delta) {
        const len = this.lightboxDeck.length;
        if (!len) return;
        const curr = this.state.lightboxIndex < 0 ? 0 : this.state.lightboxIndex;
        this.state.lightboxIndex = (curr + delta + len) % len;
    }

    onCloseLightbox() {
        this.state.lightboxIndex = -1;
    }

    onImageError(errorKey) {
        if (!errorKey) return;
        this.state.imageErrors[errorKey] = true;
    }

    onBackHome() {
        this.store.openPage("home", "top");
    }

    onBackToAbout() {
        this.store.openPage("about");
    }

    onInquire() {
        this.store.jumpToInquiry("Mansmith Institutional Profile & Advocacy Inquiry");
    }

    onTogglePdfAndDrive() {
        this.state.showPdfAndDrive = !this.state.showPdfAndDrive;
        if (this.state.showPdfAndDrive && this.state.driveSignedIn && this.state.driveFiles.length === 0) {
            this.loadDriveFiles();
        }
    }

    _revokePreviewBlob() {
        if (this._activeBlobUrl) {
            try {
                URL.revokeObjectURL(this._activeBlobUrl);
            } catch {
                // Ignore revoke errors
            }
            this._activeBlobUrl = null;
        }
    }

    _handleDriveError(err) {
        if (err && (err.code === "AUTH_EXPIRED" || err.code === "AUTH_REQUIRED")) {
            this.state.driveSignedIn = false;
            this.state.driveFiles = [];
        }
        this.state.driveError =
            (err && err.message) || "Google Drive operation failed. Please try again.";
    }

    async onGoogleDriveSignIn() {
        this.state.driveAuthBusy = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        try {
            const { user } = await googleDriveSignIn();
            this.state.driveSignedIn = true;
            this.state.driveUser = user;
            this.state.driveNotice = `Connected to Google Drive as ${user.email || user.displayName}.`;
            await this.loadDriveFiles();
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveAuthBusy = false;
        }
    }

    async onGoogleDriveSignOut() {
        this.state.driveAuthBusy = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        this.state.pendingAction = null;
        try {
            await googleDriveSignOut();
            this.state.driveSignedIn = false;
            this.state.driveUser = null;
            this.state.driveFiles = [];
            this.state.activeDriveFile = null;
            this._revokePreviewBlob();
            this.state.previewUrl = WHO_WE_ARE_PDF_URL;
            this.state.previewTitle = "Mansmith - Who We Are.pdf";
            this.state.previewIsBlob = false;
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveAuthBusy = false;
        }
    }

    async loadDriveFiles() {
        if (!this.state.driveSignedIn) return;
        this.state.driveLoading = true;
        this.state.driveError = "";
        try {
            const files = await listDriveFiles({
                searchQuery: this.state.driveSearchQuery,
                pageSize: 25,
            });
            this.state.driveFiles = files;
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveLoading = false;
        }
    }

    async onSearchDriveSubmit() {
        await this.loadDriveFiles();
    }

    async onSaveWhoWeAreToDrive() {
        this.state.driveUploading = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        try {
            const created = await saveLocalPdfToDrive({
                url: WHO_WE_ARE_PDF_URL,
                fileName: "Mansmith - Who We Are.pdf",
            });
            this.state.driveNotice = `Saved "${created.name}" to your Google Drive.`;
            await this.loadDriveFiles();
            if (created?.id) {
                await this.onPreviewDriveFile(created);
            }
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveUploading = false;
        }
    }

    onTriggerDriveUpload() {
        this.driveUploadInputRef.el?.click();
    }

    async onDriveFileSelected(ev) {
        const input = ev?.target;
        const file = input?.files?.[0];
        if (!file) return;
        this.state.driveUploading = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        try {
            const created = await uploadBrowserFileToDrive(file);
            this.state.driveNotice = `Uploaded "${created.name}" to Google Drive.`;
            await this.loadDriveFiles();
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveUploading = false;
            if (input) {
                input.value = "";
            }
        }
    }

    onToggleFolderForm() {
        this.state.folderFormOpen = !this.state.folderFormOpen;
        this.state.newFolderName = "";
        this.state.driveError = "";
    }

    async onCreateFolderSubmit() {
        const name = this.state.newFolderName.trim();
        if (!name) {
            this.state.driveError = "Please enter a folder name.";
            return;
        }
        this.state.driveMutating = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        try {
            const created = await createDriveFolder(name);
            this.state.folderFormOpen = false;
            this.state.newFolderName = "";
            this.state.driveNotice = `Created folder "${created.name}" in Google Drive.`;
            await this.loadDriveFiles();
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveMutating = false;
        }
    }

    async onPreviewDriveFile(file) {
        if (!file || file.mimeType === "application/vnd.google-apps.folder") return;
        this.state.driveLoading = true;
        this.state.driveError = "";
        try {
            const { blobUrl } = await fetchDrivePreviewBlobUrl(file);
            this._revokePreviewBlob();
            this._activeBlobUrl = blobUrl;
            this.state.activeDriveFile = file;
            this.state.previewUrl = blobUrl;
            this.state.previewTitle = file.name || "Google Drive Document";
            this.state.previewIsBlob = true;
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveLoading = false;
        }
    }

    onResetLocalPreview() {
        this._revokePreviewBlob();
        this.state.activeDriveFile = null;
        this.state.previewUrl = WHO_WE_ARE_PDF_URL;
        this.state.previewTitle = "Mansmith - Who We Are.pdf";
        this.state.previewIsBlob = false;
    }

    onRequestRenameFile(file) {
        this.state.driveError = "";
        this.state.pendingAction = {
            type: "rename",
            file,
            newName: file.name || "",
        };
    }

    onRequestDeleteFile(file) {
        this.state.driveError = "";
        this.state.pendingAction = {
            type: "delete",
            file,
            newName: file.name || "",
        };
    }

    onCancelPendingAction() {
        this.state.pendingAction = null;
    }

    async onConfirmPendingAction() {
        const pending = this.state.pendingAction;
        if (!pending || !pending.file) return;
        this.state.driveMutating = true;
        this.state.driveError = "";
        this.state.driveNotice = "";
        try {
            if (pending.type === "delete") {
                await deleteDriveFile(pending.file.id);
                if (this.state.activeDriveFile?.id === pending.file.id) {
                    this.onResetLocalPreview();
                }
                this.state.driveNotice = `Deleted "${pending.file.name}" from Google Drive.`;
            } else if (pending.type === "rename") {
                const nextName = String(pending.newName || "").trim();
                if (!nextName) {
                    this.state.driveError = "Please enter a new name.";
                    this.state.driveMutating = false;
                    return;
                }
                const updated = await renameDriveFile(pending.file.id, nextName);
                if (this.state.activeDriveFile?.id === pending.file.id) {
                    this.state.activeDriveFile = updated;
                    this.state.previewTitle = updated.name;
                }
                this.state.driveNotice = `Renamed file to "${updated.name}".`;
            }
            this.state.pendingAction = null;
            await this.loadDriveFiles();
        } catch (err) {
            this._handleDriveError(err);
        } finally {
            this.state.driveMutating = false;
        }
    }

    getDriveTypeLabel(mimeType) {
        if (mimeType === "application/vnd.google-apps.folder") return "Folder";
        if (mimeType === "application/pdf") return "PDF";
        if (mimeType === "application/vnd.google-apps.document") return "Doc";
        if (mimeType === "application/vnd.google-apps.spreadsheet") return "Sheet";
        if (mimeType === "application/vnd.google-apps.presentation") return "Slides";
        return "File";
    }

    formatDriveSize(bytes) {
        const n = Number(bytes);
        if (!Number.isFinite(n) || n <= 0) return "";
        if (n < 1024) return `${n} B`;
        if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
        return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    }
}

registry
    .category("public_components")
    .add("mansmith_v2.WhoWeArePage", WhoWeArePage);
