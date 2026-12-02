import axios from 'axios'

export const API = 'http://localhost:3000'

export function authHeaders() {
    const token = localStorage.getItem('token')
    return { Authorization: `Bearer ${token}` }
}

export function api() {
    return axios.create({
        baseURL: API,
        headers: authHeaders()
    })
}
