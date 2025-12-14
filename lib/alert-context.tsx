"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface Alert {
  id: string
  userId: string
  userName: string
  userPhone: string
  location: {
    lat: number
    lng: number
    address: string
  }
  status: "active" | "resolved" | "cancelled"
  timestamp: Date
  respondingVolunteers: string[]
  messages: ChatMessage[]
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  message: string
  timestamp: Date
}

interface AlertContextType {
  alerts: Alert[]
  createAlert: (userId: string, userName: string, userPhone: string, location: Alert["location"]) => string
  updateAlertStatus: (alertId: string, status: Alert["status"]) => void
  respondToAlert: (alertId: string, volunteerId: string) => void
  addMessage: (alertId: string, message: Omit<ChatMessage, "id" | "timestamp">) => void
  getAlertById: (alertId: string) => Alert | undefined
  getUserActiveAlert: (userId: string) => Alert | undefined
}

const AlertContext = createContext<AlertContextType | undefined>(undefined)

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    // Load alerts from localStorage
    const storedAlerts = localStorage.getItem("sos_alerts")
    if (storedAlerts) {
      const parsed = JSON.parse(storedAlerts)
      setAlerts(
        parsed.map((alert: any) => ({
          ...alert,
          timestamp: new Date(alert.timestamp),
          messages: alert.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
        })),
      )
    }
  }, [])

  useEffect(() => {
    // Save alerts to localStorage
    if (alerts.length > 0) {
      localStorage.setItem("sos_alerts", JSON.stringify(alerts))
    }
  }, [alerts])

  const createAlert = (userId: string, userName: string, userPhone: string, location: Alert["location"]): string => {
    const newAlert: Alert = {
      id: Math.random().toString(36).substring(7),
      userId,
      userName,
      userPhone,
      location,
      status: "active",
      timestamp: new Date(),
      respondingVolunteers: [],
      messages: [],
    }

    setAlerts((prev) => [newAlert, ...prev])
    return newAlert.id
  }

  const updateAlertStatus = (alertId: string, status: Alert["status"]) => {
    setAlerts((prev) => prev.map((alert) => (alert.id === alertId ? { ...alert, status } : alert)))
  }

  const respondToAlert = (alertId: string, volunteerId: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId && !alert.respondingVolunteers.includes(volunteerId)
          ? { ...alert, respondingVolunteers: [...alert.respondingVolunteers, volunteerId] }
          : alert,
      ),
    )
  }

  const addMessage = (alertId: string, message: Omit<ChatMessage, "id" | "timestamp">) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
    }

    setAlerts((prev) =>
      prev.map((alert) => (alert.id === alertId ? { ...alert, messages: [...alert.messages, newMessage] } : alert)),
    )
  }

  const getAlertById = (alertId: string) => {
    return alerts.find((alert) => alert.id === alertId)
  }

  const getUserActiveAlert = (userId: string) => {
    return alerts.find((alert) => alert.userId === userId && alert.status === "active")
  }

  return (
    <AlertContext.Provider
      value={{
        alerts,
        createAlert,
        updateAlertStatus,
        respondToAlert,
        addMessage,
        getAlertById,
        getUserActiveAlert,
      }}
    >
      {children}
    </AlertContext.Provider>
  )
}

export function useAlerts() {
  const context = useContext(AlertContext)
  if (context === undefined) {
    throw new Error("useAlerts must be used within an AlertProvider")
  }
  return context
}
