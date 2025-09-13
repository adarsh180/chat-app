import { create } from 'zustand'

interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: Date
  delivered: boolean
  read: boolean
}

interface User {
  id: string
  email: string
  publicKey?: string
}

interface ChatState {
  user: User | null
  messages: Message[]
  isConnected: boolean
  isTyping: boolean
  sharedKey: CryptoKey | null
  
  setUser: (user: User | null) => void
  addMessage: (message: Message) => void
  setMessages: (messages: Message[]) => void
  setConnected: (connected: boolean) => void
  setTyping: (typing: boolean) => void
  setSharedKey: (key: CryptoKey | null) => void
}

export const useChatStore = create<ChatState>((set) => ({
  user: null,
  messages: [],
  isConnected: false,
  isTyping: false,
  sharedKey: null,
  
  setUser: (user) => set({ user }),
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message].sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
  })),
  setMessages: (messages) => set({ messages }),
  setConnected: (connected) => set({ isConnected: connected }),
  setTyping: (typing) => set({ isTyping: typing }),
  setSharedKey: (key) => set({ sharedKey: key })
}))