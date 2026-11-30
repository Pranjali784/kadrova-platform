import { useState } from 'react';
import { Send, PlusCircle, FileText, MapPin } from 'lucide-react';
import api from '../api/client';

export default function PolicyAssistantPage({ isHr }) {
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [asking, setAsking] = useState(false);

  const [policyForm, setPolicyForm] = useState({
    title: '',
    category: 'Leave',
    location: 'Bengaluru',
    content: '',
  });
  const [ingesting, setIngesting] = useState(false);
  const [ingestBanner, setIngestBanner] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const currentQ = question;
    setQuestion('');
    setAsking(true);
    try {
      const { data } = await api.post('/policies/ask', { question: currentQ });
      setChatHistory((prev) => [...prev, { q: currentQ, res: data }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { q: currentQ, res: { answer: 'Error querying policy knowledge base.', sources: [] } },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const handleIngest = async (e) => {
    e.preventDefault();
    setIngesting(true);
    setIngestBanner('');
    try {
      const { data } = await api.post('/policies/ingest-text', policyForm);
      setIngestBanner(`Indexed "${data.title}" (${data.location}) · ${data.chunksIndexed} chunk(s)`);
      setPolicyForm({ title: '', category: 'Leave', location: 'Bengaluru', content: '' });
    } catch (err) {
      setIngestBanner('Failed to ingest policy. Verify HR Manager permissions.');
    } finally {
      setIngesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">HR Policy Assistant</h2>
        <p className="text-sm text-slate-500">
          Location-isolated Retrieval-Augmented Generation (RAG) powered by Pgvector & Gemini.
        </p>
      </div>

      <div className={`grid grid-cols-1 ${isHr ? 'lg:grid-cols-3' : ''} gap-6`}>
        <div className={`${isHr ? 'lg:col-span-2' : ''} bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[560px]`}>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Policy Q&A Console</span>
            <span className="text-xs text-slate-400">Anti-hallucination guardrail active</span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-16 text-slate-400 text-sm">
                Ask any question about company leave, hybrid schedule, reimbursements, or compliance policies.
              </div>
            )}
            {chatHistory.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-end">
                  <div className="bg-indigo-950 text-white text-sm px-4 py-2.5 rounded-xl max-w-lg">
                    {item.q}
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-2xl space-y-2">
                  <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">{item.res.answer}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                    {item.res.appliedLocationFilter && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 font-medium">
                        <MapPin className="w-3 h-3" /> {item.res.appliedLocationFilter}
                      </span>
                    )}
                    {item.res.sources?.map((src, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-medium">
                        <FileText className="w-3 h-3" /> {src}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAsk} className="p-4 border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="e.g., How many casual leaves do I get and what are my WFO days?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-900"
            />
            <button
              type="submit"
              disabled={asking}
              className="px-4 py-2 bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium rounded-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {asking ? 'Searching...' : 'Ask'}
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {isHr && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 h-fit">
            <div className="flex items-center gap-2 mb-4">
              <PlusCircle className="w-4 h-4 text-indigo-800" />
              <h3 className="text-sm font-bold text-slate-900">Ingest Policy Document</h3>
            </div>
            <form onSubmit={handleIngest} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Policy Title</label>
                <input
                  type="text"
                  required
                  placeholder="India Leave & Hybrid Work Policy 2026"
                  value={policyForm.title}
                  onChange={(e) => setPolicyForm({ ...policyForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={policyForm.category}
                    onChange={(e) => setPolicyForm({ ...policyForm, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location Scope</label>
                  <select
                    value={policyForm.location}
                    onChange={(e) => setPolicyForm({ ...policyForm, location: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="GLOBAL">GLOBAL</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Hyderabad">Hyderabad</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Policy Content</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Enter full policy text to embed into Pgvector..."
                  value={policyForm.content}
                  onChange={(e) => setPolicyForm({ ...policyForm, content: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              {ingestBanner && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {ingestBanner}
                </div>
              )}
              <button
                type="submit"
                disabled={ingesting}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
              >
                {ingesting ? 'Embedding into Pgvector...' : 'Embed & Publish Policy'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}