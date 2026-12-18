<script>
    import { onMount } from 'svelte';
    import { fly, slide } from 'svelte/transition';

    let todoItem = $state('');
    let todoList = $state([]);
    let reduceMotion = $state(false);

    onMount(() => {
        reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        try {
            const storedList = localStorage.getItem('storedList');
            if (storedList) {
                todoList = JSON.parse(storedList);
            }
        } catch (error) {
            console.error('Could not read saved list', error);
        }
    });

    function updateStorage() {
        try {
            localStorage.setItem('storedList', JSON.stringify(todoList));
        } catch (error) {
            console.error('Could not save list', error);
        }
    }

    function addItem(event) {
        event.preventDefault();

        if (!todoItem.trim()) return;

        todoList = [...todoList, { text: todoItem.trim(), done: false }];
        todoItem = '';
        updateStorage();
    }

    function toggleItem(item) {
        item.done = !item.done;
        updateStorage();
    }

    function removeItem(item) {
        todoList = todoList.filter((i) => i !== item);
        updateStorage();
    }

    let openList = $derived(todoList.filter((item) => !item.done));
    let doneList = $derived(todoList.filter((item) => item.done));
    let percent = $derived(
        todoList.length ? Math.round((doneList.length / todoList.length) * 100) : 0
    );
    let ms = $derived(reduceMotion ? 0 : 220);
</script>

<form class="add-form" onsubmit={addItem}>
    <label class="sr-only" for="todo-item">New to-do item</label>
    <input
        type="text"
        name="todo-item"
        id="todo-item"
        placeholder="What needs doing?"
        autocomplete="off"
        bind:value={todoItem}
    />
    <button type="submit" class="add-btn">Add</button>
</form>

<section class="progress" aria-label="Progress">
    <p class="count"><strong>{doneList.length}</strong> of {todoList.length} done</p>
    <div class="track" aria-hidden="true">
        <div class="fill" style="width: {percent}%"></div>
    </div>
</section>

