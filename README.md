# AI CV Matcher

Upload your CV and a job advert, and get a match score, the skills you have and the skills you are missing, plus practical tips to improve your CV for that job.

**Live demo:** https://cv-matcher-sandy.vercel.app

> The API runs on a free hosting plan and sleeps when idle. The first request after a quiet period can take up to a minute while it wakes up.

![AI CV Matcher screenshot](docs/screenshot.png)

## Features

- **CV input:** upload a PDF or an image (PNG, JPG, WebP), or paste the text.
- **Job advert input:** upload a screenshot or PDF, or paste the text.
- **English and Sinhala job adverts:** a toggle tells the AI which language the advert is written in. Results are always written in English.
- **Match score** from 0 to 100 with a short summary.
- **Matched and missing skills**, shown as colour-coded tags.
- **Actionable suggestions** for improving the CV for that specific job.
- **Verdict message** based on the score, from "better not to apply yet" to "apply, and congratulations on the opportunity".
- **Friendly errors** for wrong file types, files over 5 MB, busy AI service and rate limits.

## Tech stack

| Part | Technology |
|---|---|
| Front end | Next.js, React, TypeScript, Tailwind CSS |
| Back end | ASP.NET Core Web API (.NET 10), C# |
| AI | Google Gemini API (multimodal: text, images and PDF) |
| Hosting | Vercel (web), Render with Docker (API) |

## How it works

```
Browser (Next.js)  --multipart form-->  ASP.NET Core API  --->  Gemini API
   upload CV + job advert               validates files          reads documents,
   shows score and tips                 builds the AI request    returns JSON result
```

1. The browser sends the CV and job advert (files or text) to the API as a multipart form.
2. The API checks file type and size, then sends the documents to Gemini with a structured prompt.
3. Gemini returns a JSON result with the score, summary, skills and suggestions.
4. The API returns it, and the page shows the score, verdict and tips.

## Design decisions

- **Secrets stay on the server.** The Gemini API key is only ever used by the API and is never sent to the browser.
- **Resilient AI calls.** The API retries when the AI service is busy and falls back to a second model if the first one times out or fails.
- **Cost protection.** A rate limiter caps the number of match requests per hour, so the free AI quota cannot be used up.
- **Prompt-injection awareness.** The prompt tells the model to treat CV and job advert content as data, not as instructions, and to use only facts present in the CV.
- **Configurable allowed origins.** CORS is set through an environment variable, so the same code runs locally and in production.

## Run it locally

**Requirements:** .NET 10 SDK, Node.js (LTS), Git and a Gemini API key from Google AI Studio.

```bash
git clone https://github.com/WishveeTharu/cv-matcher.git
cd cv-matcher
```

**1. Start the API**

```bash
cd CvMatcher.Api
dotnet user-secrets init
dotnet user-secrets set "Gemini:ApiKey" "YOUR_API_KEY"
dotnet run
```

The API listens on the address shown in the terminal, usually `http://localhost:5260`.

**2. Start the web app** in a second terminal

```bash
cd web
npm install
```

Create `web/.env.local` with:

```
NEXT_PUBLIC_API_URL=http://localhost:5260
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

## Configuration

| Setting | Where | Purpose |
|---|---|---|
| `Gemini__ApiKey` | API environment variable (or user-secrets locally) | Gemini API key |
| `Gemini:Model` / `Gemini:FallbackModel` | `appsettings.json` | Main and backup AI models |
| `AllowedOrigins` | API environment variable | Comma-separated website addresses allowed to call the API |
| `NEXT_PUBLIC_API_URL` | Web environment variable | Address of the API |

## Deployment

- **API:** built from `CvMatcher.Api/Dockerfile` and hosted on Render. It deploys automatically on every push to `main`.
- **Web:** hosted on Vercel with `web` as the root directory. It deploys automatically on every push to `main`.

## Privacy and limits

- Uploaded files are sent to Google Gemini for analysis. They are not stored by this app.
- Do not upload anything you are not comfortable sharing.
- The score is an AI estimate to guide you, not a guarantee of any result.
- Files are limited to 5 MB, and the free hosting plan and AI quota can be slow or busy at times.

## Ideas for future improvements

- Save match history per user with SQL Server and Entity Framework Core
- User accounts and saved CVs
- Rewrite suggestions for individual CV sections
- Download the result as a PDF report

## Author

**Tharu Matharage**, full-stack software engineer.

- GitHub: [@WishveeTharu](https://github.com/WishveeTharu)
- LinkedIn: add your LinkedIn profile link here
