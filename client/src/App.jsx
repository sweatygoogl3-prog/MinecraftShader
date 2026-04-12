import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import jackpotImage from './assets/trading-pack.svg';

const numberList = Array.from({ length: 20 }, (_, i) => i + 1);

export default function App() {
  const [mode, setMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [user, setUser] = useState(null);
  const [openRound, setOpenRound] = useState(null);
  const [pick, setPick] = useState([1, 1]);
  const [latestResult, setLatestResult] = useState(null);
  const [message, setMessage] = useState('');
  const [reveal, setReveal] = useState(false);

  const isAuthed = useMemo(() => Boolean(localStorage.getItem('token')), []);

  const loadSession = async () => {
    try {
      const me = await api('/auth/me');
      setUser(me.user);
      const round = await api('/rounds/open');
      setOpenRound(round);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  useEffect(() => {
    if (isAuthed) {
      loadSession();
    }
  }, [isAuthed]);

  const doAuth = async (path) => {
    try {
      const data = await api(path, { method: 'POST', body: JSON.stringify(authForm) });
      localStorage.setItem('token', data.token);
      setAuthForm({ username: '', password: '' });
      setMessage(`Welcome, ${data.user.username}!`);
      await loadSession();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setLatestResult(null);
    setMessage('Logged out.');
  };

  const buyCoins = async () => {
    try {
      const data = await api('/store/buy', { method: 'POST' });
      setUser(data.user);
      setMessage('Purchased 1000 demo coins!');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const submitEntry = async () => {
    try {
      const data = await api('/entries', {
        method: 'POST',
        body: JSON.stringify({ firstNumber: pick[0], secondNumber: pick[1] })
      });
      setUser(data.user);
      const round = await api('/rounds/open');
      setOpenRound(round);
      setMessage('Entry submitted. Waiting for draw.');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const runRoundNow = async () => {
    try {
      const done = await api('/rounds/run', { method: 'POST' });
      const results = await api(`/rounds/${done.roundId}/results`);
      setLatestResult(results);
      setReveal(false);
      setTimeout(() => setReveal(true), 350);
      setUser(results.user);
      const round = await api('/rounds/open');
      setOpenRound(round);
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-3xl font-bold mb-2 text-emerald-400">Virtual Crypto Casino</h1>
          <p className="text-slate-300 mb-6">Lottery Pair Edition (No real money)</p>

          <input
            className="w-full mb-3 rounded-lg bg-slate-800 border-slate-700"
            placeholder="Username"
            value={authForm.username}
            onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
          />
          <input
            type="password"
            className="w-full mb-4 rounded-lg bg-slate-800 border-slate-700"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => doAuth('/auth/login')} className="rounded-lg bg-emerald-500 py-2 font-semibold hover:bg-emerald-400">Login</button>
            <button onClick={() => doAuth('/auth/register')} className="rounded-lg bg-indigo-500 py-2 font-semibold hover:bg-indigo-400">Register</button>
          </div>

          {message && <p className="mt-4 text-amber-300">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Casino Lobby</h2>
            <p className="text-slate-300">Welcome {user.username}</p>
          </div>
          <button onClick={logout} className="rounded-lg border border-slate-600 px-4 py-2 hover:bg-slate-800">Logout</button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <p className="text-sm text-slate-400">Balance</p>
            <p className="text-3xl font-bold text-emerald-400">{Number(user.balance).toFixed(2)} 🪙</p>
            <button onClick={buyCoins} className="mt-4 w-full rounded-lg bg-fuchsia-600 py-2 font-semibold hover:bg-fuchsia-500">Buy 1000 Coins</button>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 md:col-span-2">
            <p className="text-sm text-slate-400 mb-2">Current Round #{openRound?.roundId}</p>
            <p className="text-slate-300 mb-3">Pick two numbers from 1–20 (cost: 1.10 coins).</p>

            <div className="grid sm:grid-cols-2 gap-4">
              {[0, 1].map((idx) => (
                <div key={idx}>
                  <p className="text-xs text-slate-400 mb-2">Number {idx + 1}</p>
                  <div className="grid grid-cols-5 gap-2">
                    {numberList.map((n) => (
                      <button
                        key={`${idx}-${n}`}
                        onClick={() => {
                          const next = [...pick];
                          next[idx] = n;
                          setPick(next);
                        }}
                        className={`py-1 rounded ${pick[idx] === n ? 'bg-emerald-500 text-black font-bold' : 'bg-slate-800 hover:bg-slate-700'}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-3">
              <button onClick={submitEntry} className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold hover:bg-emerald-400">Enter Lottery</button>
              <button onClick={runRoundNow} className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-black hover:bg-amber-400">Run Round (Test)</button>
            </div>
            {openRound?.existingEntry && (
              <p className="mt-3 text-amber-300">You already entered this round with ({openRound.existingEntry.first_number}, {openRound.existingEntry.second_number}).</p>
            )}
          </div>
        </div>

        {latestResult && (
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 overflow-hidden relative">
            <div className="absolute inset-0 opacity-20 bg-cover bg-center" style={{ backgroundImage: `url(${jackpotImage})` }} />
            <div className="relative">
              <h3 className="text-xl font-bold mb-2">Round #{latestResult.roundId} Results</h3>
              <p className="text-slate-300 mb-2">Winning pair:</p>
              <div className={`text-5xl font-black mb-4 transition-all duration-700 ${reveal ? 'opacity-100 scale-100 text-emerald-300' : 'opacity-0 scale-75'}`}>
                ({latestResult.winningPair[0]}, {latestResult.winningPair[1]})
              </div>

              <p className="mb-2">Winners ({latestResult.winnerCount}):</p>
              <ul className="mb-4 text-slate-200 list-disc list-inside">
                {latestResult.winners.length === 0 ? <li>No winners this round.</li> : latestResult.winners.map((w, i) => <li key={i}>{w.username} +{Number(w.payout).toFixed(2)} coins</li>)}
              </ul>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-slate-800 rounded-lg p-4">
                  <p className="text-slate-400 text-sm">Your Pick</p>
                  <p className="text-2xl font-bold">
                    {latestResult.userEntry ? `(${latestResult.userEntry.first_number}, ${latestResult.userEntry.second_number})` : 'Did not enter'}
                  </p>
                  <p className="text-slate-300 mt-1">Payout: {latestResult.userEntry ? Number(latestResult.userEntry.payout).toFixed(2) : '0.00'} coins</p>
                </div>
                <div className="bg-amber-200 text-black rounded-lg p-4 flex items-center gap-4">
                  <img src={jackpotImage} alt="Trading card booster pack jackpot" className="h-20 object-contain" />
                  <div>
                    <p className="font-black">JACKPOT VISUAL PRIZE</p>
                    <p className="text-sm">If exactly one winner hits the pair, they get the grand prize showcase + 1000 coins.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {message && <p className="mt-5 text-amber-300">{message}</p>}
      </div>
    </div>
  );
}
