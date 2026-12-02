---
"lindas.admin.ch": patch
---

Apply compatible security patches to transitive dependencies: @grpc/grpc-js 1.14.7, nanoid 3.3.20, picomatch 2.3.2, yaml 2.8.4, and uuid 13.0.2. These address malformed-input crashes, denial-of-service risks, and missing buffer bounds checks while preserving the existing LINDAS library versions and UUID 9 dependency.
