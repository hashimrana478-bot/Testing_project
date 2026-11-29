# GitHub workflow

## One-time repository setup

1. Create a **private** repository and add your teammate under *Settings → Collaborators*.
2. Push this project to `main`.
3. *Settings → Pages → Source: GitHub Actions* (publishes the Allure report).
4. *Settings → Branches → Add rule for `main`*:
   - Require a pull request before merging (1 approval)
   - Require status checks: **Lint, typecheck and Gherkin validation** and **UI tests (chromium / firefox / webkit)**
   - Require branches to be up to date
   - This is what guarantees tests run **before** anything is merged. The workflow also runs again on `main` right after the merge.
5. Create labels: `bug`, `test-case`, `framework`, `docs`, `ci`.
6. Create a *Project* board (Todo / In progress / In review / Done) for task tracking.

## Branching

```
main                 always green, always deployable
 └── feature/login-data-driven
 └── fix/checkout-selector
 └── docs/architecture
```

- Branch from `main`; one branch per issue.
- Names: `feature/<topic>`, `fix/<topic>`, `docs/<topic>`, `ci/<topic>`.
- No direct pushes to `main`.

## Day-to-day flow

1. Pick an issue from the board and move it to *In progress*.
2. `git checkout -b feature/short-name`
3. Make small, focused commits using clear messages:
   `Add checkout validation scenarios`, `Fix cart badge locator`, `Seed customers into Redis`
4. Before pushing: `npm run lint && npm run typecheck && npm run test:local`
5. Push and open a Pull Request. The template asks for a summary, a checklist and links the issue (`Closes #12`).
6. CI runs the full browser matrix. Open the **allure-report** artifact from the run to inspect failures.
7. Your teammate reviews (readability, selectors only in page objects, tags, test data not hard-coded).
8. Squash-and-merge into `main`. CI runs again and publishes the report to Pages.
9. Delete the branch.

## Issue tracking

- **Bug report** template: failing/flaky test or framework problem, with reproduction command and environment.
- **New test case** template: Gherkin draft, data needed, priority.
- Every PR links an issue; every issue has an assignee and label.

## Code review checklist

- Scenarios read like business language and have meaningful tags
- No locators in steps, no assertions in page objects
- No hard-coded credentials or customer data in steps
- No `waitForTimeout` / sleeps: rely on Playwright's auto-waiting assertions
- Lint, typecheck and CI are green
