import { notification } from "@/tauri";

export async function createNotification(title: string, body: string) {
	await notification.createNotification(title, body);
}
