import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addTransaction, load, removeTransaction, setFilter } from './store';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Expenses' },
  { value: 'income', label: 'Income' }
];

export default function App() {
  const transactions = useSelector(state => state.transactions);
  const filter = useSelector(state => state.filter);
  const dispatch = useDispatch();
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [kind, setKind] = useState('expense');

  useEffect(() => {
    dispatch(load());
  }, [dispatch]);

  const balance = transactions.reduce(
    (sum, t) => sum + (t.kind === 'income' ? t.amount : -t.amount),
    0
  );
  const shown = transactions.filter(t => filter === 'all' || t.kind === filter);

  function submit(e) {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!desc.trim() || !(value > 0)) return;
    dispatch(addTransaction({ desc: desc.trim(), amount: value, kind }));
    setDesc('');
    setAmount('');
  }

  return (
    <div className="ledger">
      <h1>Expense Ledger</h1>
      <div className="balance">
        Balance: {balance < 0 ? '-' : ''}$<span id="balance">{Math.abs(balance).toFixed(2)}</span>
      </div>
      <form id="form" onSubmit={submit}>
        <input
          id="desc"
          placeholder="Description"
          value={desc}
          onChange={e => setDesc(e.target.value)}
        />
        <input
          id="amount"
          type="number"
          min="0"
          step="0.01"
          placeholder="Amount"
          value={amount}
          onChange={e => setAmount(e.target.value)}
        />
        <select id="kind" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <button>Add</button>
      </form>
      <div className="filters">
        {FILTERS.map(f => (
          <button
            key={f.value}
            className={f.value === filter ? 'on' : ''}
            onClick={() => dispatch(setFilter(f.value))}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul id="list">
        {shown.map(t => (
          <li key={t.id} className={t.kind}>
            {t.desc}
            <span>
              {t.kind === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
              <button
                className="del"
                aria-label={'Delete ' + t.desc}
                onClick={() => dispatch(removeTransaction(t.id))}
              >
                ×
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
