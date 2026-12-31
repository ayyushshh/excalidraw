import AuthPage from "@/components/auth/AuthPage";
export default async function SignIn({ searchParams }: PageProps<"/signin">) {
    return <AuthPage signup={false} next={(await searchParams).next} />;
}
