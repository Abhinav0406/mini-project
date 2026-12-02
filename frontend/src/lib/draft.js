const KEY = 'imagine-that-create-draft'

export function saveDraft(draft) {
    try {
        localStorage.setItem(KEY, JSON.stringify({
            ...draft,
            // don't persist giant blob previews forever if missing urls
            savedAt: Date.now()
        }))
    } catch (err) {
        console.log(err)
    }
}

export function loadDraft() {
    try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return null
        return JSON.parse(raw)
    } catch (err) {
        console.log(err)
        return null
    }
}

export function clearDraft() {
    localStorage.removeItem(KEY)
}
