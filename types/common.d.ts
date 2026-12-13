export type UserId = string

export interface UserSummary {
	id: UserId
	username: string
	profilePicture?: string
}

export interface KeySignature {
	r: string
	s: string
}

export interface SignedKey {
	pub: string
	sig: KeySignature
}

export interface KeyPair {
	priv: string
	pub: string
	iss?: number
	sig?: KeySignature
}

export interface StoredKeyBundle extends KeyPair {
	id: string
	iss: number
}

export interface Friend extends UserSummary {
	iK?: string
	sK?: SignedKey
}

export interface FriendRequests {
	incoming: UserSummary[]
	outgoing: UserSummary[]
}

export interface KeyBundleUpload {
	id: string
	pub: string
}

export interface AvailableKeyBundle {
	oK: KeyBundleUpload
	iK: string
	sK: SignedKey
}

export interface OutgoingPrivateMessage {
	id: string
	encryptedText: string
	eK: string | null
	oKId: string | null
	to: UserId
	time: number
}

export interface IncomingPrivateMessage {
	id: string
	userId: UserId
	encryptedText: string
	eK: string | null
	oKId: string | null
	time: string | Date
	from: UserId
	createdAt: string | Date
}

export interface ServerChannel {
	id: string
	title: string
	order: number
	encrypted: boolean
}

export interface ServerRole {
	id: string
	title: string
	permissions: unknown
}

export interface ServerMember {
	user: UserSummary
	assignedRoles: Array<{ serverRoleId: string }>
}

export interface ServerUpdate {
	id: string
	title: string
	ownerId: UserId
	channels: ServerChannel[]
	roles: ServerRole[]
	serverMembers: ServerMember[]
}
