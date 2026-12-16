# Security policy

## Reporting a vulnerability

Report privately. Please do not open a public issue.

Use [GitHub private vulnerability reporting](https://github.com/nidhishnandan15/nidhish-portfolio/security/advisories/new),
or email **nidhishnandan15@gmail.com** with `[security]` in the subject.

Include what you found, how to reproduce it, and what an attacker could do with
it. Acknowledgement within 3 working days, assessment within 10.

## Scope

In scope:

- The `/api/contact` endpoint — header injection, rate-limit bypass, abuse of
  the mail provider quota
- Anything that exposes the `RESEND_API_KEY` or other server-side configuration
- Stored or reflected injection anywhere in the site
- Dependency vulnerabilities reachable from this code

Out of scope:

- Missing hardening headers with no demonstrated impact
- Automated scanner output with no working proof of concept
- Vulnerabilities in Vercel or Resend themselves

## Design notes

- `RESEND_API_KEY` is server-side only and never reaches the browser. Without
  it the contact form says so and offers a `mailto:` rather than pretending to
  send.
- The contact endpoint strips newlines from header-bound values, bounds every
  input, and rate limits callers.
- Provider errors are logged for the operator and never returned to the visitor.
- Security headers are set in `vercel.json`.
