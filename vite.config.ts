import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";

// https://vitejs.dev/config/
export default defineConfig(() => {
	return {
		resolve: {
			alias: {
				vue: "@vue/compat",
				"@": fileURLToPath(new URL("./src", import.meta.url)),
			},
		},
		plugins: [
			vue({
				template: {
					compilerOptions: {
						compatConfig: {
							MODE: 2,
						},
					},
				},
			}),
			vueJsx(),
		],
		base: "",
		clearScreen: false,
		server: {
			port: 5173,
			strictPort: true,
			watch: {
				ignored: ["**/src-tauri/target/**", "**/src-tauri/gen/**"],
			},
		},
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: `@import "@/assets/styles/variables.scss";`,
				},
			},
		},
		build: {
			minify: false,
		},
	};
});
