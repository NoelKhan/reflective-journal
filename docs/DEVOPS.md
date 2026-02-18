# DevOps & Automation: Reflective Journal

## CI/CD

- Use GitHub Actions for automated lint, test, and deploy
- Example workflow: `.github/workflows/ci.yml`
- Web: Deploy to Vercel/Netlify on push to main
- Mobile: Expo EAS build on tag or release

## Monitoring

- Integrate Sentry or LogRocket for error tracking
- Set up alerts for failed builds and deploys

## Backups

- Enable Supabase automated backups
- Document recovery steps in `docs/RECOVERY.md`

## Environment Management

- Use `.env.example` for all required variables
- Rotate secrets regularly

## Tips

- Keep dependencies up to date
- Review logs after each deploy
