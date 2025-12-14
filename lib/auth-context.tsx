"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type UserRole = "user" | "volunteer"

interface User {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  emergencyContacts?: string[]
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, role: UserRole) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

interface RegisterData {
  name: string
  email: string
  phone: string
  password: string
  role: UserRole
  emergencyContacts?: string[]
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem("sos_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const register = async (data: RegisterData): Promise<boolean> => {
    // Simulate registration
    const newUser: User = {
      id: Math.random().toString(36).substring(7),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      emergencyContacts: data.emergencyContacts || [],
    }

    // Store user data
    const users = JSON.parse(localStorage.getItem("sos_users") || "[]")
    users.push({ ...newUser, password: data.password })
    localStorage.setItem("sos_users", JSON.stringify(users))

    setUser(newUser)
    localStorage.setItem("sos_user", JSON.stringify(newUser))
    return true
  }

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    // Simulate login
    const users = JSON.parse(localStorage.getItem("sos_users") || "[]")
    const foundUser = users.find((u: any) => u.email === email && u.password === password && u.role === role)

    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      localStorage.setItem("sos_user", JSON.stringify(userWithoutPassword))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("sos_user")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
