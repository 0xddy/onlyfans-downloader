// Error type shared by the local Widevine helper. `code` is used for
// diagnostics and never contains credentials or key material.
export class SourceError extends Error {
  constructor(message, code = 'SOURCE_ERROR') {
    super(message);
    this.name = 'SourceError';
    this.code = code;
  }
}
