/** The SDK's own version. A unit test pins it to `package.json` so the two cannot drift. */
export const SDK_VERSION = '0.1.1';

/** `User-Agent: evva-partner-sdk-<lang>/<version>` — the same shape in every EVVA SDK. */
export const SDK_USER_AGENT = `evva-partner-sdk-ts/${SDK_VERSION}`;
