# Task breakdown (two-person team)

Replace **Member A / Member B** with your names and turn each row into a GitHub issue. Balanced so each person delivers framework code, tests and documentation, which makes the Git history show equal contribution.

| # | Task | Owner | Area |
|---|---|---|---|
| 1 | Create repo, add collaborator, branch protection, labels, project board | A | GitHub |
| 2 | Project scaffold: TypeScript, ESLint, `cucumber.js`, `.env` config | A | Framework |
| 3 | `BasePage`, `LoginPage`, login steps and `login.feature` | A | Tests |
| 4 | Cucumber World + hooks (browser lifecycle, screenshots) | A | Framework |
| 5 | Excel data provider + seed script | A | Data |
| 6 | GitHub Actions workflow (static checks, browser matrix) | A | CI |
| 7 | `InventoryPage`, `ProductDetailsPage`, inventory steps and feature | B | Tests |
| 8 | `CartPage`, `CheckoutPage`, checkout steps and feature | B | Tests |
| 9 | SQLite + Redis data providers, `DataProviderFactory` | B | Data |
| 10 | Allure integration, environment info, Pages publishing | B | Reporting |
| 11 | README + `docs/ARCHITECTURE.md` | B | Docs |
| 12 | `docs/GITHUB_WORKFLOW.md`, PR/issue templates | A | Docs |
| 13 | Cross-review each other's PRs, final full-run and report screenshot | A + B | QA |

**Suggested order:** 1 → 2 → (3, 4, 5) and (7, 9) in parallel → 6 → 8 → 10 → 11/12 → 13.
