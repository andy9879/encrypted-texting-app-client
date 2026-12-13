import type {
	Friend,
	FriendRequests,
	IncomingPrivateMessage,
	OutgoingPrivateMessage,
	ServerUpdate,
	UserId
} from '../common'

export type FriendRequestRequest = UserId
export type CancelFriendRequestRequest = UserId
export type AcceptFriendRequestRequest = UserId
export type ReceivedFriendUpdateRequest = UserId[]
export type ReceivedPrivateMessageRequest = string
export type ChangeProfilePictureRequest = string
export type CreateServerRequest = string
export type UpdateAllRequest = void
export type FriendRequestUpdateResponse = FriendRequests

export interface ClientToServerEvents {
	FriendRequest: (request: FriendRequestRequest) => void
	cancelFriendRequest: (request: CancelFriendRequestRequest) => void
	acceptFriendRequest: (request: AcceptFriendRequestRequest) => void
	receivedFriendUpdate: (request: ReceivedFriendUpdateRequest) => void
	updateAllRequest: (request?: UpdateAllRequest) => void
	friendRequestUpdateRes: (request: FriendRequestUpdateResponse) => void
	sendPrivateMessage: (request: OutgoingPrivateMessage) => void
	receivedPrivateMessage: (request: ReceivedPrivateMessageRequest) => void
	changeProfilePicture: (request: ChangeProfilePictureRequest) => void
	createServer: (request: CreateServerRequest) => void
}

export interface ServerToClientEvents {
	friendRequestUpdate: (response: FriendRequestUpdateResponse) => void
	updateFriends: (response: Friend[]) => void
	PrivateMessagesUpdate: (response: IncomingPrivateMessage[]) => void
	updateServer: (response: ServerUpdate) => void
}
