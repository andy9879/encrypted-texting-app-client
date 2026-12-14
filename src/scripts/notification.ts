export async function createNotification(title: string, body: string) {
	await window.notification.createNotification(title, body);
}
