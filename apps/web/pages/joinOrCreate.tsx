"use client"

import React, { useEffect } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"

import { Input } from "@/components/ui/input"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import Navbar from "@/components/Navbar"
import { getCookie } from "@/lib/utils"

export default function JoinOrCreate() {
  const router = useRouter()

  const [roomJoinName, setRoomJoinName] = React.useState("")
  const [createRoomName, setCreateRoomName] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [joinLoading, setJoinLoading] = React.useState(false)

  // Auth protection: ensure user is logged in
  useEffect(() => {
    const token = getCookie("token")
    if (!token) {
      toast.add({
        title: "Access Denied",
        description: "Please sign in to access the lobby",
        type: "warning",
        timeout: 4000,
      })
      router.replace("/signin")
    }
  }, [router])

  const onRoomCreation = async () => {
    const trimmedName = createRoomName.trim()
    if (!trimmedName) {
      toast.add({
        title: "Room Name Required",
        description: "Please enter a room name to create",
        type: "warning",
        timeout: 4000,
      })
      return
    }

    setLoading(true)
    try {
      const token = getCookie("token")
      const response = await axios.post(
        "http://localhost:8000/api/v1/room/create",
        {
          slug: trimmedName,
        },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      )

      if (!response.data.success) {
        toast.add({
          title: "Room Creation Failed",
          description: response.data.message || "Unable to create room",
          type: "error",
          priority: "high",
          timeout: 5000,
        })
        return
      }

      toast.add({
        title: "✦ Room Created Successfully",
        description: `Room "${trimmedName}" created! Redirecting to room...`,
        type: "success",
        timeout: 4000,
      })

      setCreateRoomName("")
      router.push(`/room/${encodeURIComponent(trimmedName)}`)
    } catch (error: any) {
      console.error(error)
      const errorMessage =
        error.response?.data?.message || "Unable to connect to the server"
      toast.add({
        title: "Room Creation Failed",
        description: errorMessage,
        type: "error",
        priority: "high",
        timeout: 5000,
      })
    } finally {
      setLoading(false)
    }
  }

  const onRoomJoin = async () => {
    const trimmedName = roomJoinName.trim()
    if (!trimmedName) {
      toast.add({
        title: "Room Name Required",
        description: "Please enter a room name to join",
        type: "warning",
        timeout: 4000,
      })
      return
    }

    const token = getCookie("token")
    if (!token) {
      toast.add({
        title: "Authentication Required",
        description: "No authentication token found. Please sign in.",
        type: "error",
        priority: "high",
        timeout: 5000,
      })
      router.replace("/signin")
      return
    }

    setJoinLoading(true)
    try {
      const isRoomExist = await axios.get(
        `http://localhost:8000/api/v1/room/${encodeURIComponent(trimmedName)}`,
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      )

      if (!isRoomExist.data?.success) {
        toast.add({
          title: "Room Not Found",
          description: "The room you are trying to join does not exist. Please create it first.",
          type: "error",
          priority: "high",
          timeout: 5000,
        })
        return
      }

      toast.add({
        title: "✦ Joining Room",
        description: `Connecting to room "${trimmedName}"...`,
        type: "success",
        timeout: 3000,
      })

      router.push(`/room/${encodeURIComponent(trimmedName)}`)
    } catch (error: any) {
      console.error("Error joining room:", error)
      const errorMessage =
        error.response?.data?.message || "Could not verify room existence"
      toast.add({
        title: "Join Error",
        description: errorMessage,
        type: "error",
        timeout: 4000,
      })
    } finally {
      setJoinLoading(false)
    }
  }

  const inputStyles =
    "border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-600 focus:border-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none transition-colors duration-200"

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Navbar title="Excalidraw Lobby" />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl rounded-3xl border border-zinc-800 bg-zinc-950 px-6 py-12 text-white sm:px-10 lg:px-14">
          
          {/* Header */}
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome to the Lobby
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Create a new room or join an existing one to start messaging and drawing.
            </p>
          </div>

          {/* Room Actions */}
          <div className="grid gap-6 md:grid-cols-2">

            {/* Create Room */}
            <div className="rounded-2xl border border-zinc-800 bg-black p-6 sm:p-8">
              <div>
                <h2 className="text-xl font-semibold">
                  Create a Room
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Create a room and invite others to collaborate.
                </p>
              </div>

              <div className="mt-7 space-y-5">
                <Field>
                  <FieldLabel htmlFor="createRoomName">
                    Room Name
                  </FieldLabel>

                  <Input
                    id="createRoomName"
                    value={createRoomName}
                    onChange={(e) =>
                      setCreateRoomName(e.target.value)
                    }
                    placeholder="my-room"
                    className={inputStyles}
                  />

                  <FieldDescription className="text-zinc-500">
                    Choose a unique name for your room.
                  </FieldDescription>
                </Field>

                <Button
                  type="button"
                  size="lg"
                  className="w-full bg-white text-black hover:bg-zinc-200"
                  onClick={onRoomCreation}
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Room"}
                </Button>
              </div>
            </div>

            {/* Join Room */}
            <div className="rounded-2xl border border-zinc-800 bg-black p-6 sm:p-8">
              <div>
                <h2 className="text-xl font-semibold">
                  Join a Room
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Enter the name of an existing room to join.
                </p>
              </div>

              <div className="mt-7 space-y-5">
                <Field>
                  <FieldLabel htmlFor="joinRoomName">
                    Room Name
                  </FieldLabel>

                  <Input
                    id="joinRoomName"
                    value={roomJoinName}
                    onChange={(e) =>
                      setRoomJoinName(e.target.value)
                    }
                    placeholder="room-name"
                    className={inputStyles}
                  />

                  <FieldDescription className="text-zinc-500">
                    Enter the room name you want to join.
                  </FieldDescription>
                </Field>

                <Button
                  type="button"
                  size="lg"
                  className="w-full bg-white text-black hover:bg-zinc-200"
                  onClick={onRoomJoin}
                  disabled={joinLoading}
                >
                  {joinLoading ? "Joining..." : "Join Room"}
                </Button>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}