# Security notes

Use the extension with your own provider credentials. Keys reside in extension-local storage without application-level encryption. Never commit keys, screenshots of settings, exported vocabulary or private documents. Restrict provider keys and quotas, and rotate exposed credentials. Restrict optional host permissions where possible; online PDF support requests website access at runtime.

Use official source distribution and inspect setup scripts. The development package is not a store-ready package. Before public release, review content-script messaging and permissions, pin and verify dependency hashes, bundle licensed executable assets locally, test real services and audit sensitive input handling. Do not claim a completed security audit.
