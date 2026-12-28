async function start() {
	const [{ ToDoApp }, { mountApp }] = await Promise.all([
		import("../contracts/ToDoApp.s.sol"),
		import("./mountApp"),
	]);
	await mountApp(ToDoApp.bytecode);
}

start().catch((error) => {
	const root = document.getElementById("app");
	if (root) {
		root.setAttribute("role", "alert");
		root.textContent =
			"Could not start the to-do list. Check the contract build and reload the page.";
	}
	console.error(error);
});
