import { addKeyBundle } from "./serverApi";
import { useClientDataStore } from "@/stores/clientData";
import { v4 as uuid } from "uuid";
import { requestPreKeyBundle as requestPreKeyBundleReq } from "@/scripts/serverApi.js";
import { manageKeys as tauriManageKeys } from "@/tauri";
import type {
	AvailableKeyBundle,
	KeySignature,
	KeyBundleUpload,
	StoredKeyBundle,
	UserId,
} from "../../types/common";

export async function createKeyPair() {
	return await tauriManageKeys.createKeyPair();
}

export async function signKey(pub: string, priv: string) {
	//TODO Hash pub key before siging
	return await tauriManageKeys.signKey(pub, priv);
}

export async function getSharedSecret(pub: string, priv: string) {
	return await tauriManageKeys.getSharedSecret(pub, priv);
}

export async function verifySig(
	sig: KeySignature,
	signedContent: string,
	pub: string,
) {
	return await tauriManageKeys.verifySig(sig, signedContent, pub);
}

export async function hkdf(input: string, info: string) {
	return await tauriManageKeys.hkdf(input, info);
}

export async function encrypt(hash: string, text: string) {
	return await tauriManageKeys.encrypt(hash, text);
}

export async function decrypt(hash: string, text: string) {
	return await tauriManageKeys.decrypt(hash, text);
}

export async function checkPreKeyBundles() {
	let clientData = useClientDataStore();

	const amountOfOneTimeKeys = Object.keys(clientData.data.keyBundles).length;

	if (amountOfOneTimeKeys > 1000) return;

	let keyBundle: StoredKeyBundle[] = [];

	for (let i = 0; i < 100; i++) {
		let key = await tauriManageKeys.createKeyPair();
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
