import { sendContactFormEmail } from "../../utils/sendEmail";
import fs from "fs";
import path from "path";

function headerValue(req, name) {
  const value = req.headers[name]
  if (Array.isArray(value)) return value[0] || ''
  return typeof value === 'string' ? value : ''
}

function firstForwardedIp(forwardedFor) {
  return forwardedFor.split(',')[0].trim()
}

function collectRequestMeta(req) {
  const cfCountry = headerValue(req, 'cf-ipcountry')
  const forwardedFor = headerValue(req, 'x-forwarded-for')

  return {
    ip:
      headerValue(req, 'cf-connecting-ip') ||
      headerValue(req, 'x-nf-client-connection-ip') ||
      firstForwardedIp(forwardedFor),
    country: cfCountry || headerValue(req, 'x-country'),
    city: headerValue(req, 'cf-ipcity'),
    region: headerValue(req, 'cf-region'),
    forwardedFor,
    cfRay: headerValue(req, 'cf-ray'),
    userAgent: headerValue(req, 'user-agent'),
    acceptLanguage: headerValue(req, 'accept-language'),
    httpReferer: headerValue(req, 'referer'),
    origin: headerValue(req, 'origin'),
    requestId: headerValue(req, 'x-nf-request-id'),
  }
}

function saveSubmissionLocally(body) {
  try {
    const dir = path.join(process.cwd(), "submissions");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify(body, null, 2));
    console.log("Submission saved locally:", file);
    return true;
  } catch (err) {
    console.error("Failed to save submission locally:", err);
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Use POST to submit the form" });
  }

  console.log("POST request received at /api/submit-form");

  try {
    const reqBody = req.body;
    console.log("Request body:", reqBody);

    // Normalize: some forms send { data: formFields } and some send flat fields.
    // Request headers are authoritative. A client-supplied requestMeta is replaced.
    const body =
      reqBody && typeof reqBody === 'object' && reqBody.data && typeof reqBody.data === 'object'
        ? reqBody.data
        : reqBody && typeof reqBody === 'object'
          ? reqBody
          : {}
    body.requestMeta = collectRequestMeta(req)

    // Always save locally
    saveSubmissionLocally(body);

    // Send confirmation emails (non-fatal)
    try {
      await sendContactFormEmail(body);
      console.log("Contact form emails sent successfully");
    } catch (emailError) {
      console.error("Error sending confirmation emails:", emailError);
    }

    res.status(200).json({ success: true, message: "Form submitted successfully" });
  } catch (error) {
    console.error("Error in /api/submit-form:", error);
    res.status(500).json({
      message: "Error submitting form",
      error: error.message,
    });
  }
}