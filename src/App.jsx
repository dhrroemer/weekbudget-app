import { useEffect, useMemo, useState } from 'react';

const storageKey = 'weekbudget-app-data';

const initialData = {
  budget: 100,
  expenses: [],
};

function formatEuro(amount) {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [data, setData] = useState(() => {
    const savedData = localStorage.getItem(storageKey);

    if (!savedData) {
      return initialData;
    }

    try {
      return JSON.parse(savedData);
    } catch {
      return initialData;
    }
  });

  const [budgetInput, setBudgetInput] = useState(String(data.budget));
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Boodschappen');
  const [date, setDate] = useState(getToday());

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data]);

  const totalSpent = useMemo(() => {
    return data.expenses.reduce((total, expense) => total + expense.amount, 0);
  }, [data.expenses]);

  const remaining = data.budget - totalSpent;
  const percentageUsed =
    data.budget > 0 ? Math.min((totalSpent / data.budget) * 100, 100) : 0;

  function saveBudget(event) {
    event.preventDefault();

    const newBudget = Number(budgetInput.replace(',', '.'));

    if (!Number.isFinite(newBudget) || newBudget < 0) {
      return;
    }

    setData((currentData) => ({
      ...currentData,
      budget: newBudget,
    }));
  }

  function addExpense(event) {
    event.preventDefault();

    const expenseAmount = Number(amount.replace(',', '.'));

    if (
      !description.trim() ||
      !Number.isFinite(expenseAmount) ||
      expenseAmount <= 0
    ) {
      return;
    }

    const newExpense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: expenseAmount,
      category,
      date,
    };

    setData((currentData) => ({
      ...currentData,
      expenses: [newExpense, ...currentData.expenses],
    }));

    setDescription('');
    setAmount('');
  }

  function deleteExpense(id) {
    setData((currentData) => ({
      ...currentData,
      expenses: currentData.expenses.filter((expense) => expense.id !== id),
    }));
  }

  return (
    <main
      style={{
        maxWidth: '680px',
        margin: '0 auto',
        padding: '24px 16px 48px',
        fontFamily: 'Arial, sans-serif',
        color: '#172033',
      }}
    >
      <header style={{ marginBottom: '24px' }}>
        <p style={{ color: '#64748b', marginBottom: '8px' }}>Weekbudget</p>
        <h1 style={{ margin: 0, fontSize: '32px' }}>Mijn geld deze week</h1>
      </header>

      <section
        style={{
          background: '#1d4ed8',
          borderRadius: '20px',
          color: '#ffffff',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <p style={{ margin: 0, opacity: 0.8 }}>Nog beschikbaar</p>
        <p
          style={{ fontSize: '40px', fontWeight: 'bold', margin: '8px 0 16px' }}
        >
          {formatEuro(remaining)}
        </p>

        <div
          style={{
            height: '12px',
            background: 'rgba(255, 255, 255, 0.25)',
            borderRadius: '999px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${percentageUsed}%`,
              height: '100%',
              background: remaining < 0 ? '#fca5a5' : '#86efac',
              borderRadius: '999px',
            }}
          />
        </div>

        <p style={{ margin: '12px 0 0', opacity: 0.9 }}>
          Uitgegeven: {formatEuro(totalSpent)} van {formatEuro(data.budget)}
        </p>
      </section>

      <section style={{ marginBottom: '24px' }}>
        <h2>Weekbudget instellen</h2>

        <form onSubmit={saveBudget} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="number"
            min="0"
            step="0.01"
            value={budgetInput}
            onChange={(event) => setBudgetInput(event.target.value)}
            aria-label="Weekbudget in euro"
            style={{ flex: 1, padding: '12px', fontSize: '16px' }}
          />
          <button
            type="submit"
            style={{ padding: '12px 16px', fontSize: '16px' }}
          >
            Opslaan
          </button>
        </form>
      </section>

      <section style={{ marginBottom: '24px' }}>
        <h2>Uitgave toevoegen</h2>

        <form
          onSubmit={addExpense}
          style={{
            display: 'grid',
            gap: '12px',
            gridTemplateColumns: '1fr 1fr',
          }}
        >
          <input
            type="text"
            placeholder="Bijvoorbeeld: Supermarkt"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength="80"
            required
            style={{ gridColumn: '1 / -1', padding: '12px', fontSize: '16px' }}
          />

          <input
            type="number"
            placeholder="Bedrag"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            style={{ padding: '12px', fontSize: '16px' }}
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            style={{ padding: '12px', fontSize: '16px' }}
          >
            <option>Boodschappen</option>
            <option>Vervoer</option>
            <option>Horeca</option>
            <option>Wonen</option>
            <option>Vrije tijd</option>
            <option>Anders</option>
          </select>

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            style={{ padding: '12px', fontSize: '16px' }}
          />

          <button
            type="submit"
            style={{
              padding: '12px 16px',
              fontSize: '16px',
              background: '#1d4ed8',
              color: '#ffffff',
              border: '0',
              borderRadius: '8px',
            }}
          >
            Uitgave toevoegen
          </button>
        </form>
      </section>

      <section>
        <h2>Uitgaven</h2>

        {data.expenses.length === 0 ? (
          <p>Nog geen uitgaven toegevoegd.</p>
        ) : (
          <ul
            style={{
              padding: 0,
              listStyle: 'none',
              display: 'grid',
              gap: '12px',
            }}
          >
            {data.expenses.map((expense) => (
              <li
                key={expense.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '14px',
                }}
              >
                <div>
                  <strong>{expense.description}</strong>
                  <div style={{ color: '#64748b', marginTop: '4px' }}>
                    {expense.category} · {expense.date}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <strong>{formatEuro(expense.amount)}</strong>
                  <button
                    type="button"
                    onClick={() => deleteExpense(expense.id)}
                    style={{
                      display: 'block',
                      marginTop: '6px',
                      marginLeft: 'auto',
                      color: '#b91c1c',
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                    }}
                  >
                    Verwijderen
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
