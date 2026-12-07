/** @odoo-module **/

import { getApp, getApps, initializeApp } from "firebase/app";
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
} from "firebase/auth";
import firebaseConfig from "../../../firebase-applet-config.json";

export const SCOPES = [
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/drive.activity",
    "https://www.googleapis.com/auth/drive.activity.readonly",
    "https://www.googleapis.com/auth/drive.appdata",
    "https://www.googleapis.com/auth/drive.apps.readonly",
    "https://www.googleapis.com/auth/drive.file",
    "https://www.googleapis.com/auth/drive.install",
    "https://www.googleapis.com/auth/drive.meet.readonly",
    "https://www.googleapis.com/auth/drive.metadata",
    "https://www.googleapis.com/auth/drive.metadata.readonly",
    "https://www.googleapis.com/auth/drive.photos.readonly",
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/drive.scripts",
];

const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3";
const DRIVE_UPLOAD_BASE = "https://www.googleapis.com/upload/drive/v3";

let firebaseApp = null;
let firebaseAuth = null;
let googleProvider = null;

// Strictly in-memory token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken = null;
let currentDriveUser = null;

function ensureFirebaseAuth() {
    if (typeof window === "undefined") {
        return null;
    }
    if (!firebaseApp) {
        firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    }
    if (!firebaseAuth) {
        firebaseAuth = getAuth(firebaseApp);
    }
    if (!googleProvider) {
        googleProvider = new GoogleAuthProvider();
        for (const scope of SCOPES) {
            googleProvider.addScope(scope);
        }
        googleProvider.setCustomParameters({ prompt: "select_account" });
    }
    return { auth: firebaseAuth, provider: googleProvider };
}

export function initDriveAuth(onAuthSuccess, onAuthFailure) {
    const ctx = ensureFirebaseAuth();
    if (!ctx) {
        if (onAuthFailure) onAuthFailure();
        return () => {};
    }

    return onAuthStateChanged(ctx.auth, (user) => {
        if (user) {
            currentDriveUser = {
                uid: user.uid,
                displayName: user.displayName || user.email || "Google User",
                email: user.email || "",
                photoURL: user.photoURL || "",
            };
            if (cachedAccessToken) {
                if (onAuthSuccess) onAuthSuccess(currentDriveUser, cachedAccessToken);
            } else if (!isSigningIn) {
                cachedAccessToken = null;
                if (onAuthFailure) onAuthFailure();
            }
        } else {
            currentDriveUser = null;
            cachedAccessToken = null;
            if (onAuthFailure) onAuthFailure();
        }
    });
}

