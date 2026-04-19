import { useState, useEffect, useRef, useCallback } from "react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@300;400;500&family=Cinzel:wght@400;600&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --ink: #1a0a00;
    --paper: #f5efe0;
    --red: #c0392b;
    --gold: #b8860b;
    --gold-light: #d4a017;
    --gray: #8c7b6b;
    --border: rgba(139,90,43,0.25);
  }

  body { background: var(--paper); font-family: 'Noto Sans SC', sans-serif; color: var(--ink); min-height: 100vh; }

  .app {
    min-height: 100vh;
    background:
      radial-gradient(ellipse at 10% 20%, rgba(192,57,43,0.06) 0%, transparent 50%),
      radial-gradient(ellipse at 90% 80%, rgba(184,134,11,0.08) 0%, transparent 50%),
      linear-gradient(160deg, #f8f1e2 0%, #ede3cc 100%);
    position: relative; overflow: hidden;
  }

  .app::before {
    content: '道'; position: fixed; right: -40px; top: 50%;
    transform: translateY(-50%) rotate(15deg);
    font-family: 'Noto Serif SC', serif; font-size: 320px;
    color: rgba(139,90,43,0.04); pointer-events: none; user-select: none; line-height: 1;
  }

  .header { text-align: center; padding: 40px 24px 24px; }
  .header-title { font-family: 'Noto Serif SC', serif; font-size: 13px; letter-spacing: 0.3em; color: var(--gold); text-transform: uppercase; margin-bottom: 8px; }
  .header-hanzi { font-family: 'Noto Serif SC', serif; font-size: 36px; font-weight: 700; color: var(--ink); line-height: 1.2; }
  .header-sub { font-size: 12px; color: var(--gray); margin-top: 6px; letter-spacing: 0.15em; }
  .divider { width: 120px; height: 1px; background: linear-gradient(90deg, transparent, var(--gold), transparent); margin: 16px auto; }

  .main { max-width: 680px; margin: 0 auto; padding: 0 20px 60px; position: relative; z-index: 1; }

  .api-setup { background: rgba(255,255,255,0.7); border: 1px solid var(--border); border-radius: 16px; padding: 24px; margin-bottom: 24px; backdrop-filter: blur(8px); }
  .api-setup-title { font-size: 13px; font-weight: 600; color: var(--ink); margin-bottom: 6px; }
  .api-setup-sub { font-size: 12px; color: var(--gray); margin-bottom: 14px; line-height: 1.6; }
  .api-setup-sub a { color: var(--red); text-decoration: none; font-weight: 500; }
  .api-row { display: flex; gap: 8px; }
  .api-input { flex: 1; background: rgba(245,239,224,0.8); border: 1px solid var(--border); border-radius: 10px; padding: 10px 14px; font-family: 'Noto Sans SC', sans-serif; font-size: 13px; color: var(--ink); outline: none; transition: border-color 0.2s; }
  .api-input:focus { border-color: var(--gold); }
  .btn-save { background: var(--gold); color: white; border: none; border-radius: 10px; padding: 10px 18px; font-size: 13px; cursor: pointer; transition: background 0.2s; white-space: nowrap; }
  .btn-save:hover { background: var(--gold-light); }
  .api-saved { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #2e7d32; }
  .btn-clear-key { background: none; border: none; color: var(--gray); font-size: 12px; cursor: pointer; text-decoration: underline; }

  .input-area { background: rgba(255,255,255,0.6); border: 1px solid var(--border); border-radius: 16px; padding: 20px; backdrop-filter: blur(8px); box-shadow: 0 4px 24px rgba(26,10,0,0.08); margin-bottom: 28px; }
  .input-label { font-size: 11px; letter-spacing: 0.2em; color: var(--gray); text-transform: uppercase; margin-bottom: 12px; }
  .input-row { display: flex; gap: 10px; align-items: center; }
  .text-input { flex: 1; background: rgba(245,239,224,0.8); border: 1px solid var(--border); border-radius: 10px; padding: 12px 16px; font-family: 'Noto Sans SC', sans-serif; font-size: 18px; color: var(--ink); outline: none; transition: border-color 0.2s, box-shadow 0.2s; }
  .text-input:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(184,134,11,0.12); }
  .text-input::placeholder { color: var(--gray); font-size: 14px; }
  .btn-analyze { background: var(--ink); color: var(--paper); border: none; border-radius: 10px; padding: 12px 20px; font-family: 'Noto Sans SC', sans-serif; font-size: 13px; cursor: pointer; transition: background 0.2s, transform 0.1s; white-space: nowrap; }
  .btn-analyze:hover { background: #2d1800; }
  .btn-analyze:active { transform: scale(0.97); }
  .btn-analyze:disabled { opacity: 0.5; cursor: not-allowed; }

  .mic-section { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 8px 0 4px; }
  .mic-btn { width: 72px; height: 72px; border-radius: 50%; border: 2px solid var(--red); background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.25s; }
  .mic-btn:hover { background: rgba(192,57,43,0.06); box-shadow: 0 0 20px rgba(192,57,43,0.2); }
  .mic-btn.listening { background: var(--red); animation: pulse-ring 1.5s ease-out infinite; border-color: var(--red); }
  @keyframes pulse-ring {
    0% { box-shadow: 0 0 0 0 rgba(192,57,43,0.4); }
    70% { box-shadow: 0 0 0 18px rgba(192,57,43,0); }
    100% { box-shadow: 0 0 0 0 rgba(192,57,43,0); }
  }
  .mic-icon { font-size: 26px; color: var(--red); transition: color 0.2s; }
  .mic-btn.listening .mic-icon { color: white; }
  .mic-status { font-size: 12px; letter-spacing: 0.1em; color: var(--gray); text-align: center; }
  .mic-status.active { color: var(--red); font-weight: 500; }
  .transcript-preview { background: rgba(192,57,43,0.05); border: 1px solid rgba(192,57,43,0.2); border-radius: 8px; padding: 8px 14px; font-size: 15px; font-family: 'Noto Serif SC', serif; color: var(--red); text-align: center; min-width: 120px; min-height: 34px; }
  .or-divider { display: flex; align-items: center; gap: 12px; margin: 16px 0 8px; }
  .or-divider::before, .or-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .or-text { font-size: 11px; color: var(--gray); letter-spacing: 0.15em; }

  .word-card { background: rgba(255,255,255,0.7); border: 1px solid var(--border); border-radius: 20px; padding: 32px 28px; backdrop-filter: blur(8px); box-shadow: 0 8px 40px rgba(26,10,0,0.1); animation: fadeUp 0.4s ease; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  .word-hero { display: flex; flex-direction: column; align-items: flex-start; gap: 0px; margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid var(--border); }
  .hanzi-display { font-family: 'Noto Serif SC', serif; font-size: 40px; font-weight: 700; line-height: 1; color: var(--ink); flex-shrink: 0; letter-spacing: 0px; }
  .word-meta { flex: 1; padding-top: 50px; }
  .pinyin { font-family: 'Cinzel', serif; font-size: 20px; color: var(--red); margin-bottom: 8px; letter-spacing: 0.08em; }
  .pos-tag { display: inline-block; background: rgba(184,134,11,0.12); color: var(--gold); border: 1px solid rgba(184,134,11,0.3); border-radius: 20px; padding: 2px 10px; font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 10px; }
  .definition { font-size: 16px; color: var(--ink); line-height: 1.5; }
  .section-title { font-size: 10px; letter-spacing: 0.25em; color: var(--gold); text-transform: uppercase; margin-bottom: 14px; display: flex; align-items: center; gap: 10px; }
  .section-title::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(184,134,11,0.3), transparent); }
  .examples-list { display: flex; flex-direction: column; gap: 16px; }
  .example-item { padding: 14px 16px; background: rgba(245,239,224,0.6); border-left: 3px solid var(--red); border-radius: 0 10px 10px 0; }
  .example-zh { font-family: 'Noto Serif SC', serif; font-size: 17px; color: var(--ink); line-height: 1.6; margin-bottom: 4px; }
  .example-pinyin { font-size: 13px; color: var(--red); margin-bottom: 4px; font-style: italic; }
  .example-en { font-size: 13px; color: var(--gray); line-height: 1.4; }
  .highlight-word { color: var(--red); font-weight: 700; }
  .notes-section { margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border); }
  .notes-content { font-size: 14px; color: var(--gray); line-height: 1.7; background: rgba(184,134,11,0.05); border-radius: 10px; padding: 12px 14px; border: 1px solid rgba(184,134,11,0.15); }

  .loading-card { background: rgba(255,255,255,0.7); border: 1px solid var(--border); border-radius: 20px; padding: 48px 28px; text-align: center; backdrop-filter: blur(8px); }
  .loading-hanzi { font-family: 'Noto Serif SC', serif; font-size: 52px; color: var(--ink); animation: breathe 1.6s ease-in-out infinite; margin-bottom: 16px; }
  @keyframes breathe { 0%, 100% { opacity: 0.2; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } }
  .loading-text { font-size: 13px; color: var(--gray); letter-spacing: 0.2em; }

  .empty-state { text-align: center; padding: 40px 20px; color: var(--gray); }
  .empty-glyph { font-family: 'Noto Serif SC', serif; font-size: 64px; color: rgba(139,90,43,0.15); display: block; margin-bottom: 16px; }
  .empty-text { font-size: 14px; line-height: 1.7; max-width: 280px; margin: 0 auto; }

  .error-msg { background: rgba(192,57,43,0.06); border: 1px solid rgba(192,57,43,0.25); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: var(--red); margin-bottom: 16px; text-align: center; }

  .history-section { margin-bottom: 20px; }
  .history-label { font-size: 10px; letter-spacing: 0.2em; color: var(--gray); text-transform: uppercase; margin-bottom: 8px; }
  .history-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .history-chip { background: rgba(255,255,255,0.6); border: 1px solid var(--border); border-radius: 20px; padding: 4px 14px; font-family: 'Noto Serif SC', serif; font-size: 16px; cursor: pointer; transition: all 0.2s; color: var(--ink); }
  .history-chip:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
