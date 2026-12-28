import {
	createClient,
	createContract,
	createTevmTransport,
	encodeFunctionData,
	Hex,
	hexToBytes,
	tevmDeploy,
	tevmMine,
} from "tevm";
import { createDocumentPrecompile } from "./createDocumentPrecompile";
import { EthjsAddress } from "tevm/utils";

export const mountApp = async (appBytecode: Hex) => {
	const app = createContract({
		name: "App",
		bytecode: appBytecode,
		humanReadableAbi: [
			"function run() public",
			"function addTask() public",
			"function removeTask(address liElement) public",
			"constructor(address _document)",
		] as const,
	});

	const client = createClient({
		name: "SolidityUI VM",
		transport: createTevmTransport({}),
	});

	const vm = await client.transport.tevm.getVm();

	const { documentPrecompile, elementToAddress } = createDocumentPrecompile({ client });

	vm.evm.addCustomPrecompile(documentPrecompile.precompile());

	const { createdAddress } = await tevmDeploy(
		client,
		app.deploy(documentPrecompile.contract.address),
	);

	if (!createdAddress) throw new Error("Could not deploy the to-do contract.");
	await tevmMine(client);

	const to = EthjsAddress.fromString(createdAddress);
	const call = async (data: Hex) => {
		const { execResult } = await vm.evm.runCall({ to, data: hexToBytes(data) });
		if (execResult.exceptionError) throw execResult.exceptionError;
	};
	await call(encodeFunctionData(app.write.run()));

	const form = document.querySelector<HTMLFormElement>("#task-form");
	const input = document.querySelector<HTMLInputElement>("#new-task");
	const list = document.getElementById("task-list");
	const error = document.getElementById("task-error");
	if (!form || !input || !list || !error) {
		throw new Error("The contract did not render the task controls.");
	}

	const update = async (data: Hex, focus: HTMLElement) => {
		if (input.readOnly) return;
		input.readOnly = true;
		error.textContent = "";
		try {
			await call(data);
			focus.focus();
		} catch {
			error.textContent = "Could not update the list. Please try again.";
		} finally {
			input.readOnly = false;
		}
	};

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		if (input.value.trim()) {
			void update(encodeFunctionData(app.write.addTask()), input);
		}
	});

	list.addEventListener("click", (event) => {
		if (!(event.target instanceof HTMLButtonElement)) return;
		const item = event.target.closest("li");
		if (!item || item.parentElement !== list) return;
		const address = elementToAddress.get(item);
		if (!address) return;
		const sibling = item.nextElementSibling ?? item.previousElementSibling;
		void update(
			encodeFunctionData(app.write.removeTask(address)),
			sibling?.querySelector("button") ?? input,
		);
	});
};
