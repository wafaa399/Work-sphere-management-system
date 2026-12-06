import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { addTodo, loadTodos, removeTodo, toggleTodo } from '../../data/todos'

function MyTodoList({ ownerId }) {
  const [text, setText] = useState('')
  const todos = loadTodos(ownerId)
  const doneCount = todos.filter((t) => t.done).length

  function handleSubmit(event) {
    event.preventDefault()
    addTodo(ownerId, text)
    setText('')
  }

  return (
    <section className="ed-card">
      <div className="ed-card-head">
        <div>
          <p className="ed-eyebrow">JUST FOR ME</p>
          <h2>Personal to-do</h2>
        </div>
        <span className="ed-count">
          {doneCount}/{todos.length} done
        </span>
      </div>

      <form className="ed-todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a quick to-do…"
        />
        <button type="submit" aria-label="Add to-do">
          <Plus size={16} />
        </button>
      </form>

      {todos.length === 0 ? (
        <p className="ed-empty">Nothing here yet. Add your first to-do.</p>
      ) : (
        <ul className="ed-todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={`ed-todo ${todo.done ? 'done' : ''}`}>
              <button
                type="button"
                className={`ed-check ${todo.done ? 'checked' : ''}`}
                onClick={() => toggleTodo(ownerId, todo.id)}
                aria-label={todo.done ? 'Mark as not done' : 'Mark as done'}
              >
                {todo.done && <Check size={12} />}
              </button>
              <span>{todo.text}</span>
              <button
                type="button"
                className="ed-todo-remove"
                onClick={() => removeTodo(ownerId, todo.id)}
                aria-label="Remove to-do"
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default MyTodoList