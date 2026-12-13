# cv/gen - a resume generator

### Work in progress but the main functionality is already implemented:

- a multi-step form incl. client-side validation for data input
- PDF document generation from the input data on the client side
- session storage for data persistence to enable moving between steps without losing data even after a page reload
- convex for backend functionality: auth & database for storing/retrieving multiple resume data per user

#### Disclaimer: I started this project for the purpose of developing a tool primarily intended for my own use (for now) in order to easily create and edit resumes as well as having some real public code in my repo to showcase my coding skills (or lack thereof). 😁

Currently there are some fields which can't be hidden yet, and have no good use to anyone other than developers. However the project's long term goal is to enable all users to input their relevant data, then generate a nicely formatted resume tailored to the type of job they are applying for, which they can download as PDF. The current live version supports English and Hungarian language for now, but it is planned to include other select langauges in later releases.

#### 👉 [Live (prod) deployment on Vercel](https://cv-generator-frontend.vercel.app/)

## Planned technologies / packages to be used

🔹⇢ utilized 🔸⇢ planned

- Language: [TypeScript](https://www.typescriptlang.org/) 🔹
- Frameworks: [Next.js](https://nextjs.org/) with App router 🔹 | [Convex](https://convex.dev/) 🔹
- Form state management: [React Hook Form](https://react-hook-form.com/) 🔹
- Data validation: [Zod](https://zod.dev/) 🔹
- State management: [Zustand](https://zustand.dev/) 🔹
- Data Fetching: [TanStack Query](https://tanstack.com/query) 🔸
- Internalization: [next-intl](https://next-intl-docs.vercel.app/) 🔹
- UI: [radix-ui](https://www.radix-ui.com/) | [shadcn/ui](https://ui.shadcn.com/) 🔹
- Styling: [TailwindCSS](https://tailwindcss.com/) 🔹
- Authentication: ~~[Next-Auth](https://next-auth.js.org/) 🔸~~ | [Convex](https://convex.dev/) auth 🔹
- Database: ~~[PostgreSQL](https://www.postgresql.org/) 🔸~~ | [Convex](https://convex.dev/) database 🔹
- Data access layer: ~~[Prisma](https://www.prisma.io/) 🔸~~ | [Convex](https://convex.dev/) queries 🔹
- PDF templates: [React PDF](https://react-pdf.org/) 🔹
- Tests: [Testing Library](https://testing-library.com/) and [Vitest](https://vitest.dev/) 🔹

## Planned Features for v1.0

- [x] Data input via a multi-step form incl. client-side validation
- [x] PDF document generation from the input
- [x] Authentication & user accounts
- [x] Option to save, list, recall or edit CV's (database storage)
- [ ] Choice of custom accent colors for the resumes
- [ ] At least 3 different PDF templates
