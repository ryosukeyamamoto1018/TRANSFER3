"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mic, MicOff, Save, AlertCircle, Check } from "lucide-react"
import type { SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from "web-speech-api-types"

interface VoiceInputProps {
  projectId: string
  mode: "presentation" | "feedback"
  projectTitle: string
  onFeedbackSaved?: (feedbackContent: string) => void // Added callback for when feedback is saved
}

export function VoiceInput({ projectId, mode, projectTitle, onFeedbackSaved }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [transcripts, setTranscripts] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const transcript = transcripts[projectId] || ""

  const setTranscript = (value: string | ((prev: string) => string)) => {
    setTranscripts((prev) => {
      const currentTranscript = prev[projectId] || ""
      const newValue = typeof value === "function" ? value(currentTranscript) : value
      return {
        ...prev,
        [projectId]: newValue,
      }
    })
  }

  useEffect(() => {
    // Check if Web Speech API is supported
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SpeechRecognitionAPI =
        (window as typeof window & { SpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition ||
        (window as typeof window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition

      if (SpeechRecognitionAPI) {
        recognitionRef.current = new SpeechRecognitionAPI()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "ja-JP"

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let interimTranscript = ""
          let finalTranscript = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcriptPiece = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcriptPiece + " "
            } else {
              interimTranscript += transcriptPiece
            }
          }

          setTranscript((prev) => prev + finalTranscript)
        }

        recognitionRef.current.onerror = (event: Event) => {
          const speechEvent = event as SpeechRecognitionErrorEvent
          console.error("Speech recognition error:", speechEvent.error)
          setError(`音声認識エラー: ${speechEvent.error}`)
          setIsRecording(false)
        }

        recognitionRef.current.onend = () => {
          setIsRecording(false)
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  const startRecording = () => {
    if (recognitionRef.current) {
      setError(null)
      setIsSaved(false)
      try {
        recognitionRef.current.start()
        setIsRecording(true)
      } catch (err) {
        console.error("Failed to start recording:", err)
        setError("音声認識の開始に失敗しました")
      }
    } else {
      setError("このブラウザでは音声認識がサポートされていません")
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsRecording(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)

    // Mock save - in real app, call API
    setTimeout(() => {
      setIsSaving(false)
      setIsSaved(true)

      if (mode === "feedback" && onFeedbackSaved && transcript.trim()) {
        onFeedbackSaved(transcript)
      }

      // Reset after 3 seconds
      setTimeout(() => {
        setIsSaved(false)
      }, 3000)
    }, 1000)
  }

  const handleClear = () => {
    setTranscript("")
    setIsSaved(false)
    setError(null)
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isSaved && (
        <Alert className="border-green-500 bg-green-50 text-green-900">
          <Check className="h-4 w-4 text-green-600" />
          <AlertDescription>保存しました</AlertDescription>
        </Alert>
      )}

      {/* Voice Control */}
      <div className="flex gap-2">
        {!isRecording ? (
          <Button onClick={startRecording} variant="default">
            <Mic className="h-4 w-4 mr-2" />
            音声入力を開始
          </Button>
        ) : (
          <Button onClick={stopRecording} variant="destructive">
            <MicOff className="h-4 w-4 mr-2" />
            録音を停止
          </Button>
        )}
      </div>

      {isRecording && (
        <Alert>
          <Mic className="h-4 w-4 animate-pulse" />
          <AlertDescription>録音中... 話した内容がテキストに変換されます</AlertDescription>
        </Alert>
      )}

      {/* Transcript Editor */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">{mode === "presentation" ? "発表内容" : "フィードバック内容"}</label>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            クリア
          </Button>
        </div>
        <Textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={
            mode === "presentation"
              ? "音声入力で自動的に入力されます。手動での編集も可能です。"
              : "フィードバック内容が音声入力で自動的に入力されます。手動での編集も可能です。"
          }
          rows={12}
        />
        <p className="text-xs text-muted-foreground">
          音声入力後、手動でテキストを編集できます。フィラー語（えーっと、あのー等）も残すことができます。
        </p>
      </div>

      {/* Save Button */}
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={isSaving || !transcript.trim()} className="flex-1">
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? "保存中..." : "保存する"}
        </Button>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-xs">
          注意:
          Zoomのマイクと同時使用すると音声入力が不安定になる場合があります。その場合は、録音停止後に手動で入力してください。
        </AlertDescription>
      </Alert>
    </div>
  )
}
