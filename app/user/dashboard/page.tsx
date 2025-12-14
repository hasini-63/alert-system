"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useAlerts } from "@/lib/alert-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, MapPin, MessageSquare, Shield, LogOut, CheckCircle, X, Clock, History } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function UserDashboard() {
  const { user, logout, isLoading } = useAuth()
  const router = useRouter()
  const { createAlert, getUserActiveAlert, updateAlertStatus, getAlertById, addMessage } = useAlerts()
  const [activeAlert, setActiveAlert] = useState<ReturnType<typeof getAlertById>>()
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isActivating, setIsActivating] = useState(false)
  const [chatMessage, setChatMessage] = useState("")

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "user")) {
      router.push("/")
      return
    }

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.log("[v0] Location error:", error)
        },
      )
    }

    // Check for active alert
    if (user) {
      const alert = getUserActiveAlert(user.id)
      setActiveAlert(alert)
    }
  }, [user, getUserActiveAlert, isLoading, router])

  const handleSOSActivation = () => {
    if (!user || !location) return

    setIsActivating(true)

    // Simulate getting address from coordinates
    const address = `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`

    const alertId = createAlert(user.id, user.name, user.phone, {
      lat: location.lat,
      lng: location.lng,
      address,
    })

    const newAlert = getAlertById(alertId)
    setActiveAlert(newAlert)
    setIsActivating(false)
  }

  const handleCancelAlert = () => {
    if (activeAlert) {
      updateAlertStatus(activeAlert.id, "cancelled")
      setActiveAlert(undefined)
    }
  }

  const handleResolveAlert = () => {
    if (activeAlert) {
      updateAlertStatus(activeAlert.id, "resolved")
      setActiveAlert(undefined)
    }
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMessage.trim() || !activeAlert || !user) return

    addMessage(activeAlert.id, {
      senderId: user.id,
      senderName: user.name,
      message: chatMessage,
    })

    setChatMessage("")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-orange-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "user") return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">SafeGuard SOS</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/user/history">
                <Button variant="ghost" size="sm">
                  <History className="w-4 h-4 mr-2" />
                  History
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {!activeAlert ? (
          <>
            {/* SOS Button Section */}
            <div className="mb-8">
              <Card className="border-2 border-rose-200 bg-gradient-to-br from-rose-50 to-white">
                <CardHeader>
                  <CardTitle className="text-2xl text-center">Emergency SOS</CardTitle>
                  <CardDescription className="text-center">
                    Press the button below to alert nearby volunteers
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                  <button
                    onClick={handleSOSActivation}
                    disabled={isActivating || !location}
                    className="w-48 h-48 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white shadow-2xl hover:shadow-rose-300 transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="w-16 h-16 mb-2" />
                      <span className="text-2xl font-bold">SOS</span>
                      <span className="text-sm">Tap for Help</span>
                    </div>
                  </button>

                  {!location && (
                    <Alert>
                      <MapPin className="w-4 h-4" />
                      <AlertDescription>Waiting for location access...</AlertDescription>
                    </Alert>
                  )}

                  {location && (
                    <div className="text-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 inline mr-1" />
                      Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Info Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <Shield className="w-8 h-8 text-rose-600 mb-2" />
                  <CardTitle className="text-base">24/7 Protection</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">Instant alerts to nearby volunteers and emergency contacts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <MapPin className="w-8 h-8 text-orange-600 mb-2" />
                  <CardTitle className="text-base">Live Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">Share your real-time location with responders</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <MessageSquare className="w-8 h-8 text-blue-600 mb-2" />
                  <CardTitle className="text-base">Direct Chat</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">Communicate with volunteers in real-time</p>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <>
            {/* Active Alert View */}
            <Alert className="mb-6 border-rose-500 bg-rose-50">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <AlertDescription className="text-rose-900 font-semibold">
                SOS Alert Active - Help is on the way!
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Alert Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Alert Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Time</p>
                      <p className="text-sm text-gray-600">{activeAlert.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-gray-600">{activeAlert.location.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Responding Volunteers</p>
                      <p className="text-sm text-gray-600">
                        {activeAlert.respondingVolunteers.length > 0
                          ? `${activeAlert.respondingVolunteers.length} volunteer(s) responding`
                          : "Waiting for response..."}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <Button onClick={handleResolveAlert} className="w-full bg-green-600 hover:bg-green-700">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Safe
                    </Button>
                    <Button onClick={handleCancelAlert} variant="outline" className="w-full bg-transparent">
                      <X className="w-4 h-4 mr-2" />
                      Cancel Alert
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Chat */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Chat with Volunteers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="h-64 overflow-y-auto border rounded-lg p-4 bg-gray-50">
                      {activeAlert.messages.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center">No messages yet</p>
                      ) : (
                        <div className="space-y-3">
                          {activeAlert.messages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-lg p-3 ${
                                  msg.senderId === user.id ? "bg-rose-600 text-white" : "bg-white border"
                                }`}
                              >
                                <p className="text-xs font-medium mb-1">{msg.senderName}</p>
                                <p className="text-sm">{msg.message}</p>
                                <p
                                  className={`text-xs mt-1 ${msg.senderId === user.id ? "text-rose-100" : "text-gray-500"}`}
                                >
                                  {msg.timestamp.toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                      <Button type="submit" size="sm">
                        Send
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
