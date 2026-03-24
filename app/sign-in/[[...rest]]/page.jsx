import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-gray-50">
      <SignIn />
    </div>
  )
}
