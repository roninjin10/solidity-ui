import { Address, defineCall, definePrecompile } from "tevm";
import { IElement } from "../contracts/Dom.sol";
import { InvalidAddressError } from "tevm/errors";

interface ElementPrecompileParams<TAddress extends Address> {
	address: TAddress;
	element: HTMLElement;
	addressToElement: Map<Address, HTMLElement>;
}

export const createElementPrecompile = <TAddress extends Address>({
	element,
	address,
	addressToElement,
}: ElementPrecompileParams<TAddress>) => {
	return definePrecompile({
		contract: IElement.withAddress(address),
		call: defineCall(IElement.abi, {
			setInnerHTML: async ({ args }) => {
				element.innerHTML = args[0];
				return {
					executionGasUsed: 0n,
					returnValue: true,
				};
			},
			setTextContent: async ({ args }) => {
				element.textContent = args[0];
				return { executionGasUsed: 0n, returnValue: true };
			},
			setValue: async ({ args }) => {
				(element as HTMLInputElement).value = args[0];
				return { executionGasUsed: 0n, returnValue: true };
			},
			appendChild: async ({ args }) => {
				const child = addressToElement.get(args[0].toLowerCase() as Address);
				if (!child) {
					return {
						executionGasUsed: 0n,
						returnValue: false,
						error: new InvalidAddressError(
							`No dom element contract found at address ${args[0]}`,
						),
					};
				}
				element.appendChild(child);
				return {
					executionGasUsed: 0n,
					returnValue: true,
				};
			},
			removeChild: async ({ args }) => {
				const child = addressToElement.get(args[0].toLowerCase() as Address);
				if (!child) {
					return {
						executionGasUsed: 0n,
						returnValue: false,
						error: new InvalidAddressError(
							`No dom element contract found at address ${args[0]}`,
						),
					};
				}
				element.removeChild(child);
				return {
					executionGasUsed: 0n,
					returnValue: true,
				};
			},
			setAttribute: async ({ args }) => {
				element.setAttribute(args[0], args[1]);
				return {
					executionGasUsed: 0n,
					returnValue: true,
				};
			},
			value: async () => {
				return {
					returnValue: (element as HTMLInputElement).value,
					executionGasUsed: 0n,
				};
			},
		}),
	});
};
