# Quick Stripe Proof (React + Vite + Serverless API)

## Run locally
npm install
# macOS/Linux
export STRIPE_SECRET_KEY=sk_test_...
# Windows PowerShell
# $env:STRIPE_SECRET_KEY="sk_test_..."
npm run dev

## Deploy (Vercel)
- Push to GitHub
- Import in Vercel (Framework: Vite; Build: npm run build; Output: dist)
- Add env var STRIPE_SECRET_KEY=sk_test_...
- Deploy and test with card 4242 4242 4242 4242
