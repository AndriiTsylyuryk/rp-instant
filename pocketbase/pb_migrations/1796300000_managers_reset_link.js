/// <reference path="../pb_data/types.d.ts" />
/**
 * The "reset your password" email of a manager links to the web app (/admin/reset-password),
 * not to the PocketBase dashboard, which the internet cannot reach.
 * WEB_URL is read the way 1795500000_email_verification.js reads it; a comma list takes its first site.
 */
migrate(
  (app) => {
    const webUrl = (($os.getenv("WEB_URL") || "http://localhost:5173").split(",")[0] || "")
      .trim()
      .replace(/\/+$/, "");
    const collection = app.findCollectionByNameOrId("pbc_2468684168");

    unmarshal(
      {
        resetPasswordTemplate: {
          subject: "Reset your {APP_NAME} password",
          body:
            '<p>Hello,</p>\n<p>Click on the button below to choose a new password.</p>\n<p>\n  <a class="btn" href="' +
            webUrl +
            '/admin/reset-password?token={TOKEN}" target="_blank" rel="noopener">Reset password</a>\n</p>\n<p><i>If you didn\'t ask to reset your password, please ignore this email.</i></p>\n<p>\n  Thanks,<br/>\n  {APP_NAME} team\n</p>',
        },
      },
      collection,
    );
    app.save(collection);
  },
  (app) => {
    const collection = app.findCollectionByNameOrId("pbc_2468684168");

    unmarshal(
      {
        resetPasswordTemplate: {
          subject: "Reset your {APP_NAME} password",
          body:
            '<p>Hello,</p>\n<p>Click on the button below to reset your password.</p>\n<p>\n  <a class="btn" href="{APP_URL}/_/#/auth/confirm-password-reset/{TOKEN}" target="_blank" rel="noopener">Reset password</a>\n</p>\n<p><i>If you didn\'t ask to reset your password, please ignore this email.</i></p>\n<p>\n  Thanks,<br/>\n  {APP_NAME} team\n</p>',
        },
      },
      collection,
    );
    app.save(collection);
  },
);
