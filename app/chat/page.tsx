'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useChatStore } from '@/lib/store'

export default function ChatPage() {
  const [message, setMessage] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { user, messages, addMessage, setMessages, isConnected, setConnected, setUser } = useChatStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setUser(data.user)
          } else {
            router.push('/')
          }
        })
        .catch(() => router.push('/'))
      return
    }

    fetch('/api/messages')
      .then(res => res.json())
      .then(data => setMessages(data.messages || []))

    // Server-Sent Events for real-time updates (Vercel compatible)
    const eventSource = new EventSource('/api/realtime')
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'message') {
        addMessage(data.message)
      }
    }
    setConnected(true)

    return () => {
      eventSource.close()
      setConnected(false)
    }
  }, [user, setUser, router, setMessages, addMessage, setConnected])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !user) return

    try {
      const usersResponse = await fetch('/api/users')
      const usersData = await usersResponse.json()
      const otherUser = usersData.users?.find((u: any) => u.id !== user.id)
      
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: otherUser?.id || 'temp-id',
          content: message,
          nonce: 'temp-nonce'
        })
      })

      if (response.ok) {
        const data = await response.json()
        addMessage(data.message)
        setMessage('')
      }
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  if (!user) return <div className="min-h-screen bg-[#0b141a] flex items-center justify-center text-white">Loading...</div>

  const otherUser = user?.email === 'tiwariadarsh0704@gmail.com' ? 'Divyani' : 'Adarsh'

  return (
    <div className="h-screen flex flex-col bg-[#0b141a]">
      <div className="bg-[#202c33] p-4 flex items-center space-x-3 border-b border-[#2a3942]">
        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-semibold">
          {otherUser[0]}
        </div>
        <div className="flex-1">
          <h1 className="text-white font-medium">{otherUser}</h1>
          <p className="text-[#8696a0] text-sm">{isConnected ? 'online' : 'offline'}</p>
        </div>
        <div className="flex space-x-6 text-[#8696a0]">
          <button onClick={() => alert('Voice call feature coming soon')} className="hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          <button onClick={() => alert('Video call feature coming soon')} className="hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#0b141a]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg relative ${
                msg.senderId === user.id
                  ? 'bg-[#005c4b] text-white rounded-br-none'
                  : 'bg-[#202c33] text-white rounded-bl-none'
              }`}
            >
              <p className="text-sm">{msg.content}</p>
              <div className="flex items-center justify-end space-x-1 mt-1">
                <span className="text-xs text-[#8696a0]">
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
                {msg.senderId === user.id && (
                  <svg className="w-4 h-4 text-[#53bdeb]" fill="currentColor" viewBox="0 0 16 15">
                    <path d="m15.01 3.316-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l3.61 3.465c.143.14.361.125.484-.033L10.91 3.879a.366.366 0 0 0-.063-.512z"/>
                  </svg>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-[#202c33] p-4">
        <form onSubmit={sendMessage} className="flex items-center space-x-3">
          <input type="file" id="file-upload" className="hidden" />
          <button type="button" onClick={() => document.getElementById('file-upload')?.click()} className="text-[#8696a0] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <div className="flex-1 bg-[#2a3942] rounded-full flex items-center px-4 py-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message"
              className="flex-1 bg-transparent text-white placeholder-[#8696a0] focus:outline-none"
            />
            <div className="relative">
              <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="text-[#8696a0] hover:text-white ml-2 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M16 14h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </button>
              {showEmojiPicker && (
                <div className="fixed inset-0 z-40" onClick={() => setShowEmojiPicker(false)}></div>
              )}
              {showEmojiPicker && (
                <div className="absolute bottom-12 right-0 bg-[#202c33] border border-[#2a3942] rounded-lg p-4 shadow-xl z-50 max-h-96 overflow-y-auto">
                  <div className="grid grid-cols-8 gap-1 w-80">
                    {['😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '🥰', '😘', '😗', '😙', '😚', '🙂', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐', '😯', '😪', '😫', '😴', '😌', '🤤', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '😇', '🤠', '😁', '😎', '🤓', '🥸', '🥶', '🥴', '😵', '😲', '🤯', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾', '👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤏', '✋', '🖐️', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '🖤', '🤎', '💔', '❣️', '💕', '💖', '💗', '💓', '💞', '💘', '💝', '💟', '♥️', '🔥', '💯', '✨', '🎆', '🎇', '⭐', '🌟', '⚡', '💥', '💨', '💦', '💧', '💫', '💎', '💍', '💋', '💌', '💐', '🌹', '🌷', '🌸', '🌺', '🌻', '🌼', '🌵', '🌱', '🍀', '🌿', '☘️', '🍁', '🍂', '🍃', '🍄', '🌲', '🌳', '🌴', '🌵', '🌶️', '🌽', '🌾', '🌿', '🍀', '🍁', '🍂', '🍃', '🍄', '🍅', '🍆', '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🍎', '🍏', '🍐', '🍑', '🍒', '🍓', '🥝', '🍅', '🥥', '🥕', '🥖', '🥗', '🥔', '🥜', '🥞', '🥑', '🌶️', '🥒', '🥬', '🥭', '🍄', '🌰', '🍞', '🥖', '🥨', '🥯', '🥐', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🍚', '🍙', '🍘', '🍥', '🍠', '🍤', '🍡', '🥪', '🥙', '🥘', '🌭', '🍔', '🍟', '🍕', '🥫', '🥪', '🌮', '🌯', '🥙', '🥘', '🥚', '🍳', '🥓', '🥞', '🥠', '🥡', '🍦', '🍧', '🍨', '🍩', '🍪', '🎂', '🍰', '🥧', '🥮', '🍫', '🍬', '🍭', '🍮', '🍯', '🍼', '☕', '🍵', '🥤', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🍾', '🎆', '🎇', '🎉', '🎊', '🎍', '🎎', '🎐', '🎑', '🎒', '🎓', '🎆', '🎇', '🎉', '🎊', '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🦝', '🐻', '🐼', '🦘', '🐨', '🐯', '🦁', '🐅', '🐆', '🐴', '🦄', '🦓', '🐮', '🐂', '🐃', '🐄', '🐷', '🐖', '🐑', '🐐', '🐪', '🐫', '🦒', '🦌', '🐘', '🦏', '🦛', '🐭', '🐁', '🐀', '🐹', '🐰', '🐇', '🐿️', '🦔', '🐾', '🐉', '🐲', '🌵', '🎄', '🌲', '🌳', '🌴', '🌱', '🌿', '☘️', '🍀', '🎍', '🌾', '🌺', '🌻', '🌹', '🌷', '🌼', '🌸', '🌺', '🌻', '🌼', '🌹', '🌷', '🌸', '🌵', '🌱', '🍀', '🌿', '☘️', '🍁', '🍂', '🍃', '🍄', '🌍', '🌎', '🌏', '🌐', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '🌚', '🌛', '🌜', '🌝', '🌞', '🌟', '⭐', '🌠', '☁️', '⛅', '⛈️', '🌤️', '🌥️', '🌦️', '🌧️', '🌨️', '🌩️', '🌪️', '🌫️', '🌬️', '🌀', '🌈', '🌂', '☂️', '☔', '⚡', '❄️', '☃️', '⛄', '☄️', '🔥', '💧', '🌊', '🏔️', '🏕️', '🏖️', '🏜️', '🏝️', '🏞️', '🏟️', '🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏮', '🏯', '🏰', '🗼', '🏗️', '🏭', '🏰', '⛪', '🕌', '🕍', '🕎', '⛩️', '🗺️', '🗾', '🎠', '🎡', '🎢', '💈', '🎪', '🎭', '🖼️', '🎨', '🎰', '🚂', '🚃', '🚄', '🚅', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚞', '🚋', '🚌', '🚍', '🚎', '🚐', '🚑', '🚒', '🚓', '🚔', '🚕', '🚖', '🚗', '🚘', '🚙', '🚚', '🚛', '🚜', '🏎️', '🏍️', '🛵', '🚦', '🚨', '🚀', '🛰️', '✈️', '🛫', '🛬', '🪂', '💺', '🛶', '⛵', '🚤', '🛳️', '⛴️', '🚢', '⚓', '⛽', '🚧', '🚦', '🚥', '🚏', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏮', '🏯', '🏰', '🗼', '🏗️', '🏭', '🏰', '⛪', '🕌', '🕍', '🕎', '⛩️', '🗺️', '🗾', '🎠', '🎡', '🎢', '💈', '🎪', '🎭', '🖼️', '🎨', '🎰', '⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎧', '🎤', '🎥', '🎦', '🎧', '🎨', '🎩', '🎪', '🎫', '🎬', '🎭', '🎮', '🎯', '🎰', '🎱', '🎲', '🎳', '🎴', '🎵', '🎶', '🎷', '🎸', '🎹', '🎺', '🎻', '🥁', '🥂', '🥃', '🎼', '🎽', '🎾', '🎿', '🏀', '🏁', '🏂', '🏃', '🏄', '🏅', '🏆', '🏇', '🏈', '🏉', '🏊', '🏋️', '🏌️', '🏍️', '🏎️', '🏏', '🏐', '🏑', '🏒', '🏓', '🏔️', '🏕️', '🏖️', '🏗️', '🏘️', '🏙️', '🏚️', '🏛️', '🏜️', '🏝️', '🏞️', '🏟️', '🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏧', '🏨', '🏩', '🏪', '🏫', '🏬', '🏭', '🏮', '🏯', '🏰', '🗼', '🏗️', '🏭', '🏰', '⛪', '🕌', '🕍', '🕎', '⛩️', '🗺️', '🗾', '🎠', '🎡', '🎢', '💈', '🎪', '🎭', '🖼️', '🎨', '🎰', '🔍', '🔎', '🕯️', '💡', '🔦', '🏮', '📖', '📗', '📘', '📙', '📚', '📛', '📜', '📝', '📞', '📟', '📠', '📡', '📢', '📣', '📤', '📥', '📦', '📧', '📨', '📩', '📪', '📫', '📬', '📭', '📮', '📯', '📰', '📱', '📲', '📳', '📴', '📵', '📶', '📷', '📸', '📹', '📺', '📻', '📼', '📽️', '📾', '📿', '🔀', '🔁', '🔂', '🔃', '🔄', '🔅', '🔆', '🔇', '🔈', '🔉', '🔊', '🔋', '🔌', '🔍', '🔎', '🔏', '🔐', '🔑', '🔒', '🔓', '🔔', '🔕', '🔖', '🔗', '🔘', '🔙', '🔚', '🔛', '🔜', '🔝', '🔞', '🔟', '🔠', '🔡', '🔢', '🔣', '🔤', '🔥', '🔦', '🔧', '🔨', '🔩', '🔪', '🔫', '🔬', '🔭', '🔮', '🔯', '🔰', '🔱', '🔲', '🔳', '🔴', '🔵', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '🔼', '🔽', '❤️‍🔥', '❤️‍🩹', '❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '🖤', '🤎', '💔', '❣️', '💕', '💖', '💗', '💓', '💞', '💘', '💝', '💟', '♥️', '💋', '💌', '💍', '💎', '💏', '💐', '🌍', '🌎', '🌏', '🌐', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🌙', '🌚', '🌛', '🌜', '🌝', '🌞', '🌟', '⭐', '🌠', '☁️', '⛅', '⛈️', '🌤️', '🌥️', '🌦️', '🌧️', '🌨️', '🌩️', '🌪️', '🌫️', '🌬️', '🌀', '🌈', '🌂', '☂️', '☔', '⚡', '❄️', '☃️', '⛄', '☄️', '🔥', '💧', '🌊'].map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setMessage(message + emoji)
                          setShowEmojiPicker(false)
                        }}
                        className="text-xl hover:bg-[#2a3942] p-1.5 rounded transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={!message.trim()}
            className="bg-[#00a884] hover:bg-[#00916a] text-white p-3 rounded-full disabled:opacity-50 disabled:bg-[#8696a0] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}