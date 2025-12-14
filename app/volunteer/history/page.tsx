"use client"

import { useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useAlerts } from "@/lib/alert-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, MapPin, Clock, CheckCircle, XCircle, ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"

export default function VolunteerHistory() {
  const { user } = useAuth()
  const { alerts } = useAlerts()

  useEffect(() => {
    if (!user || user.role !== "volunteer") {
      window.location.href = "/"
    }
  }, [user])

  const respondedAlerts = alerts
    .filter((alert) => user && alert.respondingVolunteers.includes(user.id))
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/volunteer/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">Response History</h1>
                <p className="text-sm text-gray-600">{user.name}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{respondedAlerts.length}</p>
                <p className="text-sm text-gray-600 mt-1">Total Responses</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">
                  {respondedAlerts.filter((a) => a.status === "resolved").length}
                </p>
                <p className="text-sm text-gray-600 mt-1">Helped Successfully</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">
                  {respondedAlerts.filter((a) => a.status === "active").length}
                </p>
                <p className="text-sm text-gray-600 mt-1">Currently Responding</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* History List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Response History</CardTitle>
            <CardDescription>View all alerts you've responded to</CardDescription>
          </CardHeader>
          <CardContent>
            {respondedAlerts.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">No responses yet</p>
                <p className="text-sm text-gray-500">Start helping by responding to active alerts</p>
              </div>
            ) : (
              <div className="space-y-4">
                {respondedAlerts.map((alert) => (
                  <div key={alert.id} className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {alert.status === "resolved" ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : alert.status === "cancelled" ? (
                          <XCircle className="w-5 h-5 text-gray-500" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-rose-600" />
                        )}
                        <span className="font-semibold">{alert.userName}</span>
                      </div>
                      <Badge
                        variant={
                          alert.status === "resolved"
                            ? "default"
                            : alert.status === "cancelled"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          {alert.timestamp.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          {alert.location.address}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-gray-600">
                          <span className="font-medium">Total Volunteers:</span> {alert.respondingVolunteers.length}
                        </div>
                        <div className="text-gray-600">
                          <span className="font-medium">Messages:</span> {alert.messages.length}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
