import { LocalFileStorage } from "@remix-run/file-storage/local";
export const fileStorage = new LocalFileStorage(
	"./public/pdf",

);

export function getStorageKey(Id: string) {
	return `${Id}`;
}


