<script setup lang="ts">
import { defineProps, defineModel } from "vue";
const model = defineModel<string>({ default: "" });

const props = defineProps<{
	search: (query: string) => void;
	showCancel: boolean;
	cancel: () => void;
}>();

function search() {
	props.search(model.value);
}
</script>

<template>
	<div class="wrapper">
		<div class="search-controls">
			<div @click="search()" class="pi pi-search control"></div>
			<div
				v-show="props.showCancel"
				@click="props.cancel()"
				style="margin-top: 5px"
				class="pi pi-times-circle control"
			></div>
		</div>
		<span>
			<input v-model="model" placeholder="Search Users" />
		</span>
	</div>
</template>

<style scoped>
@import "./searchInput.scss";
</style>
