// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {IDocument, IElement} from "./Dom.sol";

contract ToDoApp {
    IDocument private document;

    constructor(IDocument _document) {
        document = _document;
    }

    function run() public {
        IElement(document.getElementById("app")).setInnerHTML(
            "<h1>Simple To-Do List</h1>"
            "<form id='task-form'>"
            "<label for='new-task'>New task</label> "
            "<input type='text' id='new-task' required> "
            "<button type='submit'>Add</button>"
            "</form>"
            "<ul id='task-list'></ul>"
            "<p id='task-error' role='alert'></p>"
        );
    }

    function addTask() public {
        IElement input = IElement(document.getElementById("new-task"));
        string memory taskText = input.value();
        if (bytes(taskText).length == 0) return;

        IElement item = IElement(document.createElement("li"));
        item.setTextContent(string(abi.encodePacked(taskText, " ")));
        IElement button = IElement(document.createElement("button"));
        button.setAttribute("type", "button");
        button.setAttribute("aria-label", string(abi.encodePacked("Remove ", taskText)));
        button.setTextContent("Remove");
        item.appendChild(address(button));
        IElement(document.getElementById("task-list")).appendChild(address(item));
        input.setValue("");
    }

    function removeTask(address liElement) public {
        IElement(document.getElementById("task-list")).removeChild(liElement);
    }
}
