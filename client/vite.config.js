import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

/**
 *
 * Vite config
 * Our components use the .js extension (same as the existing projects),
 * so we tell Vite to read JSX inside .js files too.
 *
 */

export default defineConfig({
	plugins: [react({include: /\.(js|jsx)$/})],
	esbuild: {
		loader: 'jsx',
		include: /src\/.*\.jsx?$/,
		exclude: []
	},
	optimizeDeps: {
		esbuildOptions: {
			loader: {'.js': 'jsx'}
		}
	},
	css: {
		modules: {
			localsConvention: 'camelCase'
		}
	},
	// When the app uses the Java server (VITE_USE_MOCK=false), calls to /api and photo
	// links under /uploads are forwarded to Spring Boot, so there are no CORS problems.
	server: {
		port: 3000,
		open: true,
		proxy: {
			'/api': 'http://localhost:8080',
			'/uploads': 'http://localhost:8080'
		}
	},
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: './src/setupTests.js'
	}
});
