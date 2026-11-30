export type Todo = { task: string; category: string };

export function TodoList({ items, onClose }: { items: Todo[]; onClose: () => void }) {
  const groups = new Map<string, string[]>();
  for (const { task, category } of items) {
    groups.set(category, [...(groups.get(category) ?? []), task]);
  }

  return (
    <div className="todos" role="dialog" aria-label="To-dos">
      {items.length === 0 && <p>No to-dos in this note.</p>}
      {[...groups].map(([category, tasks]) => (
        <section key={category}>
          <h2>{category}</h2>
          <ul>
            {tasks.map((task, i) => (
              <li key={i}>{task}</li>
            ))}
          </ul>
        </section>
      ))}
      <button type="button" className="button" onClick={onClose}>
        Back to sheet
      </button>
    </div>
  );
}
