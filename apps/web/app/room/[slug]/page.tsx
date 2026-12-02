"use client"

import React, { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import axios from "axios"
import Navbar from "@/components/Navbar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { getCookie } from "@/lib/utils"
import { ArrowLeft, Send, MessageSquare, Loader2 } from "lucide-react"

interface ChatMessage {
  id?: number
  message: string
  userId?: string
  user?: {
    id?: string
    name?: string
    email?: string
  }
  roomId?: number
  createdAt?: string
}

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params?.slug as string

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(true)
  const [ws, setWs] = useState<WebSocket | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 1. Auth check and fetch previous 50 chats from backend
  useEffect(() => {
    const token = getCookie("token")
    if (!token) {
      toast.add({
        title: "Authentication Required",
        description: "Please sign in to access the room",
        type: "error",
        timeout: 4000,
      })
      router.replace("/signin")
      return
    }

    if (!slug) return

    const fetchChats = async () => {
      try {
        setLoading(true)
        const response = await axios.get(
          `http://localhost:8000/api/v1/room/chats/${encodeURIComponent(slug)}`,
          {
            withCredentials: true,
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        )

        if (response.data.success && Array.isArray(response.data.data)) {
          setMessages(response.data.data)
        }
      } catch (error: any) {
        console.error("Error fetching chats:", error)
        toast.add({
          title: "Failed to load chats",
          description: error.response?.data?.message || "Could not fetch message history",
          type: "warning",
          timeout: 4000,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchChats()
  }, [slug, router])

  // 2. Connect to WebSocket server and join room
  useEffect(() => {
    const token = getCookie("token")
    if (!token || !slug) return

    let socket: WebSocket | null = null
    try {
      socket = new WebSocket(`ws://localhost:8080?token=${token}`)

      socket.onopen = () => {
        console.log("Connected to WebSocket for room:", slug)
        setConnecting(false)

        // Send join payload to ws-backend
        socket?.send(
          JSON.stringify({
            type: "join",
            roomName: slug,
          })
        )
      }

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === "chat" && data.message) {
            setMessages((prev) => {
              // Deduplicate by message ID if present
              if (data.id && prev.some((m) => m.id === data.id)) {
                return prev
              }
              return [
                ...prev,
                {
                  id: data.id,
                  message: data.message,
                  userId: data.userId,
                  user: data.user,
                },
              ]
            })
          } else if (data.type === "error") {
            toast.add({
              title: "Room Error",
              description: data.message || "An error occurred",
              type: "error",
              timeout: 4000,
            })
          }
        } catch (e) {
          console.error("Failed to parse WS message:", e)
        }
      }

      socket.onerror = (err) => {
        console.error("WebSocket error:", err)
        setConnecting(false)
        toast.add({
          title: "WebSocket Error",
          description: "Connection error with room server",
          type: "error",
          timeout: 4000,
        })
      }

      socket.onclose = () => {
        console.log("WebSocket connection closed")
        setConnecting(false)
      }

      setWs(socket)
    } catch (err) {
      console.error("Failed to setup WebSocket:", err)
      setConnecting(false)
    }

    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "leave_room",
            roomName: slug,
          })
        )
        socket.close()
      }
    }
  }, [slug])

  // 3. Send message handler
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    const text = inputMessage.trim()
    if (!text) return

    if (!ws || ws.readyState !== WebSocket.OPEN) {
      toast.add({
        title: "Connection Offline",
        description: "WebSocket connection is not active. Try refreshing.",
        type: "error",
        timeout: 4000,
      })
      return
    }

    const payload = {
      type: "message",
      roomName: slug,
      message: text,
    }

    ws.send(JSON.stringify(payload))
    setInputMessage("")
  }

  return (
    <div className="flex h-screen w-full flex-col bg-black text-white">
      {/* Top Navigation */}
      <Navbar title={`Room: ${slug || "Loading..."}`} />

      {/* Main Chat Layout */}
      <div className="flex flex-1 overflow-hidden p-4 sm:p-6">
        <div className="mx-auto flex h-full w-full max-w-5xl flex-col rounded-3xl border border-zinc-800 bg-zinc-950">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/inside")}
                className="text-zinc-400 hover:bg-zinc-900 hover:text-white"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Lobby
              </Button>
              <div className="h-4 w-[1px] bg-zinc-800" />
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-zinc-400" />
                <h1 className="font-semibold tracking-tight text-white sm:text-lg">
                  #{slug}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-zinc-400">
                {connecting ? "Connecting..." : "Live"}
              </span>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loading ? (
              <div className="flex h-full items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading room history...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500">
                <MessageSquare className="h-10 w-10 mb-2 opacity-40" />
                <p className="text-base font-medium">No messages yet</p>
                <p className="text-xs text-zinc-600">Be the first to send a message in this room!</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const uniqueKey = msg.id
                  ? `msg-id-${msg.id}`
                  : `ws-${index}-${msg.message.substring(0, 15)}`
                const senderName = msg.user?.name || "Member"

                return (
                  <div
                    key={uniqueKey}
                    className="flex flex-col gap-1 items-start"
                  >
                    <span className="text-xs font-medium text-zinc-400 pl-1">
                      {senderName}
                    </span>
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 max-w-xl shadow-sm">
                      {msg.message}
                    </div>
                  </div>
                )
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar: One Input & One Button */}
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-3 border-t border-zinc-800 p-4 sm:p-6"
          >
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              className="border-zinc-800 bg-black text-white placeholder:text-zinc-600 focus:border-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={connecting}
            />

            <Button
              type="submit"
              size="lg"
              className="bg-white text-black hover:bg-zinc-200 shrink-0"
              disabled={connecting || !inputMessage.trim()}
            >
              <Send className="mr-2 h-4 w-4" />
              Send
            </Button>
          </form>

        </div>
      </div>
    </div>
  )
}
