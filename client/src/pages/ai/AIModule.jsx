/**
 * CampusConnect ERP - AI Module Page
 * =====================================
 * Available to all roles (admin, faculty, student).
 * 
 * Features:
 *  1. Upload PDF → extract text
 *  2. Generate Summary
 *  3. Generate Flashcards
 *  4. Generate MCQ Quiz
 *  5. AI Chatbot Q&A
 * 
 * This page uses a tabbed layout.
 * Each tab is a separate AI feature.
 */

import { useState, useRef } from 'react'
import { aiApi } from '@/api/student'
import { PageHeader, Spinner } from '@/components/ui'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'upload',     label: '📤 Upload PDF',   desc: 'Extract text from PDF' },
  { id: 'summary',    label: '📝 Summarize',     desc: 'Get a quick summary' },
  { id: 'flashcards', label: '🃏 Flashcards',    desc: 'Generate study cards' },
  { id: 'quiz',       label: '❓ Quiz Generator', desc: 'Create MCQs' },
  { id: 'chat',       label: '💬 AI Chat',       desc: 'Ask questions' },
]

export default function AIModule() {
  const [activeTab, setActiveTab] = useState('upload')
  const [extractedText, setExtractedText] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Upload state
  const fileRef = useRef(null)
  const [uploadResult, setUploadResult] = useState(null)

  // Summary state
  const [summaryStyle, setSummaryStyle] = useState('bullet_points')
  const [summary, setSummary] = useState('')

  // Flashcards state
  const [flashcards, setFlashcards] = useState([])
  const [flashCount, setFlashCount] = useState(10)
  const [flippedCards, setFlippedCards] = useState({})

  // Quiz state
  const [mcqs, setMcqs] = useState([])
  const [quizDifficulty, setQuizDifficulty] = useState('medium')
  const [quizCount, setQuizCount] = useState(5)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  // Chat state
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')

  const run = async (fn) => {
    setIsLoading(true)
    try {
      await fn()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.response?.data?.message || 'AI service error. Check your OPENAI_API_KEY.')
    } finally {
      setIsLoading(false)
    }
  }

  // ── Upload PDF ────────────────────────────────────────────────────────────
  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await run(async () => {
      const res = await aiApi.uploadPdf(fd)
      const data = res.data.data
      setUploadResult(data)
      setExtractedText(data.full_text)
      toast.success(`Extracted ${data.word_count} words from PDF!`)
    })
  }

  // ── Generate Summary ──────────────────────────────────────────────────────
  const handleSummarize = async () => {
    if (!extractedText) { toast.error('Upload a PDF first'); return }
    await run(async () => {
      const res = await aiApi.summarize(extractedText, summaryStyle)
      setSummary(res.data.data.summary)
      toast.success('Summary generated!')
    })
  }

  // ── Generate Flashcards ───────────────────────────────────────────────────
  const handleFlashcards = async () => {
    if (!extractedText) { toast.error('Upload a PDF first'); return }
    await run(async () => {
      const res = await aiApi.generateFlashcards(extractedText, flashCount)
      setFlashcards(res.data.data.flashcards)
      setFlippedCards({})
      toast.success(`${res.data.data.count} flashcards generated!`)
    })
  }

  // ── Generate Quiz ─────────────────────────────────────────────────────────
  const handleGenerateQuiz = async () => {
    if (!extractedText) { toast.error('Upload a PDF first'); return }
    await run(async () => {
      const res = await aiApi.generateQuiz(extractedText, quizCount, quizDifficulty)
      setMcqs(res.data.data.questions)
      setSelectedAnswers({})
      setQuizSubmitted(false)
      toast.success(`${res.data.data.count} MCQs generated!`)
    })
  }

  const handleQuizSubmit = () => {
    if (Object.keys(selectedAnswers).length < mcqs.length) {
      if (!window.confirm('Some questions unanswered. Submit?')) return
    }
    setQuizSubmitted(true)
    const correct = mcqs.filter((q, i) => selectedAnswers[i] === q.correct_answer).length
    toast.success(`You scored ${correct}/${mcqs.length}!`)
  }

  // ── AI Chat ───────────────────────────────────────────────────────────────
  const handleChat = async () => {
    if (!chatInput.trim()) return
    if (!extractedText) { toast.error('Upload a PDF first'); return }
    const question = chatInput
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', text: question }])
    await run(async () => {
      const res = await aiApi.chat(question, extractedText)
      setChatMessages(prev => [...prev, { role: 'ai', text: res.data.data.answer }])
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="🤖 AI Learning Assistant"
        subtitle="Upload your study material and let AI help you learn smarter"
      />

      {/* Uploaded Context Banner */}
      {extractedText && (
        <div className="flex items-center gap-3 px-4 py-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-sm text-green-700 dark:text-green-400">
          ✅ <strong>Context loaded:</strong> {uploadResult?.filename} ({uploadResult?.word_count} words). All AI features are ready!
          <button onClick={() => { setExtractedText(''); setUploadResult(null) }} className="ml-auto text-xs text-red-500 hover:text-red-700">✕ Clear</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto no-scrollbar bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white dark:bg-gray-700 text-primary-700 dark:text-primary-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB: Upload PDF ─────────────────────────────────────────────────── */}
      {activeTab === 'upload' && (
        <div className="card">
          <h3 className="section-title mb-2">Step 1: Upload Your Study Material</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Upload a PDF and we'll extract the text so all AI features can process it.</p>

          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-10 text-center hover:border-primary-400 transition-colors cursor-pointer" onClick={() => fileRef.current?.click()}>
            <div className="text-5xl mb-3">📄</div>
            <p className="font-medium text-gray-700 dark:text-gray-300">Click to upload a PDF file</p>
            <p className="text-sm text-gray-400 mt-1">Max 50MB • Only PDF supported for AI processing</p>
          </div>
          <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleUpload} />

          {isLoading && <div className="flex justify-center mt-4"><Spinner /></div>}

          {uploadResult && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="font-medium text-blue-800 dark:text-blue-400">✓ {uploadResult.filename}</p>
              <div className="grid grid-cols-2 gap-3 mt-2 text-sm text-blue-700 dark:text-blue-300">
                <span>📊 {uploadResult.word_count} words</span>
                <span>📝 {uploadResult.text_length} characters</span>
              </div>
              <p className="text-xs text-blue-500 mt-2 italic">Preview: {uploadResult.extracted_text}</p>
            </div>
          )}
        </div>
      )}

      {/* ── TAB: Summary ─────────────────────────────────────────────────────── */}
      {activeTab === 'summary' && (
        <div className="card space-y-4">
          <h3 className="section-title">Generate Summary</h3>
          <div>
            <label className="form-label">Summary Style</label>
            <div className="flex gap-2 flex-wrap">
              {[['concise','⚡ Concise'], ['detailed','📖 Detailed'], ['bullet_points','• Bullet Points']].map(([v, l]) => (
                <button key={v} onClick={() => setSummaryStyle(v)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${summaryStyle === v ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}>{l}</button>
              ))}
            </div>
          </div>
          <button onClick={handleSummarize} disabled={isLoading || !extractedText} className="btn-primary">
            {isLoading ? 'Generating...' : '📝 Generate Summary'}
          </button>
          {!extractedText && <p className="text-xs text-orange-500">⚠ Upload a PDF first (Step 1)</p>}
          {summary && (
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Summary</p>
                <button onClick={() => { navigator.clipboard.writeText(summary); toast.success('Copied!') }} className="text-xs text-primary-600 hover:underline">📋 Copy</button>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">{summary}</p>
            </div>
          )}
        </div>
      )}

      {/* ── TAB: Flashcards ──────────────────────────────────────────────────── */}
      {activeTab === 'flashcards' && (
        <div className="card space-y-4">
          <h3 className="section-title">Flashcard Generator</h3>
          <div className="flex items-end gap-4">
            <div>
              <label className="form-label">Number of Cards</label>
              <input type="number" min={3} max={30} className="form-input w-28" value={flashCount} onChange={e => setFlashCount(parseInt(e.target.value))} />
            </div>
            <button onClick={handleFlashcards} disabled={isLoading || !extractedText} className="btn-primary h-10 px-6">
              {isLoading ? 'Generating...' : '🃏 Generate'}
            </button>
          </div>
          {!extractedText && <p className="text-xs text-orange-500">⚠ Upload a PDF first</p>}
          {flashcards.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {flashcards.map((card, i) => (
                <div key={i} className="cursor-pointer" onClick={() => setFlippedCards(p => ({ ...p, [i]: !p[i] }))}>
                  <div className={`p-5 rounded-xl border-2 min-h-28 flex flex-col justify-center transition-all ${flippedCards[i] ? 'bg-primary-600 border-primary-500 text-white' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                    <p className="text-xs font-medium uppercase tracking-wide mb-2 opacity-70">{flippedCards[i] ? 'Answer' : `Card ${i+1} — Click to reveal`}</p>
                    <p className="text-sm font-medium leading-relaxed">{flippedCards[i] ? card.answer : card.question}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: Quiz Generator ──────────────────────────────────────────────── */}
      {activeTab === 'quiz' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-end gap-4">
            <div>
              <label className="form-label">Number of Questions</label>
              <input type="number" min={3} max={20} className="form-input w-28" value={quizCount} onChange={e => setQuizCount(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="form-label">Difficulty</label>
              <select className="form-input" value={quizDifficulty} onChange={e => setQuizDifficulty(e.target.value)}>
                <option value="easy">😊 Easy</option>
                <option value="medium">🎯 Medium</option>
                <option value="hard">🔥 Hard</option>
              </select>
            </div>
            <button onClick={handleGenerateQuiz} disabled={isLoading || !extractedText} className="btn-primary h-10 px-6">
              {isLoading ? 'Generating...' : '❓ Generate Quiz'}
            </button>
          </div>
          {!extractedText && <p className="text-xs text-orange-500 px-2">⚠ Upload a PDF first</p>}

          {mcqs.length > 0 && (
            <div className="space-y-4">
              {mcqs.map((q, idx) => (
                <div key={idx} className="card">
                  <p className="font-medium text-gray-900 dark:text-white mb-3">
                    <span className="text-primary-600 font-bold mr-2">Q{idx+1}.</span>{q.question}
                  </p>
                  <div className="space-y-2">
                    {Object.entries(q.options || {}).filter(([,v]) => v).map(([key, val]) => {
                      let style = 'border-gray-200 dark:border-gray-700 hover:border-primary-300'
                      if (quizSubmitted) {
                        if (key === q.correct_answer) style = 'border-green-500 bg-green-50 dark:bg-green-900/20'
                        else if (selectedAnswers[idx] === key) style = 'border-red-400 bg-red-50 dark:bg-red-900/20'
                      } else if (selectedAnswers[idx] === key) style = 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      return (
                        <button key={key} disabled={quizSubmitted} onClick={() => setSelectedAnswers(p => ({ ...p, [idx]: key }))}
                          className={`w-full text-left p-3 rounded-xl border-2 text-sm transition-all ${style}`}>
                          <span className="font-bold mr-2">{key}.</span>{val}
                        </button>
                      )
                    })}
                  </div>
                  {quizSubmitted && q.explanation && (
                    <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 italic bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">💡 {q.explanation}</p>
                  )}
                </div>
              ))}
              {!quizSubmitted && (
                <button onClick={handleQuizSubmit} className="btn-primary w-full py-3">✓ Submit Answers</button>
              )}
              {quizSubmitted && (
                <div className="card text-center bg-green-50 dark:bg-green-900/20">
                  <p className="text-xl font-bold text-green-700 dark:text-green-400">
                    Score: {mcqs.filter((q,i) => selectedAnswers[i] === q.correct_answer).length} / {mcqs.length}
                  </p>
                  <button onClick={() => { setMcqs([]); setSelectedAnswers({}); setQuizSubmitted(false) }} className="btn-secondary mt-3">Try Again</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: AI Chat ─────────────────────────────────────────────────────── */}
      {activeTab === 'chat' && (
        <div className="card flex flex-col h-[500px]">
          <h3 className="section-title mb-4">AI Study Assistant Chat</h3>
          {!extractedText && <div className="text-sm text-orange-500 mb-3">⚠ Upload a PDF first to give the AI context about your subject.</div>}
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
            {chatMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <div className="text-5xl mb-3">💬</div>
                <p className="text-sm">Ask me anything about your study material!</p>
              </div>
            ) : chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.2}s` }} />)}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <input className="form-input flex-1" placeholder="Ask a question about the material..."
              value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !isLoading && handleChat()} />
            <button onClick={handleChat} disabled={isLoading || !chatInput.trim()} className="btn-primary px-5">Send</button>
          </div>
        </div>
      )}
    </div>
  )
}
