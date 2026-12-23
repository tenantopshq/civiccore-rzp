# CivicCore — Rajshahi Zila Parishad

MVP for Development Projects & Monitoring.

## Current foundation

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase SSR authentication
- Protected admin dashboard
- Bangla / English admin navigation
- Live dashboard counts from Supabase
- Budget summary integration
- Routes for Projects, Applications, Budget, Reports and Users

## Local setup

1. Clone the repository:

```bash
git clone https://github.com/tenantopshq/civiccore-rzp.git
cd civiccore-rzp
```

2. Install packages:

```bash
npm install
```

3. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

4. Start localhost:

```bash
npm run dev
```

5. Open:

```
http://localhost:3000/login
```

Use the Supabase Auth account that has a matching active row in `public.profiles`.

## Next MVP workflow

Public application form → Admin application review → Approve/Reject → Create PIC/Tender project → Release instalments → Update progress → Inspection reports → Completion → Reporting.
