"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { authenticate } from "@/lib/actions";
import Submit from "../shared/Submit";
export default function AuthForm({
    signup,
    next,
}: {
    signup: boolean;
    next: string;
}) {
    const [visible, setVisible] = useState(false);
    const [error, action] = useActionState(
        authenticate.bind(null, signup, next),
        ""
    );
    return (
        <form action={action} className="fields">
            {signup && (
                <label>
                    Name
                    <input
                        required
                        name="name"
                        autoComplete="name"
                        placeholder="Your name"
                    />
                </label>
            )}
            <label>
                Email
                <input
                    name="email"
                    required
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                />
            </label>
            <label htmlFor="password">Password</label>
            <div className="password">
                <input
                    id="password"
                    name="password"
                    type={visible ? "text" : "password"}
                    required
                    autoComplete={signup ? "new-password" : "current-password"}
                    placeholder={
                        signup ? "Create a password" : "Enter your password"
                    }
                />
                <button
                    type="button"
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="icon-btn"
                    onClick={() => setVisible(!visible)}
                >
                    {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
            </div>
            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}
            <Submit
                label={signup ? "Sign up" : "Sign in"}
                busy={signup ? "Creating account" : "Signing in"}
            />
        </form>
    );
}
