import { defaultMessages } from "./custom_types";
import type { MessagesMap } from "./custom_types";
export function getApiUrl() {
	if (!process.env.API_URL) throw new Error("Missing API_URL in env vars");
	else return process.env.API_URL
}

export async function protectedFetch(request: Request, end_point: string, method: string, body?: string) {
	const cookie = request.headers.get('cookie');
	let headers;
	if (method != "GET") {
		headers = {
			"cookie": cookie || '',  // forward cookies
			"Content-Type": "application/json"
		}
	} else {
		headers = {
			"cookie": cookie || '',  // forward cookies
		}
	}
	const res = await fetch(getApiUrl() + end_point, {
		method: method,
		headers: headers,
		body: body ?? null
	});
	return res
}

export async function ifLoggedIn(request: Request, fn: () => Promise<Response> | void): Promise<{ response: Response | void, userId: () => Promise<any> } | null> {
	const res = await getSession(request);
	if (res.ok) {
		const response = await fn();
		const userId = await res.json();
		return { response, userId }
	}
	else { return null }


}

export async function getSession(request: Request) {

	const res = await protectedFetch(request, 'api/users/session', 'GET');
	const checkedRes = await checkErrorOnFetch(res, { 401: 'No logeado' });
	if (checkedRes.status == 401) console.log("No logeado");
	return checkedRes;
}

export async function checkErrorOnFetch(response: Response, customMessages: MessagesMap = {}) {
    const message =
        customMessages[response.status] ||
        defaultMessages[response.status] ||
        `Unexpected error (status ${response.status})`;

    if (!response.ok) {
        let errorDetail = "";
        try {
            const data = await response.json();
            if (data?.error) {
                errorDetail = `: ${data.error}`;
            }
        } catch {
            console.log(response + " Doesn't have a body");
        }

        return new Response(
            JSON.stringify({error: message + errorDetail}),
            {
                status: response.status,
                headers: {"Content-Type": "application/json"},
            }
        );
    } else {
        const data = await response.json();
        console.log("Json recibido", data);
        const withMessage = {
            ...data,
            message,
        };

        return new Response(JSON.stringify(withMessage), {
            status: response.status,
            headers: {"Content-Type": "application/json"},
        });
    }
}

export function convertDataToCard(title?: string,
	description?: string,
	value?: string,
	footerTitle?: string,
	footerSubtitle?: string,
	action?: string) {
	return {

		title,
		description,
		value,
		footerTitle,
		footerSubtitle,
		action
	}


}
