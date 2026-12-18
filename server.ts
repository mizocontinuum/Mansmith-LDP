import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    AWARD_PROGRAMS,
    DEFAULT_EVENT_BANNER,
    IN_HOUSE_MODULES,
    SEMINAR_PROGRAMS,
} from "./src/owl_app/data/mansmith_catalog.js";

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
    programs: SEMINAR_PROGRAMS.map((p) => ({
        code: p.id,
        name: p.title,
        subtitle: p.subtitle,
        category: p.category,
        discipline: p.discipline,
        schedule_status: p.scheduleStatus,
        date_label: p.dateLabel,
        month_label: p.monthLabel,
        day_label: p.dayLabel,
        time_label: p.timeLabel,
        start_date_label: p.startDateLabel,
        end_date_label: p.endDateLabel,
        registration_deadline: p.registrationDeadline,
        format_label: p.formatLabel,
        venue_label: p.venueLabel,
        image_url: p.imageUrl,
        poster_crop: p.posterCrop,
        faculty: p.faculty,
        audience: p.audience,
        price_php: p.pricePhp,
        price_note: p.priceNote,
    })),
    awards: AWARD_PROGRAMS.map((a, idx) => ({
        code: a.id,
        index_label: String(idx + 1).padStart(2, "0"),
        acronym: a.acronym,
        name: a.name,
        track: a.track,
        cadence: a.cadence,
        crop_class: `is-${a.logoKey}`,
        tagline: a.tagline,
        description: a.description,
        eligibility: a.eligibility,
    })),
    inhouse: IN_HOUSE_MODULES.map((m) => ({
        code: m.id,
        index_label: m.index,
        name: m.name,
        icon_key: m.iconKey,
        pillar_tag: m.pillarTag,
        audience: m.audience,
        delivery_format: m.deliveryFormat,
        summary: m.summary,
        bullet_points: m.bullets.join("\n"),
    })),
};

// Backend-configurable spotlight event banner
interface EventBannerConfig {
    enabled: boolean;
    program_code: string | null;
    badge_label: string;
    title: string;
    format_label: string;
    start_date_label: string;
    end_date_label: string;
    registration_deadline: string;
    deadline_caption: string;
    cta_label: string;
    updated_at: string;
}

let eventBannerConfig: EventBannerConfig = {
    enabled: DEFAULT_EVENT_BANNER.enabled,
    program_code: DEFAULT_EVENT_BANNER.programId,
    badge_label: DEFAULT_EVENT_BANNER.badgeLabel,
    title: DEFAULT_EVENT_BANNER.title,
    format_label: DEFAULT_EVENT_BANNER.formatLabel,
    start_date_label: DEFAULT_EVENT_BANNER.startLabel,
    end_date_label: DEFAULT_EVENT_BANNER.endLabel,
    registration_deadline: DEFAULT_EVENT_BANNER.deadlineLabel,
    deadline_caption: DEFAULT_EVENT_BANNER.deadlineCaption,
    cta_label: DEFAULT_EVENT_BANNER.ctaLabel,
    updated_at: new Date().toISOString(),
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
        res.json({
            ...SEED_CATALOG,
            event_banner: eventBannerConfig,
        });
    });

    app.get("/mansmith/api/event-banner", (_req: Request, res: Response) => {
        res.json({ ok: true, event_banner: eventBannerConfig });
    });

    app.post("/mansmith/api/event-banner", (req: Request, res: Response) => {
        const params = extractBodyParams(req);
        const requestedCode =
            typeof params.program_code === "string" ? params.program_code.trim() : undefined;
        const matchedProgram = requestedCode
            ? SEED_CATALOG.programs.find((p) => p.code === requestedCode)
            : undefined;

        eventBannerConfig = {
            enabled:
                typeof params.enabled === "boolean"
                    ? params.enabled
                    : eventBannerConfig.enabled,
            program_code:
                requestedCode !== undefined
                    ? requestedCode || null
                    : eventBannerConfig.program_code,
            badge_label:
                String(params.badge_label ?? eventBannerConfig.badge_label).trim() ||
                "Upcoming Event",
            title:
                String(
                    params.title ?? matchedProgram?.name ?? eventBannerConfig.title
                ).trim() || eventBannerConfig.title,
            format_label:
                String(
                    params.format_label ??
                        matchedProgram?.format_label ??
                        eventBannerConfig.format_label
                ).trim() || eventBannerConfig.format_label,
            start_date_label:
                String(
                    params.start_date_label ??
                        matchedProgram?.start_date_label ??
                        eventBannerConfig.start_date_label
                ).trim() || eventBannerConfig.start_date_label,
            end_date_label:
                String(
                    params.end_date_label ??
                        matchedProgram?.end_date_label ??
                        eventBannerConfig.end_date_label
                ).trim() || eventBannerConfig.end_date_label,
            registration_deadline:
                String(
                    params.registration_deadline ??
                        matchedProgram?.registration_deadline ??
                        eventBannerConfig.registration_deadline
                ).trim() || eventBannerConfig.registration_deadline,
            deadline_caption:
                String(
                    params.deadline_caption ?? eventBannerConfig.deadline_caption
                ).trim() || "Register By",
            cta_label:
                String(params.cta_label ?? eventBannerConfig.cta_label).trim() ||
                "Reserve Seat",
            updated_at: new Date().toISOString(),
        };

        return res.json({ ok: true, event_banner: eventBannerConfig });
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

    const staticDir = path.resolve(__dirname, isProduction ? "dist" : "public");
    app.use(express.static(staticDir));
    app.use(["/mansmith_v2", "/assets"], (_req: Request, res: Response) => {
        res.status(404).type("text/plain").send("Asset not found");
    });

    if (!isProduction) {
        const { createServer: createViteServer } = await import("vite");
        const vite = await createViteServer({
            server: { middlewareMode: true, hmr: false, ws: false },
            appType: "spa",
        });
        app.use(vite.middlewares);
    } else {
        app.use((_req: Request, res: Response) => {
            const indexPath = path.join(staticDir, "index.html");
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
