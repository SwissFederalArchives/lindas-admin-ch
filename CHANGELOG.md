# lindas.admin.ch

## 0.17.12

### Patch Changes

- a3204c3: Use entity renderer 7.3.0 and shared component 4.10.0 for readable language tags and
  explicit lang-based translation selection. Keep complete RDF exports and consistent
  fallbacks for local and fetched resource names.

## 0.17.11

### Patch Changes

- fe017e2: Avoid sanitization warnings for the expected default query cache tag and omit query parameters from sanitization warning URLs.

## 0.17.10

### Patch Changes

- ad24dad: Update the entity renderer to 7.2.1 so TEST preview label lookups preserve linked
  resources from other namespaces and correctly handle IRI fragments.

## 0.17.9

### Patch Changes

- 71ddb58: Configure shared literal formatting for dates, numbers and booleans, monospace
  schema.org identifiers, and explicit cube:Undefined display across namespace
  renderers using the released renderer and shared component. Geometry and RDF
  data changes are excluded.
- fd5b8c6: Style resource-label language fallback badges emitted by the shared RDF entity
  component. Technical-mode mismatches use a subtle, themeable amber highlight.
- 2c93776: Hide technical cues on resource pages by default. Expert users can restore
  vocabulary, datatype and language hints with `?technicalCues=true`. Resource
  values, links and RDF exports remain unchanged.
- f247a7b: Make resource-page descriptions wrap between words while keeping long identifiers
  and links inside narrow layouts. Preserve text, link destinations and RDF output.

## 0.17.8

### Patch Changes

- 2a78a0b: Configure the cube.link collection type, observation membership predicate and
  page size once in globals so pagination applies to every namespace renderer.
  Use Trifid core 7.1.8 and entity renderer 7.1.5 to enable collection pagination
  and streamed N-Triples exports.
- c18d43c: Update development-only AJV 6 dependencies to 6.15.0 and minimatch 3 dependencies to 3.1.5 to address validation and glob-matching security issues in the ESLint toolchain.

## 0.17.7

### Patch Changes

- eece7cf: Forward the Trifid request cancellation signal to the internal SPARQL request and finish aborted requests without leaving forwarding work running (#230).
  
  Use the namespaced `request.trifidSignal` supplied by core so Fastify’s native read-only `request.signal` remains untouched.
  
  Require released core ^7.1.7, entity renderer ^7.1.4 and SPARQL proxy ^7.1.3, and lock their runtime dependencies, to deliver the complete cancellation fix.
- 462b810: Apply compatible security patches to transitive dependencies: @grpc/grpc-js 1.14.7, nanoid 3.3.20, picomatch 2.3.2, yaml 2.8.4, and uuid 13.0.2. These address malformed-input crashes, denial-of-service risks, and missing buffer bounds checks while preserving the existing LINDAS library versions and UUID 9 dependency.
- 6e74f14: Update the transitive development dependency brace-expansion from 1.1.12 to 1.1.22 for bounded brace expansion and denial-of-service fixes in the linting toolchain.
- 699d57d: Update the transitive cross-spawn dependency from 7.0.6 to 7.1.2 for Windows command and argument escaping fixes and corrected batch file path resolution.
- f20933d: Update the transitive @isaacs/brace-expansion dependency from 5.0.0 to 5.0.1 to limit expansion output and address denial-of-service risks in glob matching.
- ca5c938: Update the transitive lodash-es dependency from 4.17.22 to 4.18.1 for prototype traversal and template import validation fixes, including corrected modular template and fromPairs builds.
- e491d6f: Update the transitive source-map-js dependency from 1.2.1 to 1.3.0 for source map handling fixes and ignoreList support.
- 2949672: Upgrade Changesets CLI to v3 and migrate release workflow inputs and outputs for compatibility with Changesets action v2.

## 0.17.6

### Patch Changes

- 0cb8b56: Use exact canonical IRI dereferencing to prevent resources resolving under unrelated namespaces (#249).

  Update entity renderer to 7.1.3 and expose the optional result rewriting policy for environment-specific dereferencing (#243).

## 0.17.5

### Patch Changes

- c255b06: Update SPEX plugin to fix browser bundle loading with nosniff enabled.
- 173f8bb: Update the transitive protobufjs dependency from 7.5.4 to 7.6.6, including hardening and serialization fixes used by OpenTelemetry and gRPC.
- f9ea8a9: Update Trifid core and SPEX to include Handlebars security fixes and resolve the SPEX query endpoint against the browser's page URL instead of request headers.

## 0.17.4

### Patch Changes

- faddbe2: Update GitHub Actions used for builds, deployments and releases.

## 0.17.3

### Patch Changes

- a7cebed: Remove the community section and its navigation links.

## 0.17.2

### Patch Changes

- ce47536: gitlab-269: add status, usage guidance and support links to key pages
- fed5fa8: lindas-community#259: bump YASGUI to 4.7.1 and YASR to 4.7.1

## 0.17.1

### Patch Changes

- a52ef67: Replacing support email with service desk link

## 0.17.0

### Minor Changes

- ad960cb: Disable the banner
