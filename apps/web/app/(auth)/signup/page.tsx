"use client";

import React, { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { setCookie, getCookie } from "@/lib/utils";

interface FormData {
  username: string;
  email: string;
  password: string;
  photo?: string;
}

export default function Signup() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const router = useRouter();

  useEffect(() => {
    const token = getCookie("token");
    if (token) {
      router.replace("/inside");
    }
  }, [router]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/v1/user/signup",
        {
            email: data.email,
            password: data.password,
            name: data.username,
            photo: data.photo
        },
        {
          withCredentials: true
        }
      );

      if (!response.data.success) {
        toast.add({
          title: "Signup Failed",
          description: "Signup failed, please try again",
          type: "error",
          priority: "high",
          timeout: 5000,
        })
        return;
      }

      if (response.data.jwtToken) {
        setCookie("token", response.data.jwtToken, 3600);
      }

      toast.add({
        title: "✦ Signup Successful",
        description: "Signup successful, you can now browse the rooms",
        type: "success",
        timeout: 5000,
      })
      router.replace("/inside");
    } catch (error) {
      console.error(error);
      toast.add({
        title: "Signup Failed",
        description: "Signup failed, please try again",
        type: "error",
        priority: "high",
        timeout: 5000,
      })
    }
  };
  const inputStyles =
    "border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-600 focus:border-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none transition-colors duration-200";

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">
      <div className="flex min-h-[calc(100vh-2rem)] w-full max-w-7xl items-center justify-center rounded-3xl bg-black px-6 py-12 text-white sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">
              Create an account
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Enter your details to get started.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <Field>
              <FieldLabel htmlFor="username">
                Username
              </FieldLabel>

              <Input
                id="username"
                placeholder="johndoe"
                className={`${inputStyles}`}
                {...register("username", {
                  required: "Username is required",
                  minLength: {
                    value: 3,
                    message: "Username must be at least 3 characters",
                  },
                  maxLength: {
                    value: 255,
                    message: "Username must be less than 255 characters",
                  },
                })}
              />
                <FieldDescription className={errors.username ? "text-red-400" : "text-zinc-500"}>
                  {errors.username ? errors.username.message : "Choose a cooly name"}
                </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="email">
                Email
              </FieldLabel>

              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className={`${inputStyles}`}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email",
                  },
                })}
              />

                <FieldDescription className={errors.email ? "text-red-400" : "text-zinc-500"}>
                  {errors.email ? errors.email.message : "We'll use this to sign you in"}
                </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="password">
                Password
              </FieldLabel>

              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`${inputStyles}`}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
              />
                <FieldDescription className={ errors.password ? "text-red-400" : "text-zinc-500"}>
                  {errors.password ? errors.password.message : "Password must be at least 6 characters"}
                </FieldDescription>
            </Field>

            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full bg-white text-black hover:bg-zinc-200"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => router.push("/signin")}
              className="text-white hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}