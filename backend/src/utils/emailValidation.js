import dns from "dns/promises";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const disposableDomains = require("disposable-email-domains");
const disposableSet = new Set(disposableDomains);

export const validateRealEmailDomain = async (email) => {
    const domain = email.split("@")[1]?.toLowerCase().trim();

    if (!domain) {
        return { valid: false, reason: "Invalid email domain." };
    }

    if (disposableSet.has(domain)) {
        return {
            valid: false,
            reason: "Temporary or disposable email addresses are not allowed.",
        };
    }

    try {
        const mxRecords = await dns.resolveMx(domain);
        if (!mxRecords || mxRecords.length === 0) {
            return {
                valid: false,
                reason: "Email domain cannot receive emails.",
            };
        }
    } catch {
        return {
            valid: false,
            reason: "Invalid or unreachable email domain.",
        };
    }

    return { valid: true };
};