`;

const styleEl = document.createElement("style");
styleEl.textContent = STYLES;
document.head.appendChild(styleEl);

// ── Groq API ──────────────────────────────────────────────────────────────────
async function analyzeWord(word, apiKey) {
  const prompt = `You are a Mandarin Chinese linguistics expert. Analyze the following Chinese word or phrase and return ONLY a JSON object (no markdown, no backticks, no preamble).

Word/Phrase: ${word}

Return this exact JSON structure:
{
  "hanzi": "the word in Chinese characters",
  "pinyin": "full pinyin with tone diacritic marks (e.g. nǐ hǎo)",
  "part_of_speech": "noun/verb/adjective/adverb/measure word/etc",
  "definition": "clear English definition listing all major meanings",
  "examples": [
    { "zh": "natural Mandarin sentence", "pinyin": "full pinyin with tone marks", "en": "English translation" },
    { "zh": "different context sentence", "pinyin": "full pinyin with tone marks", "en": "English translation" },
    { "zh": "another usage", "pinyin": "full pinyin with tone marks", "en": "English translation" },
    { "zh": "colloquial or complex usage", "pinyin": "full pinyin with tone marks", "en": "English translation" }
  ],
  "notes": "cultural context, common mistakes, related words, usage tips"
}
Use proper tone diacritics: ā á ǎ à / ē é ě è / ī í ǐ ì / ō ó ǒ ò / ū ú ǔ ù. Return only raw JSON.`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    }),
  });

  if (res.status === 401)
    throw new Error("Invalid API key — please check and re-enter.");
  if (res.status === 429)
    throw new Error("Rate limit hit. Wait a moment and try again.");
  if (!res.ok) throw new Error(`API error ${res.status}`);

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "";
  const clean = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    throw new Error("Could not parse response. Try again.");
  }
}

function highlightWord(sentence, word) {
  if (!word || !sentence.includes(word)) return sentence;
  const parts = sentence.split(word);
  return parts.map((part, i) =>
    i < parts.length - 1 ? (
      <span key={i}>
        {part}
        <span className="highlight-word">{word}</span>
      </span>
    ) : (
      part
    ),
  );
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ChineseCompanion() {
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem("groq_key") || "",
  );
  const [keyInput, setKeyInput] = useState("");
  const [keySaved, setKeySaved] = useState(
    () => !!localStorage.getItem("groq_key"),
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [wordData, setWordData] = useState(null);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [history, setHistory] = useState([]);
  const [micSupported, setMicSupported] = useState(true);
  const recognitionRef = useRef(null);

  const saveKey = () => {
    const k = keyInput.trim();
    if (!k) return;
    localStorage.setItem("groq_key", k);
    setApiKey(k);
    setKeySaved(true);
    setKeyInput("");
  };

  const clearKey = () => {
    localStorage.removeItem("groq_key");
    setApiKey("");
    setKeySaved(false);
    setWordData(null);
  };

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMicSupported(false);
      return;
    }
    const rec = new SR();
    rec.lang = "zh-CN";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      let interim = "",
        final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(final || interim);
      if (final) {
        const w = final.trim();
        setInput(w);
        setListening(false);
        doAnalyze(w);
      }
    };
    rec.onerror = (e) => {
      if (e.error !== "no-speech") setError(`Mic error: ${e.error}`);
      setListening(false);
      setTranscript("");
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
  }, []);

  const doAnalyze = useCallback(
    async (word) => {
      const w = (word || input).trim();
      if (!w || !apiKey) return;
      setLoading(true);
      setError("");
      setWordData(null);
      try {
        const data = await analyzeWord(w, apiKey);
        setWordData(data);
        setHistory((h) =>
          [data.hanzi || w, ...h.filter((x) => x !== (data.hanzi || w))].slice(
            0,
            8,
          ),
        );
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [input, apiKey],
  );

  const toggleMic = useCallback(() => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      setTranscript("");
    } else {
      setError("");
      setTranscript("");
      try {
        recognitionRef.current.start();
        setListening(true);
      } catch {
        setError("Could not start mic. Allow microphone access in Chrome.");
      }
    }
  }, [listening]);

  return (
    <div className="app">
      <div className="header">
        <div className="header-title">Chinese Learning Companion</div>
        <div className="header-hanzi">汉语学习助手</div>
        <div className="header-sub">Speak or type any word · Hear · Learn</div>
        <div className="divider" />
      </div>

      <div className="main">
        <div className="api-setup">
          {keySaved ? (
            <div className="api-saved">
              <span>✅ Groq API key saved</span>
              <button className="btn-clear-key" onClick={clearKey}>
                Change key
              </button>
            </div>
          ) : (
            <>
              <div className="api-setup-title">
                🔑 Enter your free Groq API key
              </div>
              <div className="api-setup-sub">
                Get one free (no credit card) at{" "}
                <a
                  href="https://console.groq.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  console.groq.com
                </a>{" "}
                → API Keys → Create API Key.
              </div>
              <div className="api-row">
                <input
                  className="api-input"
                  type="password"
                  placeholder=""
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveKey()}
                />
                <button className="btn-save" onClick={saveKey}>
                  Save
                </button>
              </div>
            </>
          )}
        </div>

        {keySaved && (
          <div className="input-area">
            {micSupported && (
              <>
                <div className="mic-section">
                  <button
                    className={`mic-btn${listening ? " listening" : ""}`}
                    onClick={toggleMic}
                  >
                    <span className="mic-icon">{listening ? "⏹" : "🎙"}</span>
                  </button>
                  <div className={`mic-status${listening ? " active" : ""}`}>
                    {listening
                      ? "Listening… speak in Mandarin"
                      : "Tap to speak"}
                  </div>
                  {(listening || transcript) && (
                    <div className="transcript-preview">
                      {transcript || "…"}
                    </div>
                  )}
                </div>
                <div className="or-divider">
                  <span className="or-text">OR TYPE BELOW</span>
                </div>
              </>
            )}
            <div className="input-label">Enter Hanzi, Pinyin, or English</div>
            <div className="input-row">
              <input
                className="text-input"
                placeholder='e.g. 喜欢 or xǐhuān or "to like"'
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && doAnalyze()}
              />
              <button
                className="btn-analyze"
                onClick={() => doAnalyze()}
                disabled={loading || !input.trim()}
              >
                {loading ? "…" : "分析"}
              </button>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history-section">
            <div className="history-label">Recent words</div>
            <div className="history-chips">
              {history.map((w) => (
                <button
                  key={w}
                  className="history-chip"
                  onClick={() => {
                    setInput(w);
                    doAnalyze(w);
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <div className="error-msg">⚠ {error}</div>}

        {loading && (
          <div className="loading-card">
            <div className="loading-hanzi">字</div>
            <div className="loading-text">Analyzing · 分析中…</div>
          </div>
        )}

        {!loading && wordData && (
          <div className="word-card">
            <div className="word-hero">
              <div className="hanzi-display">{wordData.hanzi}</div>
              <div className="word-meta">
                <div className="pinyin">{wordData.pinyin}</div>
                {wordData.part_of_speech && (
                  <span className="pos-tag">{wordData.part_of_speech}</span>
                )}
                <div className="definition">{wordData.definition}</div>
              </div>
            </div>
            {wordData.examples?.length > 0 && (
              <div>
                <div className="section-title">Example Sentences 例句</div>
                <div className="examples-list">
                  {wordData.examples.map((ex, i) => (
                    <div key={i} className="example-item">
                      <div className="example-zh">
                        {highlightWord(ex.zh, wordData.hanzi)}
                      </div>
                      {ex.pinyin && (
                        <div className="example-pinyin">{ex.pinyin}</div>
                      )}
                      <div className="example-en">{ex.en}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {wordData.notes && (
              <div className="notes-section">
                <div className="section-title">Notes 备注</div>
                <div className="notes-content">{wordData.notes}</div>
              </div>
            )}
          </div>
        )}

        {!loading && !wordData && !error && keySaved && (
          <div className="empty-state">
            <span className="empty-glyph">学</span>
            <div className="empty-text">
              Speak a Mandarin word or type any Chinese character, pinyin, or
              English word above to begin.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
