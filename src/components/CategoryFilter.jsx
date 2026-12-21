export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="chips" role="group" aria-label="Filter by category">
      {['All', ...categories].map((c) => (
        <button
          key={c}
          type="button"
          className={`chip ${selected === c ? 'is-active' : ''}`}
          aria-pressed={selected === c}
          onClick={() => onSelect(c)}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
