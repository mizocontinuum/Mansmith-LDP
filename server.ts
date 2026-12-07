import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface InquiryRecord {
    id: number;
    name: string;
    organization: string;
    email: string;
    phone: string;
    topic: string;
    message: string;
    state: "new" | "contacted" | "archived";
    submitted_at: string;
}

interface ReservationRecord {
    id: number;
    name: string;
    delegate_email: string;
    seat_count: number;
    total_amount: number;
    line_summary: string;
    state: "pending" | "confirmed" | "cancelled";
    submitted_at: string;
}

const SEED_CATALOG = {
    testimonials: [
        {
            index_label: "01",
            metric_value: "500%",
            outcome: "5-Year Sales Growth",
            quote: "By applying the marketing knowledge we learned from regularly attending trainings by Mansmith & Fielders, we were able to grow the sales of Bioderm Family Soap 500% in five years. This, in a category that is growing by less than 5% a year. What’s more, our brand now has its own slice whenever a pie chart is presented to show market share. Whereas before, we were anonymously lumped under the slice called “others”. Thanks to Josiah. The one on one session with you was especially helpful!",
            author: "Stanley",
            role: "VP, IPI Cebu",
            program_tag: "Executive Marketing & Advisory",
        },
        {
            index_label: "02",
            metric_value: "Margin+",
            outcome: "Pack-Price Architecture",
            quote: "Instead of defaulting to margin-eroding trade discounts during a slow quarter, our commercial leads rebuilt our pack-price architecture after attending the Mansmith strategy workshops. We protected contribution margin across modern trade while expanding regional distributor depth.",
            author: "Commercial Director",
            role: "Consumer Goods Enterprise, Metro Manila",
            program_tag: "Market-Driving Innovation",
        },
        {
            index_label: "03",
            metric_value: "2 Qtrs",
            outcome: "Multi-Year SLA Retainers",
            quote: "Our key account managers walked away with a common language for mapping enterprise buying committees. Within two quarters of our custom in-house cohort, our team moved renewal conversations from unit pricing to multi-year service agreements.",
            author: "VP for Enterprise Sales",
            role: "Industrial & Logistics Group",
            program_tag: "In-House Commercial Cohort",
        },
        {
            index_label: "04",
            metric_value: "90 Days",
            outcome: "Cross-Team Ownership",
            quote: "Having both marketing and operations leaders in the same Mansmith workshop closed long-standing blind spots. Every department left with explicit 90-day ownership and clear metrics instead of generic frameworks.",
            author: "Managing Director",
            role: "Retail & Distribution Network",
            program_tag: "Executive Strategy Lab",
        },
    ],
    publications: [
        {
            index_label: "01",
            name: "The Mansmith Mentors' Lens: The 8 P's of Marketing",
            editors: "Edited by Chiqui Escareal-Go · With Mansmith Mentors",
            format_label: "Paperback Anthology",
            summary:
                "Essential practitioner perspectives uniting positioning, product, packaging, pricing, placement, people, promotions, and profit protection in one desk reference.",
            topics: "Value Architecture · Brand Positioning · Channel Execution",
            shopee_url: "https://shopee.ph/search?keyword=The%20Mansmith%20Mentors%20Lens",
        },
        {
            index_label: "02",
            name: "Marketing Breakthroughs from Trials",
            editors: "Edited by Chiqui Escareal-Go & Ned Roberto",
            format_label: "Turnaround Case Volume",
            summary:
                "First-hand Philippine business turnaround lessons documenting how brands overcame stagnant categories, trade pressure, and commercial headwinds.",
            topics: "Turnaround Strategy · Pricing Discipline · Category Growth",
            shopee_url:
                "https://shopee.ph/search?keyword=Marketing%20Breakthroughs%20from%20Trials%20Mansmith",
        },
        {
            index_label: "03",
            name: "RISING: Inspiring Stories of Resilience and Hope",
            editors: "40th Anniversary Commemorative Edition · 50 Leaders",
            format_label: "Hardbound / Special Edition",
            summary:
                "Fifty candid leadership stories from Filipino founders and executives navigating pivotal transitions with grit, clarity, and commercial stewardship.",
            topics: "Founder Resilience · Trust Leadership · Long-Term Stewardship",
            shopee_url: "https://shopee.ph/search?keyword=RISING%20Mansmith%20and%20Fielders",
        },
    ],
    programs: [
        {
            code: "prog-consumer-behavior",
            name: "15th Understanding Consumer Behavior and Psychology in Marketing",
            subtitle:
                "Behavioral insights, subconscious buyer triggers, and modern positioning in Philippine markets",
            category: "Public Schedule",
            discipline: "Marketing",
            schedule_status: "scheduled",
            date_label: "January 19, 2026",
            month_label: "JAN",
            day_label: "19",
            time_label: "9 AM – 5 PM",
            format_label: "Face-to-Face Seminar",
            venue_label: "Ortigas Center, Pasig City",
            image_url: "/mansmith_v2/static/src/img/event_consumer_behavior.png",
            poster_crop: true,
            faculty: "Chiqui Escareal-Go",
            audience:
                "Marketing Directors, Brand Managers, Consumer Insights Leads, and Commercial Planners",
            price_php: 8800,
            price_note: "Full-day Face-to-Face seminar · Lunch & workbook included",
        },
        {
            code: "prog-prosperity-forum",
            name: "2026 Mansmith Prosperity Forum",
            subtitle: "How to Pivot, Re-Think, and Rebuild Trust in a Soft Economy",
            category: "Conferences",
            discipline: "Leadership",
            schedule_status: "scheduled",
            date_label: "December 2, 2026",
            month_label: "DEC",
            day_label: "02",
            time_label: "1:30 PM – 5:00 PM",
            format_label: "Live via Zoom",
            venue_label: "Live via Zoom",
            image_url: "/mansmith_v2/static/src/img/prosperity-forum.jpg",
            poster_crop: false,
            faculty: "Chiqui Escareal-Go & Josiah Go",
            audience: "CEOs, Founders, General Managers, and Senior Commercial Leaders",
            price_php: 4500,
            price_note: "Per seat · Group rates available",
        },
        {
            code: "prog-market-driving-summit",
            name: "Market-Driving Innovation Summit",
            subtitle: "Creating uncontested value propositions across B2B and consumer markets",
            category: "Conferences",
            discipline: "Innovation",
            schedule_status: "scheduled",
            date_label: "October 15, 2026",
            month_label: "OCT",
            day_label: "15",
            time_label: "9:00 AM – 4:30 PM",
            format_label: "Makati & Hybrid",
            venue_label: "Makati & Live Stream",
            image_url: "/mansmith_v2/static/src/img/business_summit_stage_1796098113728.jpg",
            poster_crop: false,
            faculty: "Josiah Go & Chiqui Escareal-Go",
            audience: "Chief Marketing Officers, Product Directors, and Category Heads",
            price_php: 8500,
            price_note: "Full-day pass with digital workbook",
        },
        {
            code: "prog-b2b-account-growth",
            name: "Strategic Key Account & B2B Sales Mastery",
            subtitle: "Protecting margins and expanding wallet share in enterprise accounts",
            category: "Public Schedule",
            discipline: "Sales",
            schedule_status: "scheduled",
            date_label: "November 12–13, 2026",
            month_label: "NOV",
            day_label: "12",
            time_label: "9:00 AM – 12:30 PM",
            format_label: "Live via Zoom",
            venue_label: "Live via Zoom",
            image_url: "/mansmith_v2/static/src/img/track_sales_studio_1796107699298.jpg",
            poster_crop: false,
            faculty: "Mansmith Commercial Practice",
            audience: "National Sales Managers, Key Account Directors, and B2B Leads",
            price_php: 7800,
            price_note: "2-morning certification track",
        },
        {
            code: "prog-sales-force-cadence",
            name: "Sales Force Performance & Channel Management",
            subtitle: "Quota architecture, territory productivity, and trade margin governance",
            category: "Public Schedule",
            discipline: "Sales Management",
            schedule_status: "scheduled",
            date_label: "November 19, 2026",
            month_label: "NOV",
            day_label: "19",
            time_label: "9:00 AM – 4:00 PM",
            format_label: "Live via Zoom",
            venue_label: "Live via Zoom",
            image_url: "/mansmith_v2/static/src/img/track_sales_management_studio_1796107698780.jpg",
            poster_crop: false,
            faculty: "Mansmith Commercial Practice",
            audience: "VP Sales, Regional Sales Managers, and Trade Marketing Heads",
            price_php: 6800,
            price_note: "Full-day workshop with channel toolkit",
        },
        {
            code: "prog-entrepreneurial-scale",
            name: "Entrepreneurial Growth & Margin Blueprint",
            subtitle:
                "Unit economics, differentiated positioning, and resilient founder operating cadence",
            category: "Public Schedule",
            discipline: "Entrepreneurship",
            schedule_status: "scheduled",
            date_label: "December 8, 2026",
            month_label: "DEC",
            day_label: "08",
            time_label: "1:00 PM – 5:00 PM",
            format_label: "Live via Zoom",
            venue_label: "Live via Zoom",
            image_url: "/mansmith_v2/static/src/img/track_entrepreneurship_studio_1796107700940.jpg",
            poster_crop: false,
            faculty: "Josiah Go & Day 8 Faculty",
            audience: "Founders, MSME Owners, and Second-Generation Enterprise Leaders",
            price_php: 5500,
            price_note: "Interactive half-day founder sprint",
        },
        {
            code: "prog-brand-architecture",
            name: "Brand Positioning & Product Portfolio Strategy",
            subtitle: "Clarifying product roles to eliminate cannibalization across SKUs",
            category: "Public Schedule",
            discipline: "Product Strategy",
            schedule_status: "scheduled",
            date_label: "November 24, 2026",
            month_label: "NOV",
            day_label: "24",
            time_label: "1:00 PM – 5:00 PM",
            format_label: "Live via Zoom",
            venue_label: "Live via Zoom",
            image_url: "/mansmith_v2/static/src/img/track_strategy_studio_1796107699392.jpg",
            poster_crop: false,
            faculty: "Chiqui Escareal-Go",
            audience: "Brand Managers, Product Leads, and Founder-Operators",
            price_php: 5200,
            price_note: "Per participant · Case kit included",
        },
        {
            code: "prog-inhouse-strategy",
            name: "Executive Strategy & Pivot Lab (In-House)",
            subtitle:
                "Bespoke team workshop calibrated to your company financials and competitive landscape",
            category: "In-House",
            discipline: "Leadership",
            schedule_status: "custom",
            date_label: "Scheduled by Cohort",
            month_label: "OPEN",
            day_label: "Q1",
            time_label: "4 to 12 Hours",
            format_label: "On-Site or Live Virtual",
            venue_label: "Client Boardroom or Live Virtual",
            image_url: "/mansmith_v2/static/src/img/executive_boardroom_seminar_1796098113248.jpg",
            poster_crop: false,
            faculty: "Mansmith Senior Faculty",
            audience: "Executive Committees, BU Heads, and Cross-Functional Leadership Teams",
            price_php: 185000,
            price_note: "Up to 25 executives · Includes pre-work audit",
        },
    ],
    awards: [
        {
            code: "award-ymma",
            index_label: "01",
            acronym: "YMMA",
            name: "Mansmith Young Market Masters Awards",
            track: "Marketing & Mentorship",
            cadence: "Annual Recognition · Since 2006",
            crop_class: "is-ymma",
            tagline:
                "Open for 35 years old and below who excel in marketing, sales and entrepreneurship.",
            description:
                "The premier national distinction honoring high-performing young Filipino leaders aged 35 and below who deliver measurable business turnarounds and category growth.",
            eligibility:
                "Marketing, sales, digital, innovation, and entrepreneurial leaders aged 35 years and below.",
        },
        {
            code: "award-innovation",
            index_label: "02",
            acronym: "MIA",
            name: "Mansmith Innovation Awards",
            track: "Innovation & Sales",
            cadence: "Annual Recognition · Global & Local",
            crop_class: "is-innovation",
            tagline:
                "This award seeks to recognize Filipino innovators and inspire future innovators, and for both to be celebrated not just in the Philippines but also globally.",
            description:
                "Recognizing trailblazing Filipino innovators transforming products, services, and business models across industries while inspiring the next wave of creators worldwide.",
            eligibility:
                "Filipino founders, intrapreneurs, and product/service teams delivering verifiable breakthrough innovation.",
        },
        {
            code: "award-mmma",
            index_label: "03",
            acronym: "MMMA",
            name: "Mansmith Market Masters Awards",
            track: "Marketing & Mentorship",
            cadence: "Senior Mentorship Recognition",
            crop_class: "is-mmma",
            tagline:
                "First and only mentoring recognition for senior marketers, based not on corporate performance, but on mentoring of Mansmith YMMA Winners.",
            description:
                "Created to honor seasoned marketing and commercial executives whose guidance and coaching helped shape Mansmith Young Market Masters Awardees.",
            eligibility:
                "Senior marketing executives and leaders who directly mentored Mansmith YMMA winners.",
        },
        {
            code: "award-we",
            index_label: "04",
            acronym: "WE AWARDS",
            name: "The WE Awards for Purposeful Entrepreneurship",
            track: "Entrepreneurship",
            cadence: "Purposeful Entrepreneurship",
            crop_class: "is-we-awards",
            tagline:
                "For successful entrepreneurs who are able to balance business and family while leading or helping communities to thrive.",
            description:
                "Celebrating values-driven entrepreneurs who build resilient, profitable enterprises without sacrificing family stewardship or community upliftment.",
            eligibility:
                "Founders and entrepreneurs demonstrating sustained business performance, family stewardship, and civic impact.",
        },
        {
            code: "award-sales-masters",
            index_label: "05",
            acronym: "MSMA",
            name: "Mansmith Sales Masters Awards",
            track: "Innovation & Sales",
            cadence: "First-of-Its-Kind Sales Distinction",
            crop_class: "is-sales-masters",
            tagline:
                "The first-of-its-kind industry recognition honors sales professionals who aspire to drive the industry forward with integrity in the Philippines, inspiring networks along the way.",
            description:
                "Dedicated to exemplary Philippine sales leaders who elevate commercial discipline, ethical client relationships, and high-trust network leadership.",
            eligibility:
                "High-impact Philippine sales leaders, VPs, directors, and frontline commercial builders.",
        },
    ],
    inhouse: [
        {
            code: "inhouse-market-intelligence",
            index_label: "01",
            name: "Generating Market Intelligence",
            icon_key: "market-intelligence",
            pillar_tag: "Field Insights & Competitive Sensing",
            audience: "Field Sales Teams, Trade Representatives, and Commercial Analysts",
            delivery_format: "On-Site or Live Virtual",
            summary:
                "Equipping frontline teams to capture actionable intelligence from customers, consumers, and competitors directly in the field.",
            bullet_points:
                "How to obtain relevant information from the customer, consumers, and competitors while on the field.",
        },
        {
            code: "inhouse-structured-selling",
            index_label: "02",
            name: "Structured Selling Process",
            icon_key: "selling-process",
            pillar_tag: "End-to-End Sales Execution",
            audience: "Sales Executives, Key Account Managers, and Territory Leads",
            delivery_format: "On-Site or Live Virtual",
            summary:
                "A disciplined six-step sales call methodology covering preparation, live presentation, objection handling, and post-call analysis.",
            bullet_points: [
                "Sales calls preparations: how to review plans, prepare sales tools, presentation materials, and mindset.",
                "Basic Call Procedures: a step by step process in executing the sales plan per customer.",
                "Effective Sales Presentation and Closing",
                "Procedures in handling objections using positive communication style",
                "How to analyze each call",
                "Preparations for the next day's sales coverage: analysis and closing sales reports.",
            ].join("\n"),
        },
        {
            code: "inhouse-time-management",
            index_label: "03",
            name: "Time Management Approaches",
            icon_key: "time-management",
            pillar_tag: "Coverage & Team Productivity",
            audience: "Sales Managers, Territory Supervisors, and Frontline Field Force",
            delivery_format: "On-Site or Live Virtual",
            summary:
                "Practical territory prioritization and daily routing habits built to maximize productive selling time.",
            bullet_points:
                "Deliver the highest performance and productivity among your sales teams",
        },
    ],
};

