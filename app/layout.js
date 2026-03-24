import { Inter } from "next/font/google";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { checkUser } from "@/lib/checkUser";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export default async function RootLayout({ children }) {
  await checkUser(); 

  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
     <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
       
          <Header />
          <main className="min-h-screen pt-24">{children}</main>
          <Toaster richColors/>
          <footer className="bg-blue-50 py-12">
            <div className="container mx-auto text-center text-gray-600">
              <p>Made with ❤️ by Ishika</p>
            </div>
          </footer>
      </body>
     </html>
    </ClerkProvider>
  ); 
}
