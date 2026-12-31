import AuthPage from "@/components/auth/AuthPage";
export default async function SignUp({ searchParams }: PageProps<"/signup">) {
    return <AuthPage signup next={(await searchParams).next} />;
}
