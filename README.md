# MART‑POS

A **Next.js** application for managing point‑of‑sale operations.  
It includes a modern UI, API routes, and a simple data layer that can be swapped for a real backend.

## Project Overview

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Geist font
- **State**: React Context + SWR for data fetching
- **Deployment**: Vercel (recommended)

## Getting Started

```bash
# Clone the repo
git clone https://github.com/your-org/mart-pos.git
cd mart-pos

# Install dependencies
npm install   # or yarn, pnpm, bun

# Create a .env.local file (see Environment Variables)
cp .env.example .env.local

# Run the development server
npm run dev   # or yarn dev, pnpm dev, bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Scripts

| Script   | Description                   |
| -------- | ----------------------------- |
| `dev`    | Starts the development server |
| `build`  | Builds the production bundle  |
| `start`  | Runs the production server    |
| `lint`   | Runs ESLint                   |
| `format` | Formats code with Prettier    |

## Environment Variables

Create a `.env.local` file at the project root.  
Example:

```
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_STRIPE_KEY=pk_test_12345
```

See `.env.example` for a full list.

## Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes.
4. Open a pull request.

Please follow the existing code style and run `npm run lint` before submitting.

## License

MIT © Your Name

## Learn More

- [Next.js Documentation](https://nextjs.org/docs) – learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) – an interactive Next.js tutorial.
- [Vercel Deployment](https://vercel.com/docs) – deploy your app to Vercel.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).  
Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
