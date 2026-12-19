# Accounts and sign-in

Goal: implement requirements 1 and 2 of the product brief. A person signs up with name, e-mail and password, signs in with e-mail and password, and everyone signed in sees every project.

## Scope

- `api/`: `User` model in Prisma (id, name, email unique, passwordHash, createdAt). `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- Passwords are stored hashed. We haven't picked the algorithm yet.
- After login the web app must stay signed in across page reloads. We haven't decided between a server-side session and a token (JWT) the web app keeps, nor where the web app keeps it (cookie vs. local storage).
- A NestJS guard protects every route except signup and login.
- `web/`: `/login` and `/signup` pages built with shadcn forms; the Next.js App Router layout redirects to `/login` when there is no session. Server components need to know who is signed in.
- Login attempts should be rate limited so a script can't guess passwords.
- E-mail is case-insensitive for login (`Ana@x.com` = `ana@x.com`).

## Not now

- Password reset by e-mail, social login, two-factor.
