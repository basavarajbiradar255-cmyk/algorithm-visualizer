/**
 * ExplanationPanel.jsx
 * AI Tutor component with:
 * - "🤖 Explain this step" button → calls /api/explain with { code, language, step }
 * - Chat input: user types a question → calls /api/explain with { question }
 * - Displays AI response, loading state "Thinking…"
 */

import React, { useState, useRef, useEffect } from 'react';
import { useVisualizer, ACTION_TYPES } from '../context/VisualizerContext.jsx';
import { Sparkles, Send, Bot, User, Loader2 } from 'lucide-react';

export default function ExplanationPanel() {
  const { state, currentStep, dispatch } = useVisualizer();
  const [questionInput, setQuestionInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const chatEndRef = useRef(null);

  const activeLangKey = typeof state.language === 'object'
    ? (state.language.key || state.language.id)
    : (state.language === 'auto' ? (state.detectedLanguage || 'python') : state.language);

  // Auto-scroll on new message
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiResponse, loading, state.aiChatMessages]);

  // "🤖 Explain this step" button handler
  const handleExplainStep = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const step = currentStep || (state.snapshots && state.snapshots[0]) || {};
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(state.customGeminiKey ? { 'x-gemini-key': state.customGeminiKey } : {})
        },
        body: JSON.stringify({
          code: state.code,
          language: activeLangKey,
          step,
          currentStep: step,
          customApiKey: state.customGeminiKey
        })
      });

      const data = await response.json();
      const text = data.explanation || data.text || 'Step analyzed.';
      setAiResponse(text);

      dispatch({
        type: ACTION_TYPES.SET_AI_EXPLANATION,
        payload: { text, source: data.source || 'gemini-2.0-flash' }
      });
    } catch (err) {
      console.error('Explain step error:', err);
      setAiResponse(`Executing line ${currentStep?.line || 1}: "${currentStep?.lineContent || ''}". Variables: ${JSON.stringify(currentStep?.variables || {})}`);
    } finally {
      setLoading(false);
    }
  };

  // Chat input submit handler
  const handleSendQuestion = async (e) => {
    e?.preventDefault?.();
    const q = questionInput.trim();
    if (!q || loading) return;

    setQuestionInput('');
    setLoading(true);

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    dispatch({ type: ACTION_TYPES.ADD_CHAT_MESSAGE, payload: userMsg });

    try {
      const step = currentStep || (state.snapshots && state.snapshots[0]) || {};
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(state.customGeminiKey ? { 'x-gemini-key': state.customGeminiKey } : {})
        },
        body: JSON.stringify({
          code: state.code,
          language: activeLangKey,
          step,
          question: q,
          userQuestion: q,
          customApiKey: state.customGeminiKey
        })
      });

      const data = await response.json();
      const text = data.explanation || data.text || 'I analyzed your question regarding this execution step.';
      setAiResponse(text);

      const tutorMsg = {
        id: `t-${Date.now()}`,
        role: 'assistant',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      dispatch({ type: ACTION_TYPES.ADD_CHAT_MESSAGE, payload: tutorMsg });
    } catch (err) {
      console.error('Send question error:', err);
      const fallbackMsg = {
        id: `t-${Date.now()}`,
        role: 'assistant',
        text: `At line ${currentStep?.line || 1}, current variables are ${JSON.stringify(currentStep?.variables || {})}.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      dispatch({ type: ACTION_TYPES.ADD_CHAT_MESSAGE, payload: fallbackMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md flex flex-col min-h-[280px] transition-colors duration-200">
      {/* Header */}
      <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400 animate-pulse" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Gemini AI Tutor</span>
        </div>

        {/* Explain This Step Button (sky-500 primary) */}
        <button
          onClick={handleExplainStep}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-white text-xs font-semibold shadow-sm transition active:scale-95 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <span>🤖 Explain this step</span>}
        </button>
      </div>

      {/* Content / Chat Stream Area */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[260px]">
        {/* Latest Direct Step Explanation */}
        {(aiResponse || state.aiExplanation?.text) && (
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs text-slate-800 dark:text-slate-200 leading-relaxed shadow-sm">
            <div className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400 font-bold mb-1 text-[11px] font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step Analysis:</span>
            </div>
            <p className="whitespace-pre-wrap">{aiResponse || state.aiExplanation?.text}</p>
          </div>
        )}

        {/* Chat History */}
        {(state.aiChatMessages || []).map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-sky-500 flex items-center justify-center shrink-0 shadow-md">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div
              className={`p-2.5 rounded-xl max-w-[85%] text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-sky-500 text-white rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <div
                className={`text-[9px] mt-1 font-mono ${
                  msg.role === 'user' ? 'text-sky-100' : 'text-slate-400'
                }`}
              >
                {msg.time}
              </div>
            </div>
            {msg.role === 'user' && (
              <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-600">
                <User className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              </div>
            )}
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-2 items-center text-xs text-sky-600 dark:text-sky-400 font-mono py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Thinking…</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Chat Input Bar */}
      <form onSubmit={handleSendQuestion} className="p-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
        <input
          type="text"
          value={questionInput}
          onChange={(e) => setQuestionInput(e.target.value)}
          placeholder="Ask a question about this step or algorithm..."
          className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 font-sans"
        />
        <button
          type="submit"
          disabled={!questionInput.trim() || loading}
          className="p-2 rounded-xl bg-sky-500 hover:bg-sky-400 active:bg-sky-600 disabled:opacity-40 text-white shadow-md shadow-sky-500/20 transition active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
