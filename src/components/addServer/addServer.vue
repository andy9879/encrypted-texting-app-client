<script setup lang="ts">
import { ref, defineEmits } from 'vue'
import { socket } from '@/scripts/socket'

let serverName = ref('')

const emit = defineEmits(['close'])

async function createServer () {
	socket.emit('createServer', serverName.value)
	emit('close')
}
</script>

<template>
	<div class="row">
		<div class="col-6">
			<h3>Join Server</h3>
			<div style="display: flex">
				<b-button style="margin-right: 10px">Join</b-button>

				<b-input class="textInput" placeholder="Invite Code"></b-input>
			</div>
		</div>
		<div class="col-6">
			<h3>Create Server</h3>
			<div style="display: flex">
				<b-button @click="createServer()" style="margin-right: 10px">
					Create
				</b-button>

				<b-input
					v-model="serverName"
					class="textInput"
					placeholder="Server Name"
					type="text"
				></b-input>
			</div>
		</div>
	</div>
</template>

<style scoped>
@import './addServer.scss';
</style>