// In-memory persistence for inquiries and reservations
const inquiries: InquiryRecord[] = [];
const reservations: ReservationRecord[] = [];
let inquirySeq = 1;
let reservationSeq = 1;

function extractBodyParams(req: Request): Record<string, unknown> {
    const body = req.body;
    if (body && typeof body === "object") {
        if ("params" in body && body.params && typeof body.params === "object") {
            return body.params as Record<string, unknown>;
        }
        return body as Record<string, unknown>;
    }
    return {};
}

async function startServer(): Promise<void> {
    const app = express();
    const port = Number(process.env.PORT) || 3000;
    const isProduction = process.env.NODE_ENV === "production";

    app.use(express.json({ limit: "1mb" }));
    app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
        if (err && typeof err === "object" && "type" in err && (err as { type?: string }).type === "entity.parse.failed") {
            return res.status(400).json({ ok: false, error: "Invalid JSON payload." });
        }
        return next(err);
    });

    app.get("/mansmith/api/catalog", (_req: Request, res: Response) => {
        res.json(SEED_CATALOG);
    });

    app.post("/mansmith/api/inquiry", (req: Request, res: Response) => {
        const params = extractBodyParams(req);
        const cleanName = String(params.name ?? "").trim();
        const cleanEmail = String(params.email ?? "").trim();
        const cleanMessage = String(params.message ?? "").trim();
        const cleanTopic = String(params.topic ?? "2026 Mansmith Prosperity Forum").trim();

        if (!cleanName) {
            return res.json({ ok: false, error: "Please enter your full name." });
        }
        if (!EMAIL_RE.test(cleanEmail)) {
            return res.json({ ok: false, error: "Please enter a valid work email address." });
        }
        if (!cleanMessage) {
            return res.json({ ok: false, error: "Please share a brief note about your inquiry." });
        }

        const record: InquiryRecord = {
            id: inquirySeq++,
            name: cleanName,
            organization: String(params.organization ?? "").trim(),
            email: cleanEmail,
            phone: String(params.phone ?? "").trim(),
            topic: cleanTopic,
            message: cleanMessage,
            state: "new",
            submitted_at: new Date().toISOString(),
        };
        inquiries.unshift(record);
        if (inquiries.length > 500) {
            inquiries.length = 500;
        }

        return res.json({ ok: true, id: record.id });
    });

    app.post("/mansmith/api/reservation", (req: Request, res: Response) => {
        const params = extractBodyParams(req);
        const cleanEmail = String(params.delegate_email ?? "").trim();
        if (!EMAIL_RE.test(cleanEmail)) {
            return res.json({
                ok: false,
                error: "Enter a valid email address for booking confirmation.",
            });
        }

        const rawItems = Array.isArray(params.items) ? params.items : [];
        if (rawItems.length === 0) {
            return res.json({ ok: false, error: "Your registration bag is empty." });
        }

        let totalSeats = 0;
        let totalAmount = 0;
        const lines: string[] = [];

        for (const rawItem of rawItems) {
            const item = (rawItem && typeof rawItem === "object" ? rawItem : {}) as Record<
                string,
                unknown
            >;
            const qty = Math.min(500, Math.max(1, parseInt(String(item.quantity ?? 1), 10) || 1));
            const rawPrice = Number(item.pricePhp ?? 0);
            const price = Math.max(0, Number.isFinite(rawPrice) ? rawPrice : 0);
            const title = String(item.title ?? "Seminar Seat").trim() || "Seminar Seat";
            totalSeats += qty;
            totalAmount += qty * price;
            lines.push(`${qty}x ${title} (PHP ${price.toLocaleString("en-US")})`);
        }

        const id = reservationSeq++;
        const now = new Date();
        const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
        const reference = `MS-${stamp}-${id}`;

        const record: ReservationRecord = {
            id,
            name: reference,
            delegate_email: cleanEmail,
            seat_count: totalSeats,
            total_amount: totalAmount,
            line_summary: lines.join("\n"),
            state: "pending",
            submitted_at: now.toISOString(),
        };
        reservations.unshift(record);
        if (reservations.length > 500) {
            reservations.length = 500;
        }

        return res.json({ ok: true, id: record.id, reference });
    });

    if (!isProduction) {
        const publicDir = path.resolve(__dirname, "public");
        app.use(express.static(publicDir));
        app.use(["/mansmith_v2", "/assets"], (_req: Request, res: Response) => {
            res.status(404).type("text/plain").send("Asset not found");
        });
        const { createServer: createViteServer } = await import("vite");
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: "spa",
        });
        app.use(vite.middlewares);
    } else {
        const distDir = path.resolve(__dirname, "dist");
        app.use(express.static(distDir));
        app.use(["/mansmith_v2", "/assets"], (_req: Request, res: Response) => {
            res.status(404).type("text/plain").send("Asset not found");
        });
        app.use((_req: Request, res: Response) => {
            const indexPath = path.join(distDir, "index.html");
            if (fs.existsSync(indexPath)) {
                res.sendFile(indexPath);
            } else {
                res.status(404).send("Build artifacts not found. Run npm run build first.");
            }
        });
    }

    app.listen(port, "0.0.0.0", () => {
        console.log(`Mansmith Executive Showcase running at http://0.0.0.0:${port}`);
    });
}

startServer().catch((err) => {
    console.error("Server failed to start:", err);
    process.exit(1);
});
