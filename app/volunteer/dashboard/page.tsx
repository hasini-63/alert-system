"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useAlerts } from "@/lib/alert-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, MapPin, MessageSquare, Shield, LogOut, Clock, Phone, Navigation, History } from "lucide-react"
import { AlertMap } from "@/components/map/alert-map"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function VolunteerDashboard() {
  const { user, logout, isLoading } = useAuth()
  const router = useRouter()
  const { alerts, respondToAlert, getAlertById, addMessage } = useAlerts()
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null)
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [chatMessage, setChatMessage] = useState("")

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "volunteer")) {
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
  }, [user, isLoading, router])

  const activeAlerts = alerts.filter((alert) => alert.status === "active")
  const selectedAlertData = selectedAlert ? getAlertById(selectedAlert) : null

  const handleRespond = (alertId: string) => {
    if (user) {
      respondToAlert(alertId, user.id)
      setSelectedAlert(alertId)
    }
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMessage.trim() || !selectedAlert || !user) return

    addMessage(selectedAlert, {
      senderId: user.id,
      senderName: user.name,
      message: chatMessage,
    })

    setChatMessage("")
  }

  const calculateDistance = (alert: { lat: number; lng: number }) => {
    if (!location) return "Unknown"
    // Simplified distance calculation
    const dx = Math.abs(alert.lat - location.lat)
    const dy = Math.abs(alert.lng - location.lng)
    const dist = Math.sqrt(dx * dx + dy * dy) * 111 // rough km conversion
    return `${dist.toFixed(1)} km`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-rose-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || user.role !== "volunteer") return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Volunteer Dashboard</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={activeAlerts.length > 0 ? "destructive" : "secondary"}>
                {activeAlerts.length} Active Alert{activeAlerts.length !== 1 ? "s" : ""}
              </Badge>
              <Link href="/volunteer/history">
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

      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <Card className="h-[500px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Alert Map
                </CardTitle>
                <CardDescription>View active alerts near your location</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <AlertMap alerts={activeAlerts} center={location || undefined} onAlertClick={setSelectedAlert} />
              </CardContent>
            </Card>

            {/* Selected Alert Detail */}
            {selectedAlertData && (
              <Card className="mt-6">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-rose-600" />
                        Alert Details
                      </CardTitle>
                      <CardDescription>Emergency assistance needed</CardDescription>
                    </div>
                    <Badge variant="destructive">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Name</p>
                          <p className="text-sm text-gray-600">{selectedAlertData.userName}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Phone</p>
                          <p className="text-sm text-gray-600">{selectedAlertData.userPhone}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Time</p>
                          <p className="text-sm text-gray-600">{selectedAlertData.timestamp.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Location</p>
                          <p className="text-sm text-gray-600">{selectedAlertData.location.address}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Navigation className="w-5 h-5 text-gray-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Distance</p>
                          <p className="text-sm text-gray-600">{calculateDistance(selectedAlertData.location)}</p>
                        </div>
                      </div>

                      {!selectedAlertData.respondingVolunteers.includes(user.id) && (
                        <Button
                          onClick={() => handleRespond(selectedAlertData.id)}
                          className="w-full bg-orange-600 hover:bg-orange-700"
                        >
                          Respond to Alert
                        </Button>
                      )}
                    </div>

                    {/* Chat */}
                    <div>
                      <div className="mb-2">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          Chat
                        </h4>
                      </div>
                      <div className="space-y-4">
                        <div className="h-48 overflow-y-auto border rounded-lg p-3 bg-gray-50">
                          {selectedAlertData.messages.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center">No messages yet</p>
                          ) : (
                            <div className="space-y-3">
                              {selectedAlertData.messages.map((msg) => (
                                <div
                                  key={msg.id}
                                  className={`flex ${msg.senderId === user.id ? "justify-end" : "justify-start"}`}
                                >
                                  <div
                                    className={`max-w-[80%] rounded-lg p-2 ${
                                      msg.senderId === user.id ? "bg-orange-600 text-white" : "bg-white border"
                                    }`}
                                  >
                                    <p className="text-xs font-medium mb-1">{msg.senderName}</p>
                                    <p className="text-sm">{msg.message}</p>
                                    <p
                                      className={`text-xs mt-1 ${msg.senderId === user.id ? "text-orange-100" : "text-gray-500"}`}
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
                            className="flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          <Button type="submit" size="sm">
                            Send
                          </Button>
                        </form>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Alerts List */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Active Alerts</CardTitle>
                <CardDescription>Emergency requests in your area</CardDescription>
              </CardHeader>
              <CardContent>
                {activeAlerts.length === 0 ? (
                  <div className="text-center py-8">
                    <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No active alerts</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeAlerts.map((alert) => (
                      <button
                        key={alert.id}
                        onClick={() => setSelectedAlert(alert.id)}
                        className={`w-full text-left p-4 rounded-lg border transition-all ${
                          selectedAlert === alert.id
                            ? "border-orange-600 bg-orange-50"
                            : "border-gray-200 bg-white hover:border-orange-300"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600" />
                            <span className="font-semibold text-sm">{alert.userName}</span>
                          </div>
                          {alert.respondingVolunteers.includes(user.id) && (
                            <Badge variant="secondary" className="text-xs">
                              Responding
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1 text-xs text-gray-600">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {calculateDistance(alert.location)} away
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {alert.timestamp.toLocaleTimeString()}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-base">Your Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Responses Today</span>
                  <span className="font-semibold">
                    {alerts.filter((a) => a.respondingVolunteers.includes(user.id)).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Alerts</span>
                  <span className="font-semibold">{activeAlerts.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <Badge variant={location ? "default" : "secondary"}>{location ? "Online" : "Offline"}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
