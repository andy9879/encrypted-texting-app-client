// preload.js

// All the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.

import type { KeySignature } from "./types/common";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("manageFiles", {
	getUserData: (hash: string) => ipcRenderer.invoke("getUserData", hash),
	writeUserData: (data: unknown, hash: string) =>
		ipcRenderer.invoke("writeUserData", data, hash),
	changeUsername: (username: string) =>
		ipcRenderer.invoke("changeUsername", username),

	// we can also expose variables, not just functions
});
contextBridge.exposeInMainWorld("manageKeys", {
	createKeyPair: () => ipcRenderer.invoke("createKeyPair"),
	signKey: (pub: string, priv: string) =>
		ipcRenderer.invoke("signKey", pub, priv),
	getSharedSecret: (pub: string, priv: string) =>
		ipcRenderer.invoke("getSharedSecret", pub, priv),
	verifySig: (sig: KeySignature, signedContent: string, pub: string) =>
		ipcRenderer.invoke("verifySig", sig, signedContent, pub),
	hkdf: (input: string, info: string) =>
		ipcRenderer.invoke("hkdf", input, info),
	encrypt: (hash: string, text: string) =>
		ipcRenderer.invoke("encrypt", hash, text),
	decrypt: (hash: string, text: string) =>
		ipcRenderer.invoke("decrypt", hash, text),
});

contextBridge.exposeInMainWorld("notification", {
	createNotification: (title: string, body: string) =>
		ipcRenderer.invoke("createNotification", title, body),
});
