import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import type {
	ClientToServerEvents,
	ServerToClientEvents
} from '../../types/requests/socket'

import { useClientDataStore } from '@/stores/clientData'

import { useServerDataStore } from '@/stores/serverData'

import { url, port } from '@/scripts/serverApi'

import {
	getSharedSecret,
	hkdf,
	decrypt,
	checkPreKeyBundles
} from '@/scripts/manageKeys'

import { sanitize } from './sanitize'

let socketInstance: Socket<ServerToClientEvents, ClientToServerEvents> =
	null as unknown as Socket<ServerToClientEvents, ClientToServerEvents>

function socketGlobalListeners () {
	let clientData = useClientDataStore()
	let serverData = useServerDataStore()
	let socket = socketInstance

	socket.on('friendRequestUpdate', async req => {
		console.log('Received Friend Request Update')

		let res = JSON.parse(JSON.stringify(req))

		//TODO Remove this statement and all references to it
		for (let request of [...req.incoming, ...req.outgoing]) {
			request.profilePicture = await serverData.otherUserProfilePicture(
				request.username
			)
		}

		serverData.friendRequests = req

		socket.emit('friendRequestUpdateRes', res)
	})

	//TODO add some way to reset friend to allow a ik change with a warning or something
	//TODO Theres probably a race condition between adding a new friend and receiving private messages if the friend request was accept while the other user is offline
	//TODO Turn friends into a hash map
	socket.on('updateFriends', async friends => {
		serverData.friends = friends

		friends.forEach(friend => {
			if (
				clientData.data.friends.findIndex(
					clientFriend => clientFriend.username == friend.username
				) < 0
			) {
				clientData.data.friends.push({
					...friend,
					privetMessage: {
						incoming: {
							messages: [],
							decryptedMessageIds: [],
							unread: 0
						},
						outgoing: {
							messages: []
						}
					}
				})
			}
		})

		clientData.writeData()

		socket.emit(
			'receivedFriendUpdate',
			friends.map(friend => friend.id)
		)

		console.log('Updated Friends')
	})

	socket.on('PrivateMessagesUpdate', async messages => {
		let user = clientData.data
		let friends = user.friends
		checkPreKeyBundles()

		messages.forEach(async message => {
			let friend = friends.find(friend => friend.id === message.from)

			if (friend === undefined) {
				socket.emit('receivedPrivateMessage', message.id)
				return
			}

			let incoming = friend.privetMessage.incoming

			if (
				incoming.decryptedMessageIds.includes(message.id) ||
				message.oKId === null ||
				message.eK === null
			) {
				socket.emit('receivedPrivateMessage', message.id)
				return
			}

			const identityPrivateKey = user.iK.priv
			const signedPrivateKey = user.sK.priv
			const friendIdentityKey = friend.iK as string | undefined
			const oneTimeKey = user.keyBundles[message.oKId]

			if (
				identityPrivateKey === undefined ||
				signedPrivateKey === undefined ||
				friendIdentityKey === undefined ||
				oneTimeKey === undefined
			) {
				console.error('Cannot decrypt private message: key material is missing')
				return
			}

			delete user.keyBundles[message.oKId]

			let secret = null

			let sharedSecretArr = await Promise.all([
				getSharedSecret(identityPrivateKey, message.eK),
				getSharedSecret(signedPrivateKey, friendIdentityKey),
				getSharedSecret(signedPrivateKey, message.eK),
				getSharedSecret(oneTimeKey.priv, message.eK)
			])

			secret = await hkdf(
				sharedSecretArr.reduce((newSecret, secret) => {
					return newSecret + secret
				}),
				oneTimeKey.id
			)

			incoming.decryptedMessageIds.push(message.id)

			let text = await decrypt(secret, message.encryptedText)

			socket.emit('receivedPrivateMessage', message.id)

			let sanitizeText = sanitize(text)

			incoming.messages.push({
				text: sanitizeText,
				time: new Date(message.time).getTime(),
				id: message.id
			})

			incoming.unread += 1

			clientData.writeData()
		})
	})

	socket.on('updateServer', async server => {
		serverData.servers[server.id] = server
	})
}

function updateAll () {
	socketInstance.emit('updateAllRequest')
}

export function socketInit () {
	let serverData = useServerDataStore()

	socketInstance = io('https://' + url + ':' + port, {
		extraHeaders: {
			authorization: `bearer ${serverData.jwt}`
		}
	}) as Socket<ServerToClientEvents, ClientToServerEvents>

	socketGlobalListeners()
	updateAll()
}

export function refreshTokenHeader (newToken: string) {
	socketInstance.io.opts.extraHeaders ??= {}
	socketInstance.io.opts.extraHeaders.authorization = `bearer ${newToken}`
	socketInstance.disconnect()
	socketInstance.connect()
	updateAll()
}

export { socketInstance as socket }
