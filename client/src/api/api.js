import { useStateStore } from '../store/state-store';

async function fetchWithAuth(url, method = 'GET', payload) {
	const store = useStateStore();
	try {
		return fetchRaw(url, method, payload, { Authorization: `Bearer ${store.user?.token}` });
	} catch (err) {
		if (err.status === 401) {
			const refreshed = await store.refreshToken(); // Updates store.user.token

			if (refreshed) {
				// Retry once with the new token
				return await fetchRaw(url, method, payload, {
					Authorization: `Bearer ${store.user?.token}`,
				});
			}
		}
		throw err;
	}
}

function fetchRaw(url, method = 'GET', payload, headers = {}) {
	const options = {};
	options.headers = Object.assign({ 'Content-Type': 'application/json' }, headers);
	options.method = method;
	options.body = JSON.stringify(payload);

	return fetch(url, options)
		.then((response) => {
			if (!response.ok) {
				const error = new Error(`Response status: ${response.status}`);
				error.status = response.status;
				error.response = response;
				throw error;
			}
			return response.text();
		})
		.then((responseText) => {
			if (!responseText) {
				return Promise.resolve({});
			}
			try {
				return Promise.resolve(JSON.parse(responseText));
			} catch (err) {
				console.log(err);
				return Promise.resolve({});
			}
		});
}

export function registerUser(user) {
	return fetchRaw('/register', 'POST', user);
}

export function loginUser(user) {
	return fetchRaw('/login', 'POST', user);
}

export function getLists() {
	return fetchWithAuth('/api/lists');
}

export function createList(listLabel) {
	return fetchWithAuth('/api/list/create', 'POST', { label: listLabel });
}
export function deleteList(listId) {
	return fetchWithAuth('/api/list/delete/', 'POST', { listId });
}

export function updateList(listId, listLabel) {
	return fetchWithAuth('/api/list/update', 'POST', { listId, newLabel: listLabel });
}

export function getList(listId) {
	return fetchWithAuth('/api/list/' + listId);
}

export function createListItem(listId, itemPayload) {
	return fetchWithAuth('/api/list/' + listId + '/item', 'POST', {
		action: 'CREATE',
		item: itemPayload,
	});
}

export function removeListItem(listId, itemPayload) {
	return fetchWithAuth('/api/list/' + listId + '/item', 'POST', {
		action: 'DELETE',
		item: itemPayload,
	});
}

export function updateListItem(listId, itemPayload) {
	return fetchWithAuth('/api/list/' + listId + '/item', 'POST', {
		action: 'UPDATE',
		item: itemPayload,
	});
}
