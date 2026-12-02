---
"lindas.admin.ch": patch
---

Forward the Trifid request cancellation signal to the internal SPARQL request and finish aborted requests without leaving forwarding work running (#230).

Use the namespaced `request.trifidSignal` supplied by core so Fastify’s native read-only `request.signal` remains untouched.
