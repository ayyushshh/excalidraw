"use client"

import React, { useEffect } from "react"
import { useForm, SubmitHandler } from "react-hook-form"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import axios from "axios"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/toast"
import { setCookie, getCookie } from "@/lib/utils"

interface FormData {
  email: string
  password: string
}

export default function Signin() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()

  const router = useRouter()

  useEffect(() => {
    const token = getCookie("token")
    if (token) {
      router.replace("/inside")
    }
  }, [router])

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/v1/user/signin",
        {
          email: data.email,
          password: data.password,
        },
        {
          withCredentials: true,
        }
      )

      if (!response.data.success) {
        toast.add({
          title: "Signin Failed",
          description: "Signin failed, please try again",
          type: "error",
          priority: "high",
          timeout: 5000,
        })
        return
      }

      if (response.data.jwtToken) {
        setCookie("token", response.data.jwtToken, 3600)
      }

      toast.add({
        title: "✦ Signin Successful",
        description: "Signin successful, you can now browse the rooms and create rooms",
        type: "success",
        timeout: 5000,
      })
      router.replace("/inside")
    } catch (error) {
      console.error(error)
      toast.add({
        title: "Signin Failed",
        description: "Signin failed, please try again",
        type: "error",
        priority: "high",
        timeout: 5000,
      })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">
      <div className="flex min-h-[calc(100vh-2rem)] w-full max-w-7xl items-center justify-center rounded-3xl bg-black px-6 py-12 text-white sm:px-10">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-sm"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Sign in to continue
            </p>
          </div>

          <div className="space-y-5">
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-600 focus:border-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none transition-colors duration-200"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email",
                  },
                })}
              />
              <FieldDescription className={errors.email ? "text-red-400" : "text-zinc-500"}>
                {errors.email?.message || "Enter your registered email"}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-600 focus:border-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none transition-colors duration-200"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
              />
              <FieldDescription className={errors.password ? "text-red-400" : "text-zinc-500"}>
                {errors.password?.message || "Enter your password"}
              </FieldDescription>
            </Field>

            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full bg-white text-black hover:bg-zinc-200"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}