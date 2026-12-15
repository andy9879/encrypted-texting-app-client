import { invoke } from "@tauri-apps/api/core";
import { sendNotification } from "@tauri-apps/plugin-notification";
import { secp256k1 } from "@noble/curves/secp256k1";
import { Base64 } from "js-base64";
import { hkdf } from "@noble/hashes/hkdf";
import { sha256 } from "@noble/hashes/sha2";
import CryptoJS from "crypto-js";
import type { KeyPair, KeySignature } from "../types/common";

export const manageFiles = {
	getUserData: (hash: string) => invoke<unknown>("get_user_data", { hash }),
	writeUserData: (data: unknown, hash: string) => invoke<void>("write_user_data", { data, hash }),
	changeUsername: (username: string) => invoke<void>("change_username", { username }),
};

export const manageKeys = {
	createKeyPair: async (): Promise<KeyPair> => {
		const priv = secp256k1.utils.randomPrivateKey();
		const pub = secp256k1.getPublicKey(priv);
		return { priv: Base64.fromUint8Array(priv), pub: Base64.fromUint8Array(pub) };
	},
	signKey: async (pub: string, priv: string): Promise<KeySignature> => {
		const sig = secp256k1.sign(Base64.toUint8Array(pub), Base64.toUint8Array(priv));
		return { r: `0x${sig.r.toString(16)}`, s: `0x${sig.s.toString(16)}` };
	},
	getSharedSecret: async (pub: string, priv: string): Promise<string> => {
		const secret = secp256k1.getSharedSecret(Base64.toUint8Array(priv), Base64.toUint8Array(pub));
		return Base64.fromUint8Array(secret);
	},
	verifySig: async (sig: KeySignature, signedContent: string, pub: string): Promise<boolean> => {
		const signature = new secp256k1.Signature(BigInt(sig.r), BigInt(sig.s));
		return secp256k1.verify(signature.toBytes("compact"), Base64.toUint8Array(signedContent), Base64.toUint8Array(pub));
	},
	hkdf: async (input: string, info: string): Promise<string> =>
		Base64.fromUint8Array(hkdf(sha256, Base64.toUint8Array(input), undefined, info, 32)),
	encrypt: async (hash: string, text: string): Promise<string> => {
		const keyBytes = Base64.toUint8Array(hash);
		const iv = globalThis.crypto.getRandomValues(new Uint8Array(16));
		const key = CryptoJS.lib.WordArray.create(keyBytes as unknown as number[]);
		const ivWord = CryptoJS.lib.WordArray.create(iv as unknown as number[]);
		const encrypted = CryptoJS.AES.encrypt(text, key, { iv: ivWord }).ciphertext.toString(CryptoJS.enc.Base64);
		return `${Base64.fromUint8Array(iv)}:${encrypted}`;
	},
	decrypt: async (hash: string, text: string): Promise<string> => {
		const [ivText, encryptedText] = text.split(":");
		const keyBytes = Base64.toUint8Array(hash);
		const iv = Base64.toUint8Array(ivText);
		const key = CryptoJS.lib.WordArray.create(keyBytes as unknown as number[]);
		const ivWord = CryptoJS.lib.WordArray.create(iv as unknown as number[]);
		const ciphertext = CryptoJS.enc.Base64.parse(encryptedText);
		const decrypted = CryptoJS.AES.decrypt(
			CryptoJS.lib.CipherParams.create({ ciphertext }),
			key,
			{ iv: ivWord },
		);
		return decrypted.toString(CryptoJS.enc.Utf8);
	},
};

export const notification = {
	createNotification: async (title: string, body: string) => {
		await sendNotification({ title, body });
	},
};
