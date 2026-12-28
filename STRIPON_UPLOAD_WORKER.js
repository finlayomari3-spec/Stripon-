
/**
 * STRIPON SECURE UPLOAD WORKER
 * Cloudflare Worker
 *
 * Required Worker variables/secrets:
 * CLOUDINARY_CLOUD_NAME
 * CLOUDINARY_API_KEY
 * CLOUDINARY_API_SECRET
 * FIREBASE_WEB_API_KEY
 */

const MAX_BYTES = 50 * 1024 * 1024;
const DEFAULT_ORIGIN = "https://finlayomari3-spec.github.io";

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGIN)
    .split(",").map(x => x.trim()).filter(Boolean);

  const headers = {
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400"
  };

  if (allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function response(request, env, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(request, env),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

async function sha1Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-1", bytes);

  return [...new Uint8Array(digest)]
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyFirebaseToken(token, env) {
  if (!env.FIREBASE_WEB_API_KEY) {
    throw new Error("Missing Firebase Web API key.");
  }

  const r = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
    encodeURIComponent(env.FIREBASE_WEB_API_KEY),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        idToken: token
      })
    }
  );

  const data = await r.json().catch(() => ({}));

  if (!r.ok || !Array.isArray(data.users) ||
      !data.users[0]?.localId) {
    throw new Error(
      "Your STRIPON session could not be verified. Sign in again."
    );
  }

  return data.users[0];
}

function safeText(value, max = 300) {
  return String(value ?? "")
    .replace(/[|\r\n]/g, " ")
    .slice(0, max);
}

export default {
  async fetch(request, env) {

    if (request.method === "OPTIONS") {
      const headers = corsHeaders(request, env);

      if (!headers["Access-Control-Allow-Origin"]) {
        return new Response("Origin not allowed", {
          status: 403,
          headers
        });
      }

      return new Response(null, {
        status: 204,
        headers
      });
    }

    if (request.method !== "POST") {
      return response(request, env, {
        error: { message: "Use POST." }
      }, 405);
    }

    const origin = request.headers.get("Origin") || "";

    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGIN)
      .split(",").map(x => x.trim());

    if (origin && !allowed.includes(origin)) {
      return response(request, env, {
        error: { message: "Origin not allowed." }
      }, 403);
    }

    try {

      const required = [
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
        "FIREBASE_WEB_API_KEY"
      ];

      for (const key of required) {
        if (!env[key]) {
          throw new Error("Missing Worker configuration: " + key);
        }
      }

      const authorization =
        request.headers.get("Authorization") || "";

      const match = authorization.match(/^Bearer\s+(.+)$/i);

      if (!match) {
        return response(request, env, {
          error: {
            message: "Sign in to STRIPON before uploading."
          }
        }, 401);
      }

      const user = await verifyFirebaseToken(match[1], env);

      const form = await request.formData();
      const file = form.get("file");

      if (!(file instanceof File)) {
        return response(request, env, {
          error: { message: "No media file was received." }
        }, 400);
      }

      if (!file.size || file.size > MAX_BYTES) {
        return response(request, env, {
          error: {
            message: "File is empty or exceeds the 50 MB upload limit."
          }
        }, 413);
      }

      const requested =
        String(form.get("resource_type") || "").toLowerCase();

      const resource = file.type.startsWith("video/")
        ? "video"
        : file.type.startsWith("image/")
          ? "image"
          : "";

      if (!resource || (requested && requested !== resource)) {
        return response(request, env, {
          error: {
            message: "Only supported photo and video files can be uploaded."
          }
        }, 415);
      }

      const folderRaw =
        String(form.get("folder") || "stripon/posts");

      const folder = folderRaw
        .replace(/[^a-zA-Z0-9/_-]/g, "")
        .replace(/^\/+|\/+$/g, "")
        .slice(0, 180) || "stripon/posts";

      const contextRaw = safeText(
        form.get("context") || "",
        900
      );

      const context = [
        "firebase_uid=" + user.localId,
        "creator_email=" + safeText(user.email || "", 160),
        contextRaw
      ].filter(Boolean).join("|");

      const timestamp = Math.floor(Date.now() / 1000).toString();

      const params = {
        context,
        folder,
        timestamp
      };

      const toSign =
        Object.keys(params)
          .sort()
          .map(k => k + "=" + params[k])
          .join("&") +
        env.CLOUDINARY_API_SECRET;

      const signature = await sha1Hex(toSign);

      const upload = new FormData();

      upload.set("file", file, file.name || "stripon-media");
      upload.set("api_key", env.CLOUDINARY_API_KEY);
      upload.set("timestamp", timestamp);
      upload.set("folder", folder);
      upload.set("context", context);
      upload.set("signature", signature);

      const cloudUrl =
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/${resource}/upload`;

      const cloud = await fetch(cloudUrl, {
        method: "POST",
        body: upload
      });

      const result = await cloud.json().catch(() => ({}));

      if (!cloud.ok || !result.secure_url || !result.public_id) {
        const message =
          result?.error?.message ||
          "Cloudinary rejected the upload. Check Worker credentials and account limits.";

        return response(request, env, {
          error: { message }
        }, cloud.status >= 400 && cloud.status < 600
          ? cloud.status
          : 502);
      }

      return response(request, env, {
        secure_url: result.secure_url,
        public_id: result.public_id,
        asset_id: result.asset_id || result.public_id,
        resource_type: result.resource_type || resource,
        bytes: result.bytes || file.size,
        format: result.format || "",
        created_at: result.created_at || new Date().toISOString()
      });

    } catch (err) {

      return response(request, env, {
        error: {
          message: err?.message || "Secure upload failed."
        }
      }, 500);

    }
  }
};