{#if todoList.length === 0}
    <p class="empty" in:fly={{ y: 10, duration: ms }}>
        Nothing to doo!<br />
        <span>Add your first item above.</span>
    </p>
{:else if openList.length === 0}
    <p class="empty" in:fly={{ y: 10, duration: ms }}>
        All done, nice doo-ing!<br />
        <span>Add something new or clear your list below.</span>
    </p>
{/if}

<ul class="todo-list">
    {#each openList as item (item)}
        <li class="card" in:fly={{ y: -12, duration: ms }} out:slide={{ duration: ms }}>
            <input
                type="checkbox"
                class="check"
                checked={item.done}
                onchange={() => toggleItem(item)}
                aria-label="Mark “{item.text}” as done"
            />
            <span class="text">{item.text}</span>
            <button
                type="button"
                class="trash"
                onclick={() => removeItem(item)}
                aria-label="Delete “{item.text}”"
            >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                    <path
                        d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 9z"
                        fill="currentColor"
                    />
                </svg>
            </button>
        </li>
    {/each}
</ul>

{#if doneList.length > 0}
    <div class="done-list" transition:slide={{ duration: ms }}>
        <h2>Done Items</h2>
        <ul class="todo-list">
            {#each doneList as item (item)}
                <li class="card is-done" in:fly={{ y: 12, duration: ms }} out:slide={{ duration: ms }}>
                    <input
                        type="checkbox"
                        class="check"
                        checked={item.done}
                        onchange={() => toggleItem(item)}
                        aria-label="Mark “{item.text}” as not done"
                    />
                    <span class="text done">{item.text}</span>
                    <button
                        type="button"
                        class="trash"
                        onclick={() => removeItem(item)}
                        aria-label="Delete “{item.text}”"
                    >
                        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                            <path
                                d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 9z"
                                fill="currentColor"
                            />
                        </svg>
                    </button>
                </li>
            {/each}
        </ul>
    </div>
{/if}

<style>
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }
    .add-form {
        display: flex;
        gap: 0.5rem;
    }

    .add-form input[type='text'] {
        flex: 1;
        min-width: 0;
        min-height: 52px;
        padding: 0 1.1rem;
        border: 2px solid var(--border);
        border-radius: 999px;
        background: var(--card);
        color: var(--brown);
        font: inherit;
        font-size: 1rem; /* 16px stops iOS zooming on focus */
    }

    .add-form input[type='text']::placeholder {
        color: var(--muted);
        opacity: 0.8;
    }

    .add-form input[type='text']:focus-visible {
        outline: 3px solid var(--accent);
        outline-offset: 2px;
        border-color: var(--accent);
    }

    .add-btn {
        min-height: 52px;
        padding: 0 1.5rem;
        border: 0;
        border-radius: 999px;
        background: var(--accent);
        color: var(--brown-dark);
        font: inherit;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 3px 0 rgba(92, 58, 33, 0.35);
        transition: transform 0.12s ease, background 0.12s ease, box-shadow 0.12s ease;
    }

    .add-btn:hover {
        background: var(--accent-hover);
        transform: translateY(-1px);
    }

    .add-btn:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 rgba(92, 58, 33, 0.35);
    }

    .add-btn:focus-visible {
        outline: 3px solid var(--brown);
        outline-offset: 3px;
    }

    /* progess */
    .progress {
        margin: 1.25rem 0 1rem;
    }

    .count {
        margin: 0 0 0.4rem;
        color: var(--muted);
    }

    .track {
        height: 10px;
        border-radius: 999px;
        background: var(--border);
        overflow: hidden;
    }

    .fill {
        height: 100%;
        border-radius: 999px;
        background: var(--accent);
        transition: width 0.3s ease;
    }

    .empty {
        margin: 1.5rem 0;
        padding: 1.5rem;
        border: 2px dashed var(--done);
        border-radius: var(--radius);
        color: var(--brown);
        font-size: 1.25rem;
        font-weight: 700;
    }

    .empty span {
        color: var(--muted);
        font-size: 1rem;
        font-weight: 400;
    }

    .todo-list {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .card {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        min-height: 60px;
        padding: 0.5rem 0.6rem 0.5rem 1rem;
        border: 2px solid var(--border);
        border-radius: var(--radius);
        background: var(--card);
        box-shadow: var(--shadow);
    }

    .card.is-done {
        background: transparent;
        box-shadow: none;
        border-style: dashed;
        border-color: var(--done);
    }

    .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .done {
        color: var(--muted);
        text-decoration: line-through;
        text-decoration-color: var(--done);
        text-decoration-thickness: 2px;
    }

    .done-list {
        margin-top: 2rem;
    }

    /* Custom checkbox */
    .check {
        appearance: none;
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        margin: 0;
        border: 3px solid var(--brown);
        border-radius: 50%;
        background: var(--card);
        cursor: pointer;
        display: grid;
        place-content: center;
        transition: background 0.15s ease, transform 0.15s ease;
    }

    .check::after {
        content: '';
        width: 7px;
        height: 14px;
        margin-top: -2px;
        border: solid var(--brown-dark);
        border-width: 0 3px 3px 0;
        transform: rotate(45deg) scale(0);
        transition: transform 0.15s ease;
    }

    .check:hover {
        transform: scale(1.08);
    }

    .check:checked {
        border-color: var(--accent);
        background: var(--accent);
    }

    .check:checked::after {
        transform: rotate(45deg) scale(1);
    }

    .check:focus-visible {
        outline: 3px solid var(--accent);
        outline-offset: 3px;
    }

    /* garbage button */
    .trash {
        display: grid;
        place-content: center;
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--muted);
        cursor: pointer;
        transition: background 0.12s ease, color 0.12s ease;
    }

    .trash:hover {
        background: #FFE1D6;
        color: #B3261E;
    }

    .trash:focus-visible {
        outline: 3px solid var(--accent);
        outline-offset: 2px;
    }
</style>
