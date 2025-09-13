"use client";

import { useEffect, useMemo, useState } from 'react';

type NamasteTerm = {
  id: number;
  term: string;
  description?: string | null;
  system: string;
};

type FhirCondition = {
  resourceType: 'Condition';
  id: string;
  code: {
    coding: Array<{ system: string; code: string; display?: string }>;
  };
  verificationStatus: string;
};

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
const API_KEY = 'dc_c7f548b2ea9a853ce5c1aa6c9def7f4eb8eb75865f2eb84d0930bb90f85fcecd';

export default function HomePage() {
  const [terms, setTerms] = useState<NamasteTerm[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FhirCondition | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${BACKEND_URL}/terms`, {
          headers: {
            'Authorization': `Bearer ${API_KEY}`
          }
        });
        const data = await res.json();
        setTerms(data);
        if (data?.length) setSelected(data[0].term);
      } catch (e) {
        setError('Failed to load terms');
      }
    }
    load();
  }, []);

  const options = useMemo(() => terms.map(t => t.term), [terms]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/map-diagnosis`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({ term: selected })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to map diagnosis');
      } else {
        setResult(data);
      }
    } catch (e) {
      setError('Failed to map diagnosis');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-64px)] flex items-start justify-center p-6">
      <div className="w-full max-w-3xl mt-10">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 text-primary-700 px-3 py-1 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-primary-600"></span>
            Live demo
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-gray-900">Bridge NAMASTE terms to ICD-11</h1>
          <p className="text-gray-600">Returns interoperable FHIR Condition resources for EHR integration.</p>
        </div>

        <form onSubmit={onSubmit} className="bg-white border rounded-lg p-6 shadow-sm transition hover:shadow-md">
          <label className="block text-sm font-medium text-gray-700 mb-2">Search NAMASTE term</label>
          <div className="flex gap-3">
            <select
              className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-600"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md disabled:opacity-50 focus:scale-[0.99] active:scale-95 transition"
              disabled={loading || !selected}
            >
              {loading ? 'Mapping...' : 'Map Diagnosis'}
            </button>
          </div>
          <div className="mt-3 text-sm text-gray-600 flex items-center gap-2">
            <span className="font-medium">Selected:</span>
            <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800">{selected || '—'}</span>
          </div>
          {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
        </form>

        {result && (
          <div className="mt-6 bg-gray-50 border rounded-lg p-4">
            <h2 className="font-medium text-gray-800 mb-2">Summary</h2>
            <div className="mb-4 text-sm text-gray-800">
              {(() => {
                const namasteCoding = result.code.coding.find(c => c.system.toUpperCase() === 'NAMASTE');
                const icdCoding = result.code.coding.find(c => c.system.toUpperCase().includes('ICD'));
                return (
                  <ul className="list-disc pl-5 space-y-1">
                    <li>
                      <span className="font-medium">NAMASTE term:</span> {namasteCoding?.code || '—'}
                    </li>
                    <li>
                      <span className="font-medium">ICD-11 code:</span> {icdCoding?.code || '—'}
                    </li>
                    <li>
                      <span className="font-medium">ICD-11 display:</span> {icdCoding?.display || '—'}
                    </li>
                    <li>
                      <span className="font-medium">Verification status:</span> {result.verificationStatus}
                    </li>
                    <li>
                      <span className="font-medium">Condition ID:</span> {result.id}
                    </li>
                  </ul>
                );
              })()}
            </div>
            <h3 className="font-medium text-gray-800 mb-2">FHIR Condition (JSON)</h3>
            <pre className="text-sm overflow-x-auto">
{JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}


