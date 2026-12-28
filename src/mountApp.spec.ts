import { afterEach, expect, it, vi } from "vitest";
import { ToDoApp } from "../contracts/ToDoApp.s.sol";

afterEach(() => vi.unstubAllGlobals());

it("mounts the compiled contract and removes only the selected task", async () => {
	// A small DOM fixture keeps the Tevm and Solidity calls real in Node.
	class Element {
		innerHTML = "";
		textContent = "";
		children: Element[] = [];
		parentElement?: Element;
		setAttribute = vi.fn();
		focus = vi.fn();
		appendChild(child: Element) {
			child.parentElement = this;
			this.children.push(child);
		}
		removeChild(child: Element) {
			expect(this.children).toContain(child);
			this.children.splice(this.children.indexOf(child), 1);
		}
		closest() {
			return this.parentElement;
		}
	}
	const root = new Element();
	const form = new EventTarget();
	const input = { value: "", readOnly: false, focus: vi.fn() };
	const list = Object.assign(new Element(), { addEventListener: vi.fn() });
	const nodes = new Map<string, unknown>([
		["app", root],
		["task-form", form],
		["new-task", input],
		["task-list", list],
		["task-error", new Element()],
	]);
	vi.stubGlobal("HTMLButtonElement", Element);
	vi.stubGlobal("document", {
		createElement: () => new Element(),
		getElementById: (id: string) => nodes.get(id),
		querySelector: (selector: string) => nodes.get(selector.slice(1)),
	});

	const { mountApp } = await import("./mountApp");
	expect(ToDoApp.bytecode).toMatch(/^0x[\da-f]+$/i);
	await mountApp(ToDoApp.bytecode);
	expect(root.innerHTML).toContain("<h1>Simple To-Do List</h1>");
	expect(root.innerHTML).toContain("type='submit'>Add</button>");
	expect(root.innerHTML).not.toContain("onclick");

	for (const task of ["<b>first</b>", "second"]) {
		input.value = task;
		const submit = new Event("submit", { cancelable: true });
		form.dispatchEvent(submit);
		expect(submit.defaultPrevented).toBe(true);
		await vi.waitFor(() => expect(input.value).toBe(""));
	}
	const [first, second] = list.children;
	expect(first.textContent.trim()).toBe("<b>first</b>");
	expect(first.children[0].textContent).toBe("Remove");
	const [eventName, remove] = list.addEventListener.mock.calls[0];
	expect(eventName).toBe("click");
	remove({ target: first.children[0] });
	await vi.waitFor(() => expect(list.children).toEqual([second]));
	expect(second.textContent.trim()).toBe("second");
}, 15000);
