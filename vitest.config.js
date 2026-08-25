import { defineConfig, configDefaults } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		// Headroom so a test file issuing many /authorize requests does not
		// start tripping 429 partway through.
		env: {
			RATE_LIMIT_MAX: "10000",
		},
		coverage: {
      		reportsDirectory: './coverage',
			reporter: ['json-summary', 'text', 'html'],
			include: ['src/**'],
			exclude:[
				...configDefaults.exclude,
				'**/helpers.ts',
				'src/index.ts',
			]
		},
	},
	resolve: {
		alias: {
			"@crypto": "/src/crypto",
			"@database": "/src/database",
			"@oauth": "/src/oauth",
			"@users": "/src/users",
			"@webauthn": "/src/webauthn",
		},
	},
});