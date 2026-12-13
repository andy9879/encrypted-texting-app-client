import { useServerDataStore } from '@/stores/serverData'
import type {
	AddKeyBundleRequest,
	AddKeyBundleResponse,
	CreateAccountRequest,
	CreateAccountResponse,
	FindUserResponse,
	LoginRequest,
	LoginResponse,
	RefreshTokenRequest,
	RefreshTokenResponse,
	RequestPreKeyBundleResponse,
	ServerIconResponse
} from '../../types/requests/rest'
import type { UserId } from '../../types/common'

let serverUrl: string | null = null
let serverPort: number | null = null

export { serverUrl as url }
export { serverPort as port }

interface RestOptions {
	method?: 'GET' | 'POST'
	body?: unknown
	authenticated?: boolean
}

function createUrl () {
	if (serverUrl === null || serverPort === null) {
		throw new Error('Server connection has not been configured')
	}

	return `https://${serverUrl}:${serverPort}`
}

function authHeader () {
	const serverData = useServerDataStore()

	return { authorization: `Bearer ${serverData.jwt ?? ''}` }
}

async function restRequest<TResponse> (
	path: string,
	options: RestOptions = {}
): Promise<TResponse> {
	const headers: Record<string, string> = {}

	if (options.body !== undefined) {
		headers['Content-Type'] = 'application/json'
	}

	if (options.authenticated) {
		Object.assign(headers, authHeader())
	}

	const response = await fetch(`${createUrl()}${path}`, {
		headers,
		body: options.body === undefined ? undefined : JSON.stringify(options.body),
		method: options.method ?? 'GET'
	})

	if (!response.ok) {
		throw new Error(`REST request failed with status ${response.status}`)
	}

	if (response.status === 204 || response.headers.get('content-length') === '0') {
		return undefined as TResponse
	}

	return response.json() as Promise<TResponse>
}

async function rawRestRequest (path: string) {
	const response = await fetch(`${createUrl()}${path}`)

	if (!response.ok) {
		throw new Error(`REST request failed with status ${response.status}`)
	}

	return response
}

export function setServerConfig (config: { url: string; port: number }) {
	serverUrl = config.url
	serverPort = config.port
}

export async function refreshToken (): Promise<RefreshTokenResponse> {
	const serverData = useServerDataStore()
	const body: RefreshTokenRequest = {
		refreshToken: serverData.refreshToken ?? ''
	}

	return restRequest<RefreshTokenResponse>('/account/refreshJwt', {
		method: 'POST',
		body,
		authenticated: true
	})
}

export async function getUserProfilePic (username: string) {
	const response = await rawRestRequest(`/users/profilePicture/${encodeURIComponent(username)}/`)

	if (response.body === null) {
		throw new Error('Profile picture response did not contain a body')
	}

	return response.body
}

export async function getServerIcon (serverId: string): Promise<ServerIconResponse> {
	const response = await rawRestRequest(`/servers/icon/${encodeURIComponent(serverId)}`)
	return response.text()
}

export function createAccount (data: CreateAccountRequest): Promise<CreateAccountResponse> {
	return restRequest<CreateAccountResponse>('/account/createAccount', {
		method: 'POST',
		body: data
	})
}

export function login (data: LoginRequest): Promise<LoginResponse> {
	return restRequest<LoginResponse>('/account/login', {
		method: 'POST',
		body: data
	})
}

export function addKeyBundle (
	bundle: AddKeyBundleRequest['bundle']
): Promise<AddKeyBundleResponse> {
	const body: AddKeyBundleRequest = { bundle }

	return restRequest<AddKeyBundleResponse>('/account/addKeyBundle', {
		method: 'POST',
		body,
		authenticated: true
	})
}

export function requestPreKeyBundle (
	userId: UserId
): Promise<RequestPreKeyBundleResponse> {
	return restRequest<RequestPreKeyBundleResponse>(
		`/users/requestPreKeyBundle/${encodeURIComponent(userId)}`,
		{ authenticated: true }
	)
}

export function findUser (username: string): Promise<FindUserResponse> {
	return restRequest<FindUserResponse>(
		`/users/findUser/${encodeURIComponent(username)}`,
		{ authenticated: true }
	)
}
