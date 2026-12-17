# Security

Found a vulnerability in this site or in `packages/openclaw-logger`? **Please do not open a public
issue.** Report it privately at https://github.com/DansiDanutz/DansLab/security/advisories/new, or
write to Dan through https://danslab.vercel.app/contact, with:

- the page or file, and what an attacker could do
- the steps to reproduce it

Only the version on `main`, which is what https://danslab.vercel.app runs, gets fixes.

The Supabase address and anon key in `src/lib/tasks/config.ts` are public on purpose: row level
security decides what that key can read. A way around those policies is a vulnerability.
