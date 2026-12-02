"use client"

import React from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { deleteCookie } from "@/lib/utils"
import { LogOut } from "lucide-react"

export default function Navbar({ title = "Excalidraw" }: { title?: string }) {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = React.useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await axios.post(
        "http://localhost:8000/api/v1/user/logout",
        {},
        { withCredentials: true }
      )
    } catch (e) {
      console.error("Logout API error:", e)
    } finally {
      deleteCookie("token")
      toast.add({
        title: "Logged Out",
        description: "You have been logged out successfully",
        type: "info",
        timeout: 4000,
      })
      router.replace("/signin")
    }
  }

  return (
    <header className="flex w-full items-center justify-between border-b border-zinc-800 bg-black px-6 py-4 text-white">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white font-bold text-black">
          E
        </div>
        <span className="text-lg font-semibold tracking-tight">{title}</span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          disabled={loggingOut}
          className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {loggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </header>
  )
}
