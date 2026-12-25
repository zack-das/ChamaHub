async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.');
    }

    return data;
}

export function getChamas() {
    return request('/api/chamas');
}

export function createChama(formData) {
    return request('/api/chamas', {
        method: 'POST',
        body: JSON.stringify(formData)
    });
}
