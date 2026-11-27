const runtime = globalThis as typeof globalThis & {
	process?: { env?: Record<string, string | undefined> };
};

export const JWT_SECRET = runtime.process?.env?.JWT_SECRET || "123123";