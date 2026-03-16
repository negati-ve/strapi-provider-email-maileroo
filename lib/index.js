"use strict";
const axios = require("axios");

module.exports = {
  init: (providerOptions = {}, settings = {}) => {
    const apiKey = providerOptions.apiKey;
    const apiEndpoint = "https://smtp.maileroo.com/api/v2/emails";

    return {
      send: (options) => {
        return new Promise(async (resolve, reject) => {
          try {
            const { from, to, cc, bcc, replyTo, subject, text, html, ...rest } = options;

            // Helper function to format email addresses
            const formatEmail = (email) => {
              if (typeof email === 'string') {
                return { address: email };
              }
              return email;
            };

            // Helper function to format email array
            const formatEmailArray = (emails) => {
              if (!emails) return undefined;
              if (Array.isArray(emails)) {
                return emails.map(formatEmail);
              }
              return formatEmail(emails);
            };

            // Build the request payload
            const payload = {
              from: formatEmail(from || settings.defaultFrom),
              to: formatEmailArray(to),
              subject: subject,
            };

            // Add optional fields
            if (cc) {
              payload.cc = formatEmailArray(cc);
            }

            if (bcc) {
              payload.bcc = formatEmailArray(bcc);
            }

            if (replyTo || settings.defaultReplyTo) {
              payload.reply_to = formatEmailArray(replyTo || settings.defaultReplyTo);
            }

            if (html) {
              payload.html = html;
            }

            if (text) {
              payload.plain = text;
            }

            // Add tracking preference if specified
            if (rest.tracking !== undefined) {
              payload.tracking = rest.tracking;
            }

            // Add tags if present
            if (rest.tags) {
              payload.tags = rest.tags;
            }

            // Add custom headers if present
            if (rest.headers) {
              payload.headers = rest.headers;
            }

            // Add attachments if present
            if (rest.attachments) {
              payload.attachments = rest.attachments;
            }

            // Add scheduled_at if present
            if (rest.scheduled_at) {
              payload.scheduled_at = rest.scheduled_at;
            }

            // Add reference_id if present
            if (rest.reference_id) {
              payload.reference_id = rest.reference_id;
            }

            const response = await axios({
              method: "post",
              url: apiEndpoint,
              headers: {
                "X-API-Key": apiKey,
                "Content-Type": "application/json",
              },
              data: payload,
            });

            if (response.data.success) {
              resolve(response.data);
            } else {
              console.error("Failed to send email:", response.data);
              reject(new Error(response.data.message || "Failed to send email"));
            }
          } catch (error) {
            console.error("Error sending email:", error.response?.data || error.message);
            reject(error);
          }
        });
      },
    };
  },
};
