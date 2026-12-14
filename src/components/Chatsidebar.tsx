'use client'
import { useEffect, useRef, useState } from 'react'

type Message = { role: 'user' | 'ai'; text: string }

const ChatSidebar = () => {
    const [open, setOpen] = useState(false)
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        { role: 'ai', text: 'Hi! Ask me anything about using Message Anyone.' },
    ])
    const bottomRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, open])

    const updateLastAi = (text: string) =>
        setMessages((prev) => {
            const copy = [...prev]
            copy[copy.length - 1] = { role: 'ai', text }
            return copy
        })

    const sendQuestion = async () => {
        const question = input.trim()
        if (question.length < 3 || loading) return

        setInput('')
        setLoading(true)
        setMessages((prev) => [
            ...prev,
            { role: 'user', text: question },
            { role: 'ai', text: '' },
        ])

        try {
            const res = await fetch('/api/chat-with-ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question }),
            })

            // error responses (400/500) come back as JSON: { answer }
            if (!res.ok || !res.body) {
                const data = await res.json().catch(() => null)
                updateLastAi(data?.answer ?? 'Something went wrong.')
                return
            }

            // success: read the streamed plain text
            const reader = res.body.getReader()
            const decoder = new TextDecoder()
            let full = ''
            while (true) {
                const { done, value } = await reader.read()
                if (done) break
                full += decoder.decode(value, { stream: true })
                updateLastAi(full)
            }
            if (!full.trim()) updateLastAi('No answer received. Please try again.')
        } catch {
            updateLastAi('Network error. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            {/* Floating button */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    aria-label="Open AI assistant"
                    className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-lg transition hover:scale-105 dark:bg-white dark:text-black"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-6 w-6"
                    >
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                </button>
            )}

            {/* Sidebar panel */}
            <aside
                className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-gray-200 bg-white shadow-xl transition-transform duration-300 dark:border-zinc-800 dark:bg-zinc-900 ${
                    open ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-zinc-800">
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                        AI Assistant
                    </h2>
                    <button
                        onClick={() => setOpen(false)}
                        aria-label="Close assistant"
                        className="rounded p-1 text-gray-500 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                        ✕
                    </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                                    m.role === 'user'
                                        ? 'bg-black text-white dark:bg-white dark:text-black'
                                        : 'bg-gray-100 text-gray-900 dark:bg-zinc-800 dark:text-zinc-100'
                                }`}
                            >
                                {m.text || (loading && i === messages.length - 1 ? '...' : '')}
                            </div>
                        </div>
                    ))}
                    <div ref={bottomRef} />
                </div>

                <div className="flex gap-2 border-t border-gray-200 p-3 dark:border-zinc-800">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                sendQuestion()
                            }
                        }}
                        maxLength={300}
                        placeholder="Ask a question..."
                        className="flex-1 rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-gray-500 dark:border-zinc-700 dark:text-white"
                    />
                    <button
                        onClick={sendQuestion}
                        disabled={loading || input.trim().length < 3}
                        className="rounded-md bg-black px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-black"
                    >
                        Send
                    </button>
                </div>
            </aside>
        </>
    )
}

export default ChatSidebar