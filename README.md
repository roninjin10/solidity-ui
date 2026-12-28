# Solidity to-do list

This demo runs a Solidity contract in a browser-local Tevm instance. The contract creates the form and updates the task list through DOM precompiles. Tasks last until you reload the page. You do not need a wallet or a remote chain.

## Run the demo

Use Node.js 20 and pnpm 9. From the repository root, run the following commands.

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Under **Simple To-Do List**, enter a task in **New task** and press Enter or select **Add**. The input clears after the task appears. Tab to a task's **Remove** button and press Enter or Space to delete just that task.

## Follow a task through the code

1. [Vite configuration](./vite.config.js) registers the Tevm plugin that compiles the Solidity imports. [The entry point](./src/main.ts) loads the bytecode and reports startup errors.
2. [mountApp](./src/mountApp.ts) sets up Tevm, deploys the contract in memory and calls `run`. It forwards form submissions and button clicks to `addTask` and `removeTask`.
3. [ToDoApp](./contracts/ToDoApp.s.sol) builds the form and changes the list using [the DOM interfaces](./contracts/Dom.sol).
4. [The document precompile](./src/createDocumentPrecompile.ts) maps DOM elements to addresses. [The element precompile](./src/createElementPrecompile.ts) handles operations such as setting task text and clearing the live input value.

## External Tevm resources

The [Tevm getting started guide](https://tevm.sh/getting-started/getting-started/) and [quick-start project on StackBlitz](https://stackblitz.com/~/github.com/evmts/quick-start?file=src/main.ts) cover general account and contract examples in a separate project.
