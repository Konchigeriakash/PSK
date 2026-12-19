# Testing and quality gates

Backend: run `mvn verify` in `backend` with the isolated PostgreSQL characterization database available on port 55432 (database psk_characterization, user psk_test, password psk-test-only). The CI service starts it automatically. Maven compiles Java 17, runs unit and PostgreSQL-backed integration tests, and checks production and test Java sources with Checkstyle.

Frontend: run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` from `frontend`. TypeScript checks the shared JavaScript domain, formatting and Axios API/session modules using JSDoc types and strict checking. UI components remain JavaScript. Node's built-in test runner verifies retry, session account switching, checkout keys and status options without adding a separate test framework.

The [CI workflow](../.github/workflows/ci.yml) runs both sets of checks against pull requests and pushes to main.
