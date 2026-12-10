/// <reference types="vite/client" />

interface KeyPair {
	priv: string;
	pub: string;
	iss?: number;
	sig?: KeySignature;
}

interface KeySignature {
	r: string;
	s: string;
}

interface Window {
	manageFiles: {
		getUserData(hash: string): Promise<unknown>;
		writeUserData(data: unknown, hash: string): Promise<void>;
		changeUsername(username: string): Promise<void>;
	};
	manageKeys: {
		createKeyPair(): Promise<KeyPair>;
		signKey(pub: string, priv: string): Promise<KeySignature>;
		getSharedSecret(pub: string, priv: string): Promise<string>;
		verifySig(sig: KeySignature, signedContent: string, pub: string): Promise<boolean>;
		hkdf(input: string, info: string): Promise<string>;
		encrypt(hash: string, text: string): Promise<string>;
		decrypt(hash: string, text: string): Promise<string>;
	};
	notification: {
		createNotification(title: string, body: string): Promise<void>;
	};
}
