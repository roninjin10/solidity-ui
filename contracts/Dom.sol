// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IElement {
    // Return data lets Solidity call precompiles that have no deployed bytecode.
    function setTextContent(string memory text) external returns (bool);
    function setValue(string memory text) external returns (bool);
    function setInnerHTML(string memory html) external returns (bool);
    function appendChild(address element) external returns (bool);
    function removeChild(address element) external returns (bool);
    function setAttribute(string memory name, string memory value) external returns (bool);
    function value() external view returns (string memory);
}

interface IDocument {
    function getElementById(string memory id) external view returns (address);
    function createElement(string memory tagName) external returns (address);
    function querySelector(string memory selector) external view returns (address);
}


