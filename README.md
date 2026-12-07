# CareerLaunch

CareerLaunch is a student interview preparation page with an interview-room preview, a subject question bank, a short quiz, and HR prompts.

## Start locally

Requirements: Node.js 22.9 or newer.

1. Run `npm start` from this folder. In PowerShell, use `npm.cmd start` if script execution is restricted.
2. Open `http://127.0.0.1:3000`.

The live Gemini connection is disabled. Google's current [Gemini API terms](https://ai.google.dev/gemini-api/terms#age-requirements) require API users to be 18 or older and prohibit using the API in services directed to, or likely to be accessed by, people under 18. Since this site is for students, it must use a provider whose terms permit this audience before enabling live sessions.

The interview room uses a video-call style layout with interviewer and camera-off student practice tiles, a conversation and coaching panel, six selectable rounds, fictional interviewer personas, scripted sample questions, browser text-to-speech with optional voice selection and auto-read, hints, and sample answers. The preview does not open the microphone or camera, send replies, or store transcripts. No live AI session is active.

The existing Bootstrap, Bootstrap Icons, and Google Fonts use CDNs.

## Before hosting publicly

Choose an AI provider whose terms allow a student audience, then add its server-side integration, privacy disclosure, and mic consent flow. Add authentication, production-grade abuse controls, and HTTPS before exposing it to other users.
