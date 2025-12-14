"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { Shield, Users, MapPin, MessageSquare } from "lucide-react"
import { useRouter } from "next/navigation"

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [selectedRole, setSelectedRole] = useState<"user" | "volunteer" | null>(null)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.role === "user") {
        router.push("/user/dashboard")
      } else if (user.role === "volunteer") {
        router.push("/volunteer/dashboard")
      }
    }
  }, [isAuthenticated, user, isLoading, router])

  const handleAuthSuccess = () => {
    if (selectedRole === "user") {
      router.push("/user/dashboard")
    } else if (selectedRole === "volunteer") {
      router.push("/volunteer/dashboard")
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </main>
    )
  }

  if (isAuthenticated) {
    return null
  }

  if (selectedRole) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="w-full max-w-md">
          <Button variant="ghost" onClick={() => setSelectedRole(null)} className="mb-4">
            ← Back
          </Button>
          {authMode === "login" ? (
            <LoginForm
              role={selectedRole}
              onSuccess={handleAuthSuccess}
              onSwitchToRegister={() => setAuthMode("register")}
            />
          ) : (
            <RegisterForm
              role={selectedRole}
              onSuccess={handleAuthSuccess}
              onSwitchToLogin={() => setAuthMode("login")}
            />
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-orange-50">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-rose-600 rounded-full mb-6">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4 text-balance">SafeGuard SOS</h1>
          <p className="text-xl text-gray-600 mb-8 text-pretty">
            Your trusted emergency response system. Get help instantly with one tap, connect with nearby volunteers, and
            stay safe.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">One-Tap SOS</h3>
            <p className="text-gray-600 text-sm">
              Instantly alert nearby volunteers and emergency contacts with your exact location
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Real-Time Tracking</h3>
            <p className="text-gray-600 text-sm">Share your live location with volunteers who can reach you quickly</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Direct Communication</h3>
            <p className="text-gray-600 text-sm">Chat with volunteers and coordinate help in real-time</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-center mb-6">Get Started</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setSelectedRole("user")
                  setAuthMode("register")
                }}
                className="group relative overflow-hidden bg-gradient-to-br from-rose-500 to-rose-600 text-white p-6 rounded-xl hover:shadow-xl transition-all"
              >
                <div className="relative z-10">
                  <Shield className="w-8 h-8 mb-3" />
                  <h3 className="text-xl font-semibold mb-2">I Need Help</h3>
                  <p className="text-rose-100 text-sm">Access emergency SOS features</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setSelectedRole("volunteer")
                  setAuthMode("register")
                }}
                className="group relative overflow-hidden bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl hover:shadow-xl transition-all"
              >
                <div className="relative z-10">
                  <Users className="w-8 h-8 mb-3" />
                  <h3 className="text-xl font-semibold mb-2">I Want to Help</h3>
                  <p className="text-orange-100 text-sm">Become a volunteer responder</p>
                </div>
              </button>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setSelectedRole("user")
                  setAuthMode("login")
                }}
                className="text-gray-600 hover:text-gray-900 text-sm"
              >
                Already have an account? Sign in
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-12 border-t border-gray-200">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-rose-600 mb-2">24/7</div>
            <div className="text-sm text-gray-600">Emergency Support</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-orange-600 mb-2">{"<2min"}</div>
            <div className="text-sm text-gray-600">Average Response</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-600 mb-2">100%</div>
            <div className="text-sm text-gray-600">Secure & Private</div>
          </div>
        </div>
      </section>
    </main>
  )
}
