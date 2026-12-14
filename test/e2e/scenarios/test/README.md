These scenarios are excluded from the default TEST suite:

- `*-before.hurl` reproduces historical defects and is expected to fail after their fixes.
- `gitlab-243-canonical-results-after.hurl` requires the optional `rewriteResults: false` policy. Current TEST uses prefixed response identifiers.

Run a scenario explicitly from the repository root with `hurl --test test/e2e/scenarios/test/<file>.hurl` against the matching configuration. Routine TEST checks remain in `test/e2e/test/`.
