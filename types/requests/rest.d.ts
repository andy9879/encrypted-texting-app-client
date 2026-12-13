import type {
	AvailableKeyBundle,
	FriendRequests,
	IncomingPrivateMessage,
	KeyBundleUpload,
	SignedKey,
	UserId,
	UserSummary
} from '../common'

export interface CreateAccountRequest {
	username: string
	password: string
	iK: string
	sK: SignedKey
}

export type CreateAccountResponse =
	| { status: 'userCreated'; id: UserId }
	| { status: 'usernameExists' }

export interface LoginRequest {
	username: string
	password: string
}

export type LoginResponse =
	| { status: 'WrongUsernameOrPassword' }
	| ({
		status: 'successfullyLoggedIn'
		profilePicture: string
		friendRequests: FriendRequests
		IncomingMessages: IncomingPrivateMessage[]
		refreshToken: string
		jwt: string
	} & UserSummary)

export interface RefreshTokenRequest {
	refreshToken: string
}

export interface RefreshTokenResponse {
	jwt: string
	refreshToken: string
}

export interface AddKeyBundleRequest {
	bundle: KeyBundleUpload[]
}

export type AddKeyBundleResponse = void

export type FindUserResponse =
	| { found: false }
	| ({ found: true } & UserSummary)

export type RequestPreKeyBundleResponse =
	| { status: 'noKeyBundles' }
	| {
		status: 'successful'
		userId: UserId
		bundle: AvailableKeyBundle
	}

export type ProfilePictureResponse = string
export type ServerIconResponse = string | undefined
