# ALNet Web

ALNet is a static React and TypeScript demonstration of an acute myeloblastic leukemia (AML) blood smear screening workflow. It extends the workflow of the original UTAMU MSc capstone by Biryomumeisho Joshua, supervised by Dr. Kassim Kalinaki. The original Python research project lives independently at [the ALNet research repository](https://github.com/ianasasira/BIRYOMUMEISHO_JOSHUA_AML_ALNet_CAPSTONE_PROJECT).

## Run locally

With Node.js 22 and npm:

```sh
cd web-app
npm install
npm run dev
```

To build and serve the production output locally:

```sh
npm run build
npm run preview
```

## Try the end-to-end workflow

1. From the landing page, select **Explore Demo**.
2. Under **Patient Register**, create a fictional patient. From that profile select **New Screening**.
3. Confirm the patient, choose **Use demonstration samples** or upload browser-supported synthetic raster files, then inspect the images.
4. Continue to **Run ALNet Analysis**, then **Save Screening** and **Submit for Review**.
5. Open the case in **Review Queue**, add a fictional review note and mark it reviewed.
6. Choose **Generate Report**, then **Download PDF** or **Print**. History and report lists can export their current filtered records as CSV.
7. Return to **Overview** to see the updated counts. Reload to check persistence. Use **Account Settings → Reset Demo Data** to clear editable demonstration records and images and restore the seed workspace.

## Deploy as a static site

Use `web-app` as the project root, `npm run build` as the build command, and `dist` as the output directory. Netlify uses the included `netlify.toml`. Vercel uses `vercel.json`. Cloudflare Pages uses its default SPA fallback when the build output has no root `404.html`. See the [Cloudflare Pages serving documentation](https://developers.cloudflare.com/pages/configuration/serving-pages/) and [Vercel Vite deployment guide](https://vercel.com/docs/frameworks/frontend/vite). HTML fallback handling is required because React Router uses browser history. Serve the published site over HTTPS. The application does not require keys, environment variables, a server runtime, or a database.

## Demonstration limits

- Use fictional people, organizations and contact details, and synthetic images only. Records and settings persist in LocalStorage. Uploaded images are stored in IndexedDB. Built-in specimens are generated illustrations. There is no synchronization across browsers or devices. Clearing site storage removes local changes.
- Authentication, email verification, password reset, organization switching, roles and route guards are simulated. Passwords are discarded. Role and organization checks are presentation controls and do not enforce real authorization or tenant isolation.
- Screening returns predefined scores for the selected synthetic scenario, independently of image pixels. It runs no research model and provides no localization, counts, heatmaps or diagnosis. The displayed score is a synthetic AML score. The session summary uses the largest synthetic score across samples. Non-AML cannot establish that a person is free from leukemia.
- Specialist review notes and statuses are demonstrations. Activity logs are editable browser data. Reports are watermarked and render the current saved patient, facility and review details each time. They are not immutable clinical records.
- Pricing, changes to plans, usage limits, support requests and team invitations are simulated. Forms save synthetic enquiries locally and send no mail. No payment information is collected.
- Model performance and figures are historical research artifacts from `outputs/report_figures` and the repository README. The original evaluation reported 50% sensitivity. Further validation is required before clinical use. The web demo does not claim clinical validation or regulatory approval.
- Upload limits and proposed pricing are configured in `src/mocks/data.ts`. Browser image decoder support varies by format. Local image storage is subject to browser quota.

## Future API integration

- Replace the asynchronous methods in `src/services` with a typed HTTP client for a versioned FastAPI or Django REST API. Move remaining organization, team, billing, activity and settings mutations from the Zustand store to corresponding services. Use Zustand for client-side view state and cache server records by tenant.
- Introduce server-side identity and authorization with endpoints for sessions, invitations, account recovery and organizations. Enforce tenant context and roles per resource, and back them with PostgreSQL constraints. Never rely on browser route guards.
- Expose paginated patient, screening, review and report endpoints. Use validation, idempotency keys for creates, record versioning on edits, and transaction boundaries for persistent workflow changes.
- Delegate upload access to an authorized object storage flow. Link objects to screening records by server-issued IDs. Inference jobs should return a separate job ID and status for progress polling. Run the versioned Python/PyTorch classifier on the server only after the appropriate validation and release process.
- Store reviews as timestamped server events. Generate immutable report revisions, with facility and model version snapshots, and serve them through authorized downloads. Record audit events on the server and govern retention and deletion.
- Integrate billing through a server-side plan catalogue, hosted checkout and verified payment webhooks. Define actual entitlements and enforce them at the API.

Suggested initial API resources:

| Workflow | Resources |
| --- | --- |
| Session and organizations | `POST /v1/sessions`, `GET /v1/me`, `GET /v1/organizations` |
| Patient register | `GET /v1/patients`, `POST /v1/patients`, `PATCH /v1/patients/{id}` |
| Screening | `POST /v1/uploads`, `POST /v1/screenings`, `GET /v1/screenings/{id}`, `GET /v1/inference-jobs/{id}` |
| Review and reporting | `POST /v1/screenings/{id}/reviews`, `POST /v1/reports`, `GET /v1/reports/{id}/pdf` |
| Organization operations | `GET /v1/activity`, `PATCH /v1/organizations/{id}`, `POST /v1/invitations`, `GET /v1/subscription` |

## Verification

The TypeScript production build and Chromium workflows were exercised locally. Checks covered direct route refreshes, synthetic registration and editing, sample upload and inspection, both screening scenarios, specialist review, PDF and CSV downloads, dashboard counts, browser persistence, light and dark mode, mobile and tablet layouts, team and billing actions, and reset. The Netlify and Vercel configurations and Cloudflare Pages fallback are prepared for deployment. Live hosting needs to be verified in the target account.
