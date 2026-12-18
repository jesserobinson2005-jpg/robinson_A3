<script>
    import TodoApp from './TodoApp.svelte';
</script>

<svelte:head>
    <title>What to DooDoo</title>
</svelte:head>

<header>
    <img src="/doodoo512.png" alt="" width="64" height="64" />
    <div>
        <h1>What to DooDoo</h1>
        <p class="tagline">What do you need to Doo? Write it below!</p>
    </div>
</header>

<TodoApp />

<style>
    header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    img {
        flex-shrink: 0;
        border-radius: 16px;
        box-shadow: 0 2px 0 rgba(92, 58, 33, 0.15);
    }

    .tagline {
        margin: 0.25rem 0 0;
        color: var(--muted);
    }
</style>
