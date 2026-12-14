import { addKeyBundle } from "./serverApi";
import { useClientDataStore } from "@/stores/clientData";
import { v4 as uuid } from "uuid";
import { requestPreKeyBundle as requestPreKeyBundleReq } from "@/scripts/serverApi.js";
import type {
	AvailableKeyBundle,
	KeySignature,
	KeyBundleUpload,
	StoredKeyBundle,
	UserId,
} from "../../types/common";

export async function createKeyPair() {
	return await window.manageKeys.createKeyPair();
}

export async function signKey(pub: string, priv: string) {
	//TODO Hash pub key before siging
	return await window.manageKeys.signKey(pub, priv);
}

export async function getSharedSecret(pub: string, priv: string) {
	return await window.manageKeys.getSharedSecret(pub, priv);
}

export async function verifySig(
	sig: KeySignature,
	signedContent: string,
	pub: string,
) {
	return await window.manageKeys.verifySig(sig, signedContent, pub);
}

export async function hkdf(input: string, info: string) {
	return await window.manageKeys.hkdf(input, info);
}

export async function encrypt(hash: string, text: string) {
	return await window.manageKeys.encrypt(hash, text);
}

export async function decrypt(hash: string, text: string) {
	return await window.manageKeys.decrypt(hash, text);
}

export async function checkPreKeyBundles() {
	let clientData = useClientDataStore();

	const amountOfOneTimeKeys = Object.keys(clientData.data.keyBundles).length;

	if (amountOfOneTimeKeys > 1000) return;

	let keyBundle: StoredKeyBundle[] = [];

	for (let i = 0; i < 100; i++) {
		let key = await window.manageKeys.createKeyPair();
		keyBundle.push({
			...key,
			id: uuid(),
			iss: Date.now(),
		});
	}

	keyBundle.forEach((key) => {
		clientData.data.keyBundles[key.id] = key;
	});

	clientData.writeData();

	const publicKeyBundle: KeyBundleUpload[] = keyBundle.map((key) => ({
		id: key.id,
		pub: key.pub,
	}));

	await addKeyBundle(publicKeyBundle);
}

export async function requestPreKeyBundle(
	userId: UserId,
): Promise<AvailableKeyBundle | null> {
	const request = await requestPreKeyBundleReq(userId);
	if (request.status !== "successful") return null;

	return request.bundle;
}
