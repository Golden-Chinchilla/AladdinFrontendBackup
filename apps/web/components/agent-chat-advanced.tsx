"use client"

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { agentChat } from '@/lib/api/agent'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@aladdin/ui/components/dialog"

interface Message {
  id: string
  content: string
  sender: 'user' | 'agent'
  timestamp: Date
  type: 'text' | 'image' | 'file' | 'system'
  isTyping?: boolean
  metadata?: {
    fileName?: string
    fileSize?: number
    fileType?: string
    imageUrl?: string
  }
}

interface Agent {
  id: string
  name: string
  avatar?: string
  description?: string
  status: 'online' | 'offline' | 'busy'
  capabilities?: string[]
  agent_url: string
  task_id: string
  webhook_url: string
}

interface AgentChatAdvancedProps {
  agent: Agent
  isOpen: boolean
  onClose: () => void
  className?: string

}

export function AgentChatAdvanced({
  agent,
  isOpen,
  onClose,
  className,
}: AgentChatAdvancedProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // 生成本地存储的key
  const getStorageKey = (agentId: string) => `agent_chat_${agentId}`

  // 保存消息到本地存储
  const saveMessagesToLocal = (messages: Message[], agentId: string) => {
    try {
      const storageKey = getStorageKey(agentId)
      localStorage.setItem(storageKey, JSON.stringify(messages))
    } catch (error) {
      console.error('保存聊天记录到本地存储失败:', error)
    }
  }

  // 从本地存储获取消息
  const getMessagesFromLocal = (agentId: string): Message[] => {
    try {
      const storageKey = getStorageKey(agentId)
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const parsed = JSON.parse(stored)
        // 确保时间戳是Date对象
        return parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }
    } catch (error) {
      console.error('从本地存储获取聊天记录失败:', error)
    }
    return []
  }

  // 从服务端获取历史记录
  const fetchHistoryFromServer = async (agentId: string): Promise<Message[]> => {
    try {
      // 这里需要根据实际API调整
      // const response = await fetch(`/api/agent/${agentId}/history`)
      // const data = await response.json()
      // return data.messages || []
      
      // 暂时返回空数组，等待实际API实现
      return []
    } catch (error) {
      console.error('从服务端获取历史记录失败:', error)
      return []
    }
  }

  // 初始化聊天记录
  const initializeChatHistory = async () => {
    // 优先从本地获取
    const localMessages = getMessagesFromLocal(agent.id)
    if (localMessages.length > 0) {
      setMessages(localMessages)
      return
    }

    // 本地没有记录，从服务端获取
    try {
      const serverMessages = await fetchHistoryFromServer(agent.id)
      if (serverMessages.length > 0) {
        setMessages(serverMessages)
        // 保存到本地存储
        saveMessagesToLocal(serverMessages, agent.id)
      }
    } catch (error) {
      console.error('获取历史记录失败:', error)
    }
  }

  // 清除聊天记录
  const clearChatHistory = () => {
    setMessages([])
    try {
      const storageKey = getStorageKey(agent.id)
      localStorage.removeItem(storageKey)
    } catch (error) {
      console.error('清除本地聊天记录失败:', error)
    }
  }

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // 初始化聊天记录
  useEffect(() => {
    if (isOpen) {
      initializeChatHistory()
    }
  }, [isOpen, agent.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 聚焦输入框
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // 发送文本消息
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    }

    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    // 立即保存到本地存储
    saveMessagesToLocal(newMessages, agent.id)
    
    setInputValue('')
    setIsLoading(true)
    setIsTyping(true)

    onMessageSent?.(userMessage)
  }

  // 监听消息发送
  const onMessageSent = async (message: Message) => {

    const response = await agentChat({
      task_id: agent.task_id,
      prompt: message.content,
      webhook_url: agent.webhook_url,
      count: 2
    })
    if (response?.data) {
      const data = response.data as any
      const content = data.content ?? data.text ?? data.message ?? JSON.stringify(data)
      onMessageReceived({
        id: data.id ?? Date.now().toString(),
        content,
        sender: 'agent',
        type: 'text',
        timestamp: new Date()
      })
    }
    setIsLoading(false)
    setIsTyping(false)
  }

  // 监听消息接收
  const onMessageReceived = (message: Message) => {
    const newMessages = [...messages, message]
    setMessages(newMessages)
    // 保存到本地存储
    saveMessagesToLocal(newMessages, agent.id)
    setIsLoading(false)
    setIsTyping(false)
  }

  // 处理键盘事件
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // 格式化时间
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn(
        "w-full max-w-lg mx-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 fixed",
        className
      )}>
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                  {agent.avatar ? (
                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    agent.name.charAt(0).toUpperCase()
                  )}
                </div>
              </div>
              <div>
                <DialogTitle className="font-semibold text-foreground">{agent.name}</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {agent.status === 'online' && '在线'}
                  {agent.status === 'busy' && '忙碌'}
                  {agent.status === 'offline' && '离线'}
                  {isTyping && '正在输入...'}
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* 清除聊天记录按钮 */}
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearChatHistory}
                  className="h-8 w-8"
                  title="清除聊天记录"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* 消息列表 */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p>开始与 {agent.name} 对话</p>
              {agent.description && (
                <p className="text-sm mt-2">{agent.description}</p>
              )}
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.sender === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3 py-2",
                    message.sender === 'user'
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {message.type === 'file' && message.metadata ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm font-medium">{message.metadata.fileName}</span>
                      </div>
                      <p className="text-xs opacity-70">
                        {formatFileSize(message.metadata.fileSize || 0)} • {message.metadata.fileType}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  <p className="text-xs opacity-70 mt-1">
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}

          {/* 加载状态 */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted text-foreground rounded-lg px-3 py-2">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 输入区域 */}
        <div className="p-4 border-t">
          <div className="flex space-x-2">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入消息..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              size="icon"
              className="shrink-0"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </Button>
          </div>

          {/* 快捷操作 */}
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>按 Enter 发送</span>
              <span>Shift + Enter 换行</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>消息数: {messages.length}</span>
            </div>
          </div>
        </div>

      </DialogContent>
    </Dialog>
  )
}
