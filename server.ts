import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    AWARD_PROGRAMS,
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