export async function googleDriveSignIn() {
    const ctx = ensureFirebaseAuth();
    if (!ctx) {
        throw new Error("Google Drive sign-in is only available in the browser.");
    }
    try {
        isSigningIn = true;
        const result = await signInWithPopup(ctx.auth, ctx.provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        if (!credential?.accessToken) {
            throw new Error("Unable to obtain Google Drive access token.");
        }
        cachedAccessToken = credential.accessToken;
        currentDriveUser = {
            uid: result.user.uid,
            displayName: result.user.displayName || result.user.email || "Google User",
            email: result.user.email || "",
            photoURL: result.user.photoURL || "",
        };
        return { user: currentDriveUser, accessToken: cachedAccessToken };
    } finally {
        isSigningIn = false;
    }
}

export function getCachedDriveToken() {
    return cachedAccessToken;
}

export function getCurrentDriveUser() {
    return currentDriveUser;
}

export async function googleDriveSignOut() {
    const ctx = ensureFirebaseAuth();
    cachedAccessToken = null;
    currentDriveUser = null;
    if (ctx) {
        await signOut(ctx.auth);
    }
}

async function driveFetch(url, options = {}) {
    if (!cachedAccessToken) {
        const err = new Error("Please sign in with Google to access Google Drive.");
        err.code = "AUTH_REQUIRED";
        throw err;
    }

    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${cachedAccessToken}`);

    const res = await fetch(url, {
        ...options,
        headers,
    });

    if (res.status === 401) {
        cachedAccessToken = null;
        const err = new Error("Your Google Drive session expired. Please sign in again.");
        err.code = "AUTH_EXPIRED";
        throw err;
    }

    if (!res.ok) {
        let message = `Google Drive request failed (${res.status}).`;
        try {
            const payload = await res.json();
            if (payload?.error?.message) {
                message = payload.error.message;
            }
        } catch {
            // Keep default message
        }
        throw new Error(message);
    }

    return res;
}

export async function listDriveFiles({ searchQuery = "", pageSize = 25 } = {}) {
    const clauses = ["trashed = false"];
    const cleanQuery = String(searchQuery || "").trim();
    if (cleanQuery) {
        const escaped = cleanQuery.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        clauses.push(`name contains '${escaped}'`);
    }

    const params = new URLSearchParams({
        q: clauses.join(" and "),
        pageSize: String(pageSize),
        orderBy: "folder,modifiedTime desc",
        fields: "files(id,name,mimeType,size,modifiedTime,webViewLink,iconLink)",
        supportsAllDrives: "true",
        includeItemsFromAllDrives: "true",
    });

    const res = await driveFetch(`${DRIVE_API_BASE}/files?${params.toString()}`);
    const data = await res.json();
    return Array.isArray(data?.files) ? data.files : [];
}

async function uploadBlobMultipart({ blob, fileName, mimeType, parents = [] }) {
    const metadata = {
        name: fileName,
        mimeType,
    };
    if (Array.isArray(parents) && parents.length > 0) {
        metadata.parents = parents;
    }

    const form = new FormData();
    form.append(
        "metadata",
        new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    form.append("file", blob, fileName);

    const params = new URLSearchParams({
        uploadType: "multipart",
        fields: "id,name,mimeType,size,modifiedTime,webViewLink,iconLink",
        supportsAllDrives: "true",
    });

    const res = await driveFetch(`${DRIVE_UPLOAD_BASE}/files?${params.toString()}`, {
        method: "POST",
        body: form,
    });
    return await res.json();
}

export async function saveLocalPdfToDrive({ url, fileName = "Mansmith - Who We Are.pdf" }) {
    const assetRes = await fetch(url);
    if (!assetRes.ok) {
        throw new Error("Could not load local PDF asset for upload.");
    }
    const blob = await assetRes.blob();
    return await uploadBlobMultipart({
        blob,
        fileName,
        mimeType: "application/pdf",
    });
}

export async function uploadBrowserFileToDrive(file) {
    if (!file) {
        throw new Error("No file selected.");
    }
    return await uploadBlobMultipart({
        blob: file,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
    });
}

export async function createDriveFolder(folderName) {
    const cleanName = String(folderName || "").trim();
    if (!cleanName) {
        throw new Error("Please enter a folder name.");
    }

    const res = await driveFetch(
        `${DRIVE_API_BASE}/files?fields=id,name,mimeType,size,modifiedTime,webViewLink`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: cleanName,
                mimeType: "application/vnd.google-apps.folder",
            }),
        }
    );
    return await res.json();
}

export async function renameDriveFile(fileId, newName) {
    const cleanName = String(newName || "").trim();
    if (!cleanName) {
        throw new Error("File name cannot be empty.");
    }
    const params = new URLSearchParams({
        fields: "id,name,mimeType,size,modifiedTime,webViewLink",
        supportsAllDrives: "true",
    });
    const res = await driveFetch(
        `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?${params.toString()}`,
        {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: cleanName }),
        }
    );
    return await res.json();
}

export async function deleteDriveFile(fileId) {
    await driveFetch(
        `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
        {
            method: "DELETE",
        }
    );
    return true;
}

export async function fetchDrivePreviewBlobUrl(file) {
    if (!file?.id) {
        throw new Error("Invalid Google Drive file.");
    }

    const isGoogleWorkspaceDoc =
        typeof file.mimeType === "string" &&
        file.mimeType.startsWith("application/vnd.google-apps.");

    let endpoint = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`;
    let targetMime = file.mimeType || "application/pdf";

    if (isGoogleWorkspaceDoc) {
        endpoint = `${DRIVE_API_BASE}/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`;
        targetMime = "application/pdf";
    }

    const res = await driveFetch(endpoint);
    const rawBlob = await res.blob();
    const typedBlob = new Blob([rawBlob], { type: targetMime });
    return {
        blobUrl: URL.createObjectURL(typedBlob),
        mimeType: targetMime,
    };
}
