declare module "@vue/compat" {
	export { createApp } from "vue"

	const VueCompat: {
		use: (plugin: unknown) => void
	}

	export default VueCompat
}
