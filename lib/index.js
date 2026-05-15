"use strict";

const API_ENDPOINT = "https://smtp.maileroo.com/api/v2/emails";

const formatEmail = (email) => {
  if (!email) return undefined;
  if (typeof email === "string") return { address: email };
  if (email.address) return email;
  return { address: String(email) };
};

const formatEmailArray = (emails) => {
  if (!emails) return undefined;
  const arr = Array.isArray(emails) ? emails : [emails];
  return arr.map(formatEmail);
};

module.exports = {
  init: (providerOptions = {}, settings = {}) => {
    const apiKey = providerOptions.apiKey;
    if (!apiKey) {
      throw new Error(
        "strapi-provider-email-maileroo: missing apiKey in providerOptions"
      );
    }

    return {
      send: async (options) => {
        const { from, to, cc, bcc, replyTo, subject, text, html, ...rest } =
          options;

        const payload = {
          from: formatEmail(from || settings.defaultFrom),
          to: formatEmailArray(to),
          subject,
        };

        if (cc) payload.cc = formatEmailArray(cc);
        if (bcc) payload.bcc = formatEmailArray(bcc);
        if (replyTo || settings.defaultReplyTo)
          payload.reply_to = formatEmailArray(replyTo || settings.defaultReplyTo);
        if (html) payload.html = html;
        if (text) payload.plain = text;
        if (rest.tracking !== undefined) payload.tracking = rest.tracking;
        if (rest.tags) payload.tags = rest.tags;
        if (rest.headers) payload.headers = rest.headers;
        if (rest.attachments) payload.attachments = rest.attachments;
        if (rest.scheduled_at) payload.scheduled_at = rest.scheduled_at;
        if (rest.reference_id) payload.reference_id = rest.reference_id;

        const res = await fetch(API_ENDPOINT, {
          method: "POST",
          headers: {
            "X-API-Key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          const msg = data.message || `HTTP ${res.status}`;
          throw new Error(`Maileroo send failed: ${msg}`);
        }

        return data;
      },
    };
  },
};